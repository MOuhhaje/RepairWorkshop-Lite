<?php

namespace Tests\Feature;

use App\Models\Device;
use App\Models\Part;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ManagementTest extends TestCase
{
    use RefreshDatabase;

    private function account(string $role): User
    {
        return User::create([
            'name' => ucfirst($role),
            'email' => $role.'@example.test',
            'password' => 'TestPassword2026!',
            'role' => $role,
        ]);
    }

    private function deviceData(User $owner): array
    {
        return ['client_id' => $owner->id, 'type' => 'Téléphone', 'brand' => 'Samsung', 'model' => 'A55', 'serial_number' => null];
    }

    private function partData(): array
    {
        return ['name' => 'Écran', 'reference' => 'ECR-001', 'price' => '125.50', 'quantity' => 4];
    }

    public function test_manager_can_create_read_and_update_client(): void
    {
        $this->actingAs($this->account('gerant'));
        $this->account('technicien');
        $response = $this->postJson('/api/clients', [
            'name' => 'Nouveau client',
            'email' => 'new@example.test',
            'password' => 'TestPassword2026!',
            'role' => 'gerant',
        ])->assertCreated()->assertJsonPath('role', 'client')->assertJsonMissingPath('password');

        $id = $response->json('id');
        $this->assertDatabaseHas('users', ['id' => $id, 'role' => 'client']);
        $this->assertNotSame('TestPassword2026!', User::findOrFail($id)->password);
        $this->getJson('/api/clients')->assertOk()->assertJsonCount(1);
        $this->getJson("/api/clients/{$id}")->assertOk()->assertJsonPath('email', 'new@example.test');
        $this->putJson("/api/clients/{$id}", ['name' => 'Nom modifié', 'email' => 'new@example.test', 'role' => 'gerant'])
            ->assertOk()->assertJsonPath('name', 'Nom modifié')->assertJsonPath('role', 'client');
    }

    public function test_client_email_must_be_unique(): void
    {
        $this->actingAs($this->account('gerant'));
        $client = $this->account('client');

        $this->postJson('/api/clients', [
            'name' => 'Autre client', 'email' => $client->email, 'password' => 'TestPassword2026!',
        ])->assertUnprocessable()->assertJsonValidationErrors('email');
    }

    public function test_client_password_cannot_exceed_bcrypt_byte_limit(): void
    {
        $this->actingAs($this->account('gerant'));
        $this->postJson('/api/clients', [
            'name' => 'Client',
            'email' => 'new@example.test',
            'password' => str_repeat('é', 40),
        ])->assertUnprocessable()->assertJsonValidationErrors('password');
        $this->assertDatabaseMissing('users', ['email' => 'new@example.test']);
    }

    public function test_manager_cannot_edit_a_technician_through_client_endpoint(): void
    {
        $this->actingAs($this->account('gerant'));
        $technician = $this->account('technicien');

        $this->putJson("/api/clients/{$technician->id}", ['name' => 'Modifié', 'email' => $technician->email])->assertNotFound();
        $this->getJson("/api/clients/{$technician->id}")->assertNotFound();
    }

    public function test_manager_can_complete_device_crud(): void
    {
        $this->actingAs($this->account('gerant'));
        $client = $this->account('client');
        $data = $this->deviceData($client);

        $id = $this->postJson('/api/devices', $data)->assertCreated()->assertJsonPath('client.id', $client->id)->json('id');
        $this->getJson('/api/devices')->assertOk()->assertJsonCount(1);
        $this->getJson("/api/devices/{$id}")->assertOk()->assertJsonPath('model', 'A55');
        $this->putJson("/api/devices/{$id}", [...$data, 'model' => 'A56'])->assertOk()->assertJsonPath('model', 'A56');
        $this->deleteJson("/api/devices/{$id}")->assertNoContent();
        $this->assertDatabaseMissing('devices', ['id' => $id]);
    }

    public function test_device_owner_must_be_a_client(): void
    {
        $manager = $this->account('gerant');
        $this->actingAs($manager);
        $this->postJson('/api/devices', $this->deviceData($manager))->assertUnprocessable()->assertJsonValidationErrors('client_id');
        $this->assertDatabaseCount('devices', 0);
    }

    public function test_manager_can_complete_part_crud(): void
    {
        $this->actingAs($this->account('gerant'));
        $data = $this->partData();
        $id = $this->postJson('/api/parts', $data)->assertCreated()->assertJsonPath('price', '125.50')->json('id');
        $this->getJson('/api/parts')->assertOk()->assertJsonCount(1);
        $this->getJson("/api/parts/{$id}")->assertOk()->assertJsonPath('reference', 'ECR-001');
        $this->putJson("/api/parts/{$id}", [...$data, 'quantity' => 7])->assertOk()->assertJsonPath('quantity', 7);
        $this->deleteJson("/api/parts/{$id}")->assertNoContent();
        $this->assertDatabaseMissing('parts', ['id' => $id]);
    }

    public function test_part_update_cannot_use_another_parts_reference(): void
    {
        $this->actingAs($this->account('gerant'));
        $data = $this->partData();
        $part = Part::create($data);
        $other = Part::create([...$data, 'reference' => 'ECR-002']);

        $this->putJson("/api/parts/{$part->id}", [...$data, 'reference' => $other->reference])
            ->assertUnprocessable()->assertJsonValidationErrors('reference');

        $this->assertDatabaseHas('parts', ['id' => $part->id, 'reference' => 'ECR-001']);
    }

    public function test_stale_part_edit_preserves_recent_stock_deduction(): void
    {
        $this->actingAs($this->account('gerant'));
        $data = $this->partData();
        $part = Part::create($data);
        $part->decrement('quantity', 2);

        $this->putJson("/api/parts/{$part->id}", [...$data, 'name' => 'Écran neuf', 'expected_quantity' => 4])
            ->assertOk()->assertJsonPath('quantity', 2)->assertJsonPath('name', 'Écran neuf');
        $this->assertDatabaseHas('parts', ['id' => $part->id, 'quantity' => 2]);
    }

    public function test_stale_stock_change_is_rejected_and_fresh_change_is_allowed(): void
    {
        $this->actingAs($this->account('gerant'));
        $data = $this->partData();
        $part = Part::create($data);
        $part->decrement('quantity', 2);

        $this->putJson("/api/parts/{$part->id}", [...$data, 'quantity' => 7, 'expected_quantity' => 4])->assertConflict();
        $this->assertDatabaseHas('parts', ['id' => $part->id, 'quantity' => 2]);
        $this->putJson("/api/parts/{$part->id}", [...$data, 'quantity' => 7, 'expected_quantity' => 2])
            ->assertOk()->assertJsonPath('quantity', 7);
    }

    public function test_negative_stock_invalid_price_and_duplicate_reference_are_rejected(): void
    {
        $this->actingAs($this->account('gerant'));
        $data = $this->partData();
        Part::create($data);

        $this->postJson('/api/parts', [...$data, 'price' => '-1', 'quantity' => -1])
            ->assertUnprocessable()->assertJsonValidationErrors(['price', 'quantity', 'reference']);
        $this->postJson('/api/parts', [...$data, 'reference' => 'ECR-002', 'price' => '1.123'])
            ->assertUnprocessable()->assertJsonValidationErrors('price');
        $this->assertDatabaseCount('parts', 1);
    }

    public function test_management_routes_reject_unauthenticated_users(): void
    {
        foreach (['clients', 'devices', 'parts'] as $resource) {
            $this->getJson("/api/{$resource}")->assertUnauthorized();
        }
    }

    public function test_non_managers_cannot_manage_resources(): void
    {
        $client = $this->account('client');
        $technician = $this->account('technicien');
        $device = Device::create($this->deviceData($client));
        $part = Part::create($this->partData());

        foreach ([$client, $technician] as $user) {
            $this->actingAs($user);
            foreach (['clients' => $client->id, 'devices' => $device->id, 'parts' => $part->id] as $resource => $id) {
                $this->getJson("/api/{$resource}")->assertForbidden();
                $this->postJson("/api/{$resource}", [])->assertForbidden();
                $this->putJson("/api/{$resource}/{$id}", [])->assertForbidden();
                $this->getJson("/api/{$resource}/{$id}")->assertForbidden();
            }
            $this->deleteJson("/api/devices/{$device->id}")->assertForbidden();
            $this->deleteJson("/api/parts/{$part->id}")->assertForbidden();
        }
        $this->assertDatabaseHas('devices', ['id' => $device->id]);
        $this->assertDatabaseHas('parts', ['id' => $part->id]);
    }
}
