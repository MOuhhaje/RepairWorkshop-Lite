<?php

namespace App\Http\Controllers;

use App\Models\Device;
use App\Models\Part;
use App\Models\Quote;
use App\Models\Repair;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class RepairController extends Controller
{
    private const RELATIONS = ['device.client:id,name,email', 'technician:id,name', 'quote.items.part:id,name,reference'];

    public function index(Request $request)
    {
        $user = $request->user();
        $query = Repair::with($this->relations($user))->latest('id');
        if ($user->role === 'technicien') {
            $query->where('technician_id', $user->id);
        } elseif ($user->role === 'client') {
            $query->whereHas('device', fn ($q) => $q->where('client_id', $user->id));
        } else {
            abort_unless($user->role === 'gerant', 403, 'Accès interdit.');
        }
        return $query->get();
    }

    public function technicians()
    {
        return User::where('role', 'technicien')->orderBy('name')->get(['id', 'name']);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'device_id' => ['required', 'integer', 'exists:devices,id'],
            'description' => ['required', 'string', 'max:3000'],
        ]);
        return DB::transaction(function () use ($data) {
            $device = Device::lockForUpdate()->findOrFail($data['device_id']);
            abort_if(Repair::where('device_id', $device->id)->where('status', '!=', 'CLOTURE')->exists(),
                409, 'Dossier actif déjà existant.');
            $repair = Repair::create([...$data, 'status' => 'RECU', 'received_at' => now()]);
            return response()->json($repair->load([...self::RELATIONS, 'payment']), 201);
        });
    }

    public function show(Request $request, Repair $repair)
    {
        $this->authorizeRead($request->user(), $repair);
        return $repair->load($this->relations($request->user()));
    }

    public function assign(Request $request, Repair $repair)
    {
        $data = $request->validate([
            'technician_id' => ['required', 'integer', Rule::exists('users', 'id')->where('role', 'technicien')],
        ]);
        return $this->change($repair, function (Repair $locked) use ($data) {
            $this->requireStatus($locked, ['RECU', 'DIAGNOSTIC']);
            $locked->update([...$data, 'status' => 'DIAGNOSTIC']);
        });
    }

    public function diagnose(Request $request, Repair $repair)
    {
        $data = $request->validate(['diagnosis' => ['required', 'string', 'max:5000']]);
        return $this->change($repair, function (Repair $locked) use ($request, $data) {
            $this->assignedTechnician($request->user(), $locked);
            $this->requireStatus($locked, ['DIAGNOSTIC']);
            $locked->update([...$data, 'status' => 'ATTENTE_DEVIS']);
        });
    }

    public function submitQuote(Request $request, Repair $repair)
    {
        $data = $request->validate([
            'labor_cost' => ['required', 'numeric', 'decimal:0,2', 'min:0', 'max:99999999.99'],
            'items' => ['present', 'array', 'max:100'],
            'items.*.part_id' => ['required', 'integer', 'distinct', 'exists:parts,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:1000000'],
        ]);
        return $this->change($repair, function (Repair $locked) use ($data) {
            $this->requireStatus($locked, ['ATTENTE_DEVIS']);
            abort_if($locked->quote()->exists(), 409, 'Devis déjà soumis.');
            $parts = Part::whereIn('id', array_column($data['items'], 'part_id'))->orderBy('id')->lockForUpdate()->get()->keyBy('id');
            $total = Quote::cents((string) $data['labor_cost']);
            $items = [];
            foreach ($data['items'] as $line) {
                $part = $parts->get($line['part_id']);
                abort_unless($part, 409, 'Pièce indisponible.');
                $total += Quote::cents($part->price) * (int) $line['quantity'];
                $items[] = ['part_id' => $part->id, 'quantity' => $line['quantity'], 'unit_price' => $part->price];
            }
            abort_if($total > 9999999999, 422, 'Montant du devis trop élevé.');
            $quote = $locked->quote()->create(['labor_cost' => $data['labor_cost'], 'status' => 'SOUMIS', 'submitted_at' => now()]);
            $quote->items()->createMany($items);
            $locked->update(['status' => 'ATTENTE_ACCORD']);
        });
    }

    public function decideQuote(Request $request, Repair $repair)
    {
        $data = $request->validate(['decision' => ['required', Rule::in(['accepter', 'refuser'])]]);
        return $this->change($repair, function (Repair $locked) use ($request, $data) {
            $this->authorizeRead($request->user(), $locked);
            $this->requireStatus($locked, ['ATTENTE_ACCORD']);
            $quote = $locked->quote()->firstOrFail();
            abort_unless($quote->status === 'SOUMIS', 409, 'Devis déjà traité.');
            $accepted = $data['decision'] === 'accepter';
            $quote->update(['status' => $accepted ? 'ACCEPTE' : 'REFUSE', 'decided_at' => now()]);
            $locked->update(['status' => $accepted ? 'ACCEPTE' : 'ANNULE']);
        });
    }

    public function start(Request $request, Repair $repair)
    {
        return $this->change($repair, function (Repair $locked) use ($request) {
            $this->assignedTechnician($request->user(), $locked);
            $quote = $locked->quote()->with('items')->first();
            abort_unless($quote?->status === 'ACCEPTE', 409, 'Devis non accepté.');
            $this->requireStatus($locked, ['ACCEPTE']);
            $parts = Part::whereIn('id', $quote->items->pluck('part_id'))->orderBy('id')->lockForUpdate()->get()->keyBy('id');
            foreach ($quote->items as $item) {
                $part = $parts->get($item->part_id);
                abort_unless($part && $part->quantity >= $item->quantity, 409, 'Stock insuffisant : '.($part?->reference ?? $item->part_id));
            }
            foreach ($quote->items as $item) {
                $parts->get($item->part_id)->decrement('quantity', $item->quantity);
            }
            $locked->update(['status' => 'EN_REPARATION']);
        });
    }

    public function finish(Request $request, Repair $repair)
    {
        return $this->change($repair, function (Repair $locked) use ($request) {
            $this->assignedTechnician($request->user(), $locked);
            $this->requireStatus($locked, ['EN_REPARATION']);
            $locked->update(['status' => 'EN_TEST']);
        });
    }

    public function testResult(Request $request, Repair $repair)
    {
        $data = $request->validate(['result' => ['required', Rule::in(['reussi', 'reprendre', 'echec'])]]);
        return $this->change($repair, function (Repair $locked) use ($request, $data) {
            $this->assignedTechnician($request->user(), $locked);
            $this->requireStatus($locked, ['EN_TEST']);
            $locked->update([
                'test_result' => $data['result'] === 'reussi' ? 'reussi' : 'echec',
                'status' => match ($data['result']) {
                    'reussi' => 'REPARE',
                    'reprendre' => 'EN_REPARATION',
                    'echec' => 'ECHEC',
                },
            ]);
        });
    }

    public function pay(Request $request, Repair $repair)
    {
        $data = $request->validate([
            'amount' => ['required', 'numeric', 'decimal:0,2', 'min:0.01', 'max:99999999.99'],
        ]);

        return $this->change($repair, function (Repair $locked) use ($request, $data) {
            abort_if($locked->payment()->exists(), 409, 'Paiement déjà enregistré.');
            $this->requireStatus($locked, ['REPARE']);
            $quote = $locked->quote()->with('items')->first();
            abort_unless($locked->test_result === 'reussi' && $quote?->status === 'ACCEPTE',
                409, 'Paiement impossible : réparation non validée.');
            $total = Quote::cents($quote->total);
            abort_if($total === 0, 409, 'Aucun paiement requis.');
            abort_unless(Quote::cents((string) $data['amount']) === $total, 409, 'Montant incorrect.');

            $locked->payment()->create([
                'amount' => $quote->total,
                'paid_at' => now(),
                'received_by' => $request->user()->id,
            ]);
        });
    }

    public function close(Repair $repair)
    {
        return $this->change($repair, function (Repair $locked) {
            $this->requireStatus($locked, ['REPARE', 'ECHEC', 'ANNULE']);
            $payment = $locked->payment()->first();

            if ($locked->status === 'REPARE') {
                $quote = $locked->quote()->with('items')->first();
                abort_unless($locked->test_result === 'reussi' && $quote?->status === 'ACCEPTE',
                    409, 'Restitution impossible : test ou devis non validé.');
                $total = Quote::cents($quote->total);
                abort_unless($total === 0 ? $payment === null : ($payment && Quote::cents($payment->amount) === $total),
                    409, 'Restitution impossible : paiement intégral requis.');
            } else {
                abort_if($payment !== null, 409, 'Restitution sans frais impossible : paiement existant.');
            }

            $locked->update(['status' => 'CLOTURE', 'closed_at' => now()]);
        });
    }

    private function relations(User $user): array
    {
        return $user->role === 'technicien'
            ? self::RELATIONS
            : [...self::RELATIONS, 'payment'];
    }

    private function change(Repair $repair, callable $action): Repair
    {
        return DB::transaction(function () use ($repair, $action) {
            $locked = Repair::lockForUpdate()->findOrFail($repair->id);
            $action($locked);
            return $locked->load($this->relations(request()->user()));
        });
    }

    private function requireStatus(Repair $repair, array $statuses): void
    {
        abort_unless(in_array($repair->status, $statuses, true), 409, 'Action impossible pour ce statut.');
    }

    private function assignedTechnician(User $user, Repair $repair): void
    {
        abort_unless($user->role === 'technicien' && (int) $repair->technician_id === (int) $user->id, 403, 'Accès interdit.');
    }

    private function authorizeRead(User $user, Repair $repair): void
    {
        abort_unless(match ($user->role) {
            'gerant' => true,
            'technicien' => (int) $repair->technician_id === (int) $user->id,
            'client' => (int) $repair->device->client_id === (int) $user->id,
            default => false,
        }, 403, 'Accès interdit.');
    }
}
