<?php

namespace App\Http\Controllers;

use App\Models\Device;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DeviceController extends Controller
{
    public function index()
    {
        return Device::with('client:id,name,email')->latest('id')->get();
    }

    public function store(Request $request)
    {
        $device = Device::create($this->validated($request));

        return response()->json($device->load('client:id,name,email'), 201);
    }

    public function show(Device $device)
    {
        return $device->load('client:id,name,email');
    }

    public function update(Request $request, Device $device)
    {
        $device->update($this->validated($request));

        return $device->load('client:id,name,email');
    }

    public function destroy(Device $device)
    {
        try {
            $device->delete();
        } catch (QueryException $exception) {
            // Les futures clés étrangères des dossiers interdiront la suppression.
            if ((string) $exception->getCode() !== '23000') {
                throw $exception;
            }

            return response()->json(['message' => 'Impossible de supprimer un appareil utilisé dans un dossier.'], 409);
        }

        return response()->noContent();
    }

    private function validated(Request $request): array
    {
        return $request->validate([
            'client_id' => ['required', 'integer', Rule::exists('users', 'id')->where('role', 'client')],
            'type' => ['required', 'string', 'max:80'],
            'brand' => ['required', 'string', 'max:100'],
            'model' => ['required', 'string', 'max:100'],
            'serial_number' => ['nullable', 'string', 'max:150'],
        ]);
    }
}
