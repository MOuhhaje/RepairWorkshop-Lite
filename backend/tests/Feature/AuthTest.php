<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private function account(string $role = 'client'): User
    {
        return User::create([
            'name' => 'Compte test',
            'email' => $role.'@example.test',
            'password' => 'TestPassword2026!',
            'role' => $role,
        ]);
    }

    public function test_guest_cannot_access_user(): void
    {
        $this->getJson('/api/user')->assertUnauthorized();
    }

    public function test_valid_credentials_open_session(): void
    {
        $user = $this->account();
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'TestPassword2026!'])->assertOk();
        $this->assertAuthenticatedAs($user);
        $this->getJson('/api/user')->assertOk()->assertJson(['role' => 'client'])->assertJsonMissingPath('password');
    }

    public function test_invalid_credentials_are_rejected(): void
    {
        $user = $this->account();
        $this->postJson('/api/login', ['email' => $user->email, 'password' => 'incorrect'])->assertUnprocessable();
        $this->assertGuest();
    }

    public function test_client_cannot_access_manager_route(): void
    {
        $this->actingAs($this->account())->getJson('/api/dashboard/access')->assertForbidden();
    }

    public function test_manager_can_access_manager_route(): void
    {
        $this->actingAs($this->account('gerant'))->getJson('/api/dashboard/access')->assertOk();
    }

    public function test_logout_ends_session(): void
    {
        $this->actingAs($this->account())->postJson('/api/logout')->assertNoContent();
        $this->assertGuest();
    }
}
