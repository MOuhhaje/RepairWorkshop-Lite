<?php

namespace Tests\Feature;

use App\Models\Device;
use App\Models\Part;
use App\Models\Repair;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RepairTest extends TestCase
{
    use RefreshDatabase;

    private User $manager;
    private User $technician;
    private User $client;
    private User $otherClient;
    private User $otherTechnician;
    private Device $device;
    private Part $part;

    protected function setUp(): void
    {
        parent::setUp();
        $this->manager = $this->account('gerant', 'manager');
        $this->technician = $this->account('technicien', 'tech');
        $this->otherTechnician = $this->account('technicien', 'other-tech');
        $this->client = $this->account('client', 'client');
        $this->otherClient = $this->account('client', 'other-client');
        $this->device = Device::create([
            'client_id' => $this->client->id, 'type' => 'Téléphone', 'brand' => 'Samsung', 'model' => 'A55',
        ]);
        $this->part = Part::create(['name' => 'Écran', 'reference' => 'ECR-001', 'price' => '125.50', 'quantity' => 5]);
    }

    private function account(string $role, string $name): User
    {
        return User::create(['name' => $name, 'email' => $name.'@example.test', 'password' => 'TestPassword2026!', 'role' => $role]);
    }

    private function createRepair(): int
    {
        return $this->actingAs($this->manager)->postJson('/api/repairs', [
            'device_id' => $this->device->id, 'description' => 'Écran cassé',
        ])->assertCreated()->assertJsonPath('status', 'RECU')->json('id');
    }

    private function diagnosed(): int
    {
        $id = $this->createRepair();
        $this->actingAs($this->manager)->postJson("/api/repairs/{$id}/assign", ['technician_id' => $this->technician->id])
            ->assertOk()->assertJsonPath('status', 'DIAGNOSTIC');
        $this->actingAs($this->technician)->postJson("/api/repairs/{$id}/diagnosis", ['diagnosis' => 'Remplacer écran'])
            ->assertOk()->assertJsonPath('status', 'ATTENTE_DEVIS');
        return $id;
    }

    private function submitted(?array $items = null): int
    {
        $id = $this->diagnosed();
        $this->actingAs($this->manager)->postJson("/api/repairs/{$id}/quote", [
            'labor_cost' => '50.25',
            'items' => $items ?? [['part_id' => $this->part->id, 'quantity' => 2]],
        ])->assertOk()->assertJsonPath('status', 'ATTENTE_ACCORD');
        return $id;
    }

    private function accept(int $id): void
    {
        $this->actingAs($this->client)->postJson("/api/repairs/{$id}/decision", ['decision' => 'accepter'])
            ->assertOk()->assertJsonPath('status', 'ACCEPTE');
    }

    public function test_full_lifecycle_and_retry_deduct_stock_once(): void
    {
        $id = $this->submitted();
        $this->getJson("/api/repairs/{$id}")->assertOk()->assertJsonPath('quote.total', '301.25');
        $this->assertSame(5, $this->part->fresh()->quantity);

        $this->accept($id);
        $this->actingAs($this->technician)->postJson("/api/repairs/{$id}/start")->assertOk()->assertJsonPath('status', 'EN_REPARATION');
        $this->assertSame(3, $this->part->fresh()->quantity);
        $this->postJson("/api/repairs/{$id}/start")->assertConflict();
        $this->postJson("/api/repairs/{$id}/finish")->assertOk()->assertJsonPath('status', 'EN_TEST');
        $this->postJson("/api/repairs/{$id}/test", ['result' => 'reprendre'])->assertOk()->assertJsonPath('status', 'EN_REPARATION');
        $this->postJson("/api/repairs/{$id}/finish")->assertOk();
        $this->postJson("/api/repairs/{$id}/test", ['result' => 'reussi'])->assertOk()->assertJsonPath('status', 'REPARE')->assertJsonPath('test_result', 'reussi');
        $this->assertSame(3, $this->part->fresh()->quantity);
    }

    public function test_duplicate_active_repair_is_rejected(): void
    {
        $this->createRepair();
        $this->postJson('/api/repairs', ['device_id' => $this->device->id, 'description' => 'Autre panne'])
            ->assertConflict()->assertJsonPath('message', 'Dossier actif déjà existant.');
        $this->assertDatabaseCount('repairs', 1);
    }

    public function test_lists_and_details_are_restricted_to_owner_and_assigned_technician(): void
    {
        $id = $this->diagnosed();
        foreach ([$this->otherClient, $this->otherTechnician] as $user) {
            $this->actingAs($user)->getJson('/api/repairs')->assertOk()->assertJsonCount(0);
            $this->getJson("/api/repairs/{$id}")->assertForbidden();
        }
        foreach ([$this->client, $this->technician, $this->manager] as $user) {
            $this->actingAs($user)->getJson('/api/repairs')->assertOk()->assertJsonCount(1);
            $this->getJson("/api/repairs/{$id}")->assertOk();
        }
        $this->actingAs($this->otherTechnician)->postJson("/api/repairs/{$id}/diagnosis", ['diagnosis' => 'Interdit'])->assertForbidden();
        $this->actingAs($this->client)->postJson('/api/repairs', ['device_id' => $this->device->id, 'description' => 'Interdit'])->assertForbidden();
    }

    public function test_invalid_assignment_and_early_start_are_rejected(): void
    {
        $id = $this->createRepair();
        $this->postJson("/api/repairs/{$id}/assign", ['technician_id' => $this->client->id])->assertUnprocessable()->assertJsonValidationErrors('technician_id');
        $this->postJson("/api/repairs/{$id}/assign", ['technician_id' => $this->technician->id])->assertOk();
        $this->actingAs($this->technician)->postJson("/api/repairs/{$id}/start")->assertConflict()->assertJsonPath('message', 'Devis non accepté.');
        $this->postJson("/api/repairs/{$id}/finish")->assertConflict();
    }

    public function test_quote_is_immutable_and_uses_historical_prices(): void
    {
        $id = $this->submitted();
        $this->part->update(['price' => '400.00']);
        $this->postJson("/api/repairs/{$id}/quote", ['labor_cost' => '0', 'items' => []])->assertConflict();
        $this->getJson("/api/repairs/{$id}")->assertOk()->assertJsonPath('quote.total', '301.25')
            ->assertJsonPath('quote.items.0.unit_price', '125.50');
        $this->assertDatabaseCount('quotes', 1);
    }

    public function test_only_owner_can_decide_and_refusal_blocks_start(): void
    {
        $id = $this->submitted();
        $this->postJson("/api/repairs/{$id}/decision", ['decision' => 'accepter'])->assertForbidden();
        $this->actingAs($this->otherClient)->postJson("/api/repairs/{$id}/decision", ['decision' => 'accepter'])->assertForbidden();
        $this->actingAs($this->client)->postJson("/api/repairs/{$id}/decision", ['decision' => 'refuser'])
            ->assertOk()->assertJsonPath('status', 'ANNULE')->assertJsonPath('quote.status', 'REFUSE');
        $this->postJson("/api/repairs/{$id}/decision", ['decision' => 'accepter'])->assertConflict();
        $this->actingAs($this->technician)->postJson("/api/repairs/{$id}/start")->assertConflict();
        $this->assertSame(5, $this->part->fresh()->quantity);
    }

    public function test_insufficient_stock_rolls_back_entire_start(): void
    {
        $other = Part::create(['name' => 'Batterie', 'reference' => 'BAT-001', 'price' => '25.00', 'quantity' => 1]);
        $id = $this->submitted([
            ['part_id' => $this->part->id, 'quantity' => 2],
            ['part_id' => $other->id, 'quantity' => 3],
        ]);
        $this->accept($id);
        $this->actingAs($this->technician)->postJson("/api/repairs/{$id}/start")->assertConflict();
        $this->assertSame(5, $this->part->fresh()->quantity);
        $this->assertSame(1, $other->fresh()->quantity);
        $this->assertDatabaseHas('repairs', ['id' => $id, 'status' => 'ACCEPTE']);
    }

    public function test_definitive_failure_preserves_stock_deduction(): void
    {
        $id = $this->submitted();
        $this->accept($id);
        $this->actingAs($this->technician)->postJson("/api/repairs/{$id}/start")->assertOk();
        $this->postJson("/api/repairs/{$id}/finish")->assertOk();
        $this->postJson("/api/repairs/{$id}/test", ['result' => 'echec'])->assertOk()->assertJsonPath('status', 'ECHEC')->assertJsonPath('test_result', 'echec');
        $this->assertSame(3, $this->part->fresh()->quantity);
    }

    public function test_dependencies_and_historical_ownership_are_protected(): void
    {
        $this->submitted();
        $this->deleteJson("/api/devices/{$this->device->id}")->assertConflict();
        $this->deleteJson("/api/parts/{$this->part->id}")->assertConflict();
        $this->putJson("/api/devices/{$this->device->id}", [
            'client_id' => $this->otherClient->id, 'type' => 'Téléphone', 'brand' => 'Samsung', 'model' => 'A55',
        ])->assertConflict();
        $this->assertDatabaseHas('devices', ['id' => $this->device->id, 'client_id' => $this->client->id]);
    }

    public function test_quote_rejects_malformed_part_lines(): void
    {
        $id = $this->diagnosed();
        $this->actingAs($this->manager)->postJson("/api/repairs/{$id}/quote", [
            'labor_cost' => '0.00',
            'items' => [['part_id' => $this->part->id, 'quantity' => 1, 'unit_price' => '0.00']],
        ])->assertUnprocessable();
        $this->assertDatabaseCount('quotes', 0);
    }

    public function test_quote_validates_duplicate_lines_and_allows_labor_only(): void
    {
        $id = $this->diagnosed();
        $this->actingAs($this->manager)->postJson("/api/repairs/{$id}/quote", [
            'labor_cost' => '50.25',
            'items' => [
                ['part_id' => $this->part->id, 'quantity' => 1],
                ['part_id' => $this->part->id, 'quantity' => 2],
            ],
        ])->assertUnprocessable();
        $this->postJson("/api/repairs/{$id}/quote", ['labor_cost' => '50.25', 'items' => []])
            ->assertOk()->assertJsonPath('quote.total', '50.25');
    }
}
