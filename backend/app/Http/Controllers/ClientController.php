<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ClientController extends Controller
{
    public function index()
    {
        return User::where('role', 'client')->orderBy('name')->get(['id', 'name', 'email', 'role']);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'max:72'],
        ]);

        $client = User::create([...$data, 'role' => 'client']);

        return response()->json($client->only(['id', 'name', 'email', 'role']), 201);
    }

    public function show(User $client)
    {
        abort_unless($client->role === 'client', 404);

        return $client->only(['id', 'name', 'email', 'role']);
    }

    public function update(Request $request, User $client)
    {
        abort_unless($client->role === 'client', 404);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($client->id)],
        ]);

        $client->update($data);

        return $client->only(['id', 'name', 'email', 'role']);
    }
}
