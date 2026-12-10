<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LocaleTest extends TestCase
{
    use RefreshDatabase;

    public function test_login_validation_uses_requested_language(): void
    {
        $this->postJson('/api/login', [], ['Accept-Language' => 'ar'])
            ->assertUnprocessable()->assertJsonPath('errors.email.0', 'حقل البريد الإلكتروني مطلوب.');
        $this->postJson('/api/login', [], ['Accept-Language' => 'fr'])
            ->assertUnprocessable()->assertJsonPath('errors.email.0', 'Le champ adresse e-mail est obligatoire.');
        $this->postJson('/api/login', [], ['Accept-Language' => 'en'])
            ->assertUnprocessable()->assertJsonPath('errors.email.0', 'The email field is required.');
    }
}
