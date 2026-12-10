<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Comptes fictifs réservés au développement local.
        if (! app()->environment('local', 'testing')) {
            return;
        }

        foreach (['gerant', 'technicien', 'client'] as $role) {
            User::firstOrCreate(
                ['email' => $role.'@repairworkshop.test'],
                ['name' => ucfirst($role), 'password' => 'DemoPassword2026!', 'role' => $role]
            );
        }
    }
}
