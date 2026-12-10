<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ClientController extends Controller
{
    private const FIELDS = ['id', 'name', 'email', 'role', 'active'];

    public function index()
    {
        return User::where('role', 'client')->orderBy('name')->get(self::FIELDS);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['bail', 'required', 'string', 'min:8', 'max:72', function ($attribute, $value, $fail) {
                if (strlen($value) > 72 || str_contains($value, "\0")) {
                    $fail('Le mot de passe doit contenir au maximum 72 octets, sans caractère nul.');
                }
            }],
        ]);

        $client = User::create([...$data, 'role' => 'client']);

        return response()->json($client->only(self::FIELDS), 201);
    }

    public function show(User $client)
    {
        abort_unless($client->role === 'client', 404);

        return $client->only(self::FIELDS);
    }

    public function status(Request $request, User $client)
    {
        abort_unless($client->role === 'client', 404);
        $data = $request->validate(['active' => ['required', 'boolean']]);

        return DB::transaction(function () use ($client, $data) {
            $client->update($data);
            if (! $client->active && config('session.driver') === 'database') {
                DB::connection(config('session.connection'))
                    ->table(config('session.table', 'sessions'))
                    ->where('user_id', $client->id)->delete();
            }
            return $client->only(self::FIELDS);
        });
    }

    public function update(Request $request, User $client)
    {
        abort_unless($client->role === 'client', 404);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($client->id)],
        ]);

        $client->update($data);

        return $client->only(self::FIELDS);
    }
}
