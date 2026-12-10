<?php

namespace Tests\Feature;

use App\Models\Device;
use App\Models\Part;
use App\Models\Repair;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PaymentTest extends TestCase
{
    use RefreshDatabase;

    private User $manager;
    private User $technician;
    private User $client;
    private User $otherClient;
    private Device $device;

    protected function setUp(): void
    {
        parent::setUp();
        $this->manager = $this->account('gerant', 'manager');
        $this->technician = $this->account('technicien', 'tech');
        $this->client = $this->account('client', 'client');
        $this->otherClient = $this->account('client', 'other');
        $this->device = Device::create([
            'client_id' => $this->client->id, 'type' => 'Téléphone', 'brand' => 'Samsung', 'model' => 'A55',
        ]);
    }

    private function account(string $role, string $name): User
    {
        return User::create(['name' => $name, 'email' => $name.'@example.test', 'password' => 'TestPassword2026!', 'role' => $role]);
    }

    private function repair(string $status = 'REPARE', string $labor = '50.25', bool $withPart = true): Repair
    {
        $repair = Repair::create([
            'device_id' => $this->device->id,
            'technician_id' => $this->technician->id,
            'description' => 'Écran cassé',
            'status' => $status,
            'test_result' => match ($status) {
                'REPARE' => 'reussi',
                'ECHEC' => 'echec',
                default => null,
            },
            'received_at' => now(),
        ]);
        $quote = $repair->quote()->create([
            'labor_cost' => $labor,
            'status' => $status === 'ANNULE' ? 'REFUSE' : 'ACCEPTE',
            'submitted_at' => now(),
            'decided_at' => now(),
        ]);
        if ($withPart) {
            $part = Part::create(['name' => 'Écran', 'reference' => 'ECR-'.$repair->id, 'price' => '400.00', 'quantity' => 3]);
            $quote->items()->create(['part_id' => $part->id, 'quantity' => 2, 'unit_price' => '125.50']);
        }

        return $repair;
    }

    public function test_manager_records_exact_payment_using_historical_prices(): void
    {
        $repair = $this->repair();
        $this->actingAs($this->manager)->postJson("/api/repairs/{$repair->id}/pay", [
            'amount' => '301.25', 'received_by' => $this->client->id,
        ])->assertOk()->assertJsonPath('status', 'REPARE')->assertJsonPath('payment.amount', '301.25')
            ->assertJsonPath('payment.received_by', $this->manager->id);
        $this->assertDatabaseHas('payments', ['repair_id' => $repair->id, 'received_by' => $this->manager->id]);
        $this->assertNotNull($repair->payment()->firstOrFail()->paid_at);
    }

    public function test_wrong_amounts_and_invalid_precision_are_rejected(): void
    {
        $repair = $this->repair();
        $this->actingAs($this->manager);
        foreach (['301.24', '301.26', '50.25'] as $amount) {
            $this->postJson("/api/repairs/{$repair->id}/pay", ['amount' => $amount])
                ->assertConflict()->assertJsonPath('message', 'Montant incorrect.');
        }
        foreach (['0', '-1', '301.251'] as $amount) {
            $this->postJson("/api/repairs/{$repair->id}/pay", ['amount' => $amount])
                ->assertUnprocessable()->assertJsonValidationErrors('amount');
        }
        $this->assertDatabaseCount('payments', 0);
    }

    public function test_duplicate_payment_is_rejected(): void
    {
        $repair = $this->repair();
        $this->actingAs($this->manager)->postJson("/api/repairs/{$repair->id}/pay", ['amount' => '301.25'])->assertOk();
        $this->postJson("/api/repairs/{$repair->id}/pay", ['amount' => '301.25'])
            ->assertConflict()->assertJsonPath('message', 'Paiement déjà enregistré.');
        $this->assertDatabaseCount('payments', 1);
    }

    public function test_unpaid_repair_cannot_be_closed(): void
    {
        $repair = $this->repair();
        $this->actingAs($this->manager)->postJson("/api/repairs/{$repair->id}/close")
            ->assertConflict()->assertJsonPath('message', 'Restitution impossible : paiement intégral requis.');
        $this->assertSame('REPARE', $repair->fresh()->status);
        $this->assertNull($repair->fresh()->closed_at);
    }

    public function test_paid_repair_closes_once_and_allows_new_dossier(): void
    {
        $repair = $this->repair();
        $this->actingAs($this->manager)->postJson("/api/repairs/{$repair->id}/pay", ['amount' => '301.25'])->assertOk();
        $this->postJson("/api/repairs/{$repair->id}/close")
            ->assertOk()->assertJsonPath('status', 'CLOTURE')->assertJsonPath('test_result', 'reussi')
            ->assertJsonPath('payment.amount', '301.25');
        $this->assertNotNull($repair->fresh()->closed_at);
        $this->postJson("/api/repairs/{$repair->id}/close")->assertConflict();
        $this->postJson('/api/repairs', ['device_id' => $this->device->id, 'description' => 'Autre panne'])->assertCreated();
    }

    public function test_zero_cost_repair_closes_without_payment(): void
    {
        $repair = $this->repair('REPARE', '0.00', false);
        $this->actingAs($this->manager)->postJson("/api/repairs/{$repair->id}/pay", ['amount' => '1.00'])->assertConflict();
        $this->postJson("/api/repairs/{$repair->id}/close")->assertOk()->assertJsonPath('status', 'CLOTURE')->assertJsonPath('payment', null);
        $this->assertDatabaseCount('payments', 0);
    }

    public function test_refusal_and_definitive_failure_close_for_free(): void
    {
        $this->actingAs($this->manager);
        foreach (['ANNULE', 'ECHEC'] as $status) {
            $repair = $this->repair($status);
            $this->postJson("/api/repairs/{$repair->id}/pay", ['amount' => '301.25'])->assertConflict();
            $this->postJson("/api/repairs/{$repair->id}/close")->assertOk()->assertJsonPath('status', 'CLOTURE')
                ->assertJsonPath('test_result', $status === 'ECHEC' ? 'echec' : null);
            $this->assertNotNull($repair->fresh()->closed_at);
        }
        $this->assertDatabaseCount('payments', 0);
        $this->assertSame([3, 3], Part::orderBy('id')->pluck('quantity')->all());
    }

    public function test_active_or_unsuccessful_repairs_cannot_be_paid_or_closed(): void
    {
        $repair = $this->repair('EN_TEST');
        $this->actingAs($this->manager)->postJson("/api/repairs/{$repair->id}/pay", ['amount' => '301.25'])->assertConflict();
        $this->postJson("/api/repairs/{$repair->id}/close")->assertConflict();
        $repair->update(['status' => 'REPARE', 'test_result' => 'echec']);
        $this->postJson("/api/repairs/{$repair->id}/pay", ['amount' => '301.25'])->assertConflict();
        $this->postJson("/api/repairs/{$repair->id}/close")->assertConflict();
        $this->assertDatabaseCount('payments', 0);
    }

    public function test_only_manager_can_record_payment_or_restitute(): void
    {
        $repair = $this->repair();
        $this->postJson("/api/repairs/{$repair->id}/pay", ['amount' => '301.25'])->assertUnauthorized();
        $this->postJson("/api/repairs/{$repair->id}/close")->assertUnauthorized();
        foreach ([$this->client, $this->technician, $this->otherClient] as $user) {
            $this->actingAs($user)->postJson("/api/repairs/{$repair->id}/pay", ['amount' => '301.25'])->assertForbidden();
            $this->postJson("/api/repairs/{$repair->id}/close")->assertForbidden();
        }
        $this->assertDatabaseCount('payments', 0);
    }

    public function test_payment_visibility_is_restricted(): void
    {
        $repair = $this->repair();
        $this->actingAs($this->manager)->postJson("/api/repairs/{$repair->id}/pay", ['amount' => '301.25'])->assertOk();
        $this->getJson('/api/repairs')->assertOk()->assertJsonPath('0.payment.amount', '301.25');
        $this->actingAs($this->client)->getJson("/api/repairs/{$repair->id}")->assertOk()->assertJsonPath('payment.amount', '301.25');
        $this->actingAs($this->otherClient)->getJson("/api/repairs/{$repair->id}")->assertForbidden();
        $this->actingAs($this->technician)->getJson("/api/repairs/{$repair->id}")->assertOk()->assertJsonMissingPath('payment');
        $this->getJson('/api/repairs')->assertOk()->assertJsonMissingPath('0.payment');
    }
}
