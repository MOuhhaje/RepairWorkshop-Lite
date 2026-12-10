<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClientStatusTest extends TestCase
{
    use RefreshDatabase;

    private function account(string $role): User
    {
        return User::create(['name' => $role, 'email' => $role.'@example.test', 'password' => 'Password123!', 'role' => $role]);
    }

    public function test_manager_can_disable_and_enable_client(): void
    {
        $client = $this->account('client');
        $this->actingAs($this->account('gerant'));
        $this->patchJson("/api/clients/{$client->id}/status", ['active' => false])->assertOk()->assertJsonPath('active', false);
        $this->assertFalse($client->fresh()->active);
        $this->patchJson("/api/clients/{$client->id}/status", ['active' => true])->assertOk()->assertJsonPath('active', true);
    }

    public function test_disabled_client_cannot_log_in(): void
    {
        $client = $this->account('client');
        $client->update(['active' => false]);
        $this->postJson('/api/login', ['email' => $client->email, 'password' => 'Password123!'])->assertUnprocessable()->assertJsonValidationErrors('email');
        $this->assertGuest('web');
    }

    public function test_disabled_client_cannot_use_existing_session(): void
    {
        $client = $this->account('client');
        $client->update(['active' => false]);
        $this->actingAs($client)->getJson('/api/repairs')->assertUnauthorized();
    }

    public function test_only_manager_can_change_client_status(): void
    {
        $client = $this->account('client');
        $manager = $this->account('gerant');
        $this->actingAs($client)->patchJson("/api/clients/{$client->id}/status", ['active' => false])->assertForbidden();
        $this->actingAs($manager)->patchJson("/api/clients/{$manager->id}/status", ['active' => false])->assertNotFound();
        $this->assertTrue($client->fresh()->active);
    }
}
