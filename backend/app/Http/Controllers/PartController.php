<?php

namespace App\Http\Controllers;

use App\Models\Part;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class PartController extends Controller
{
    public function index()
    {
        return Part::orderBy('name')->get();
    }

    public function store(Request $request)
    {
        $part = Part::create($this->validated($request));

        return response()->json($part, 201);
    }

    public function show(Part $part)
    {
        return $part;
    }

    public function update(Request $request, Part $part)
    {
        $data = $this->validated($request, $part);
        $expected = $request->validate([
            'expected_quantity' => ['sometimes', 'required', 'integer', 'min:0', 'max:2147483647'],
        ]);

        return DB::transaction(function () use ($part, $data, $expected) {
            $locked = Part::lockForUpdate()->findOrFail($part->id);
            if (array_key_exists('expected_quantity', $expected)) {
                $original = (int) $expected['expected_quantity'];
                if ((int) $data['quantity'] === $original) {
                    // Une modification du nom ou du prix ne doit pas réécrire le stock.
                    unset($data['quantity']);
                } else {
                    abort_unless($locked->quantity === $original, 409,
                        'Le stock a changé. Actualisez la liste avant de modifier la quantité.');
                }
            }
            $locked->update($data);
            return $locked->fresh();
        });
    }

    public function destroy(Part $part)
    {
        try {
            $part->delete();
        } catch (QueryException $exception) {
            if ((string) $exception->getCode() !== '23000') {
                throw $exception;
            }

            return response()->json(['message' => 'Impossible de supprimer une pièce utilisée dans un devis.'], 409);
        }

        return response()->noContent();
    }

    private function validated(Request $request, ?Part $part = null): array
    {
        $reference = Rule::unique('parts', 'reference');
        if ($part) {
            $reference->ignore($part->id);
        }

        return $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'reference' => ['required', 'string', 'max:80', $reference],
            'price' => ['required', 'numeric', 'decimal:0,2', 'min:0', 'max:99999999.99'],
            'quantity' => ['required', 'integer', 'min:0', 'max:2147483647'],
        ]);
    }
}
