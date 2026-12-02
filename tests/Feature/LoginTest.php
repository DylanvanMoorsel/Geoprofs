<?php

use App\Models\Department;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

// Maakt een testgebruiker met een afdeling aan (de afdeling is verplicht)
function maakTestGebruiker(string $role = 'employee'): User
{
    $afdeling = Department::create(['name' => 'Testafdeling']);

    return User::factory()->create([
        'role' => $role,
        'department_id' => $afdeling->id,
        'password' => 'password123',
    ]);
}

test('medewerker kan inloggen met juiste gegevens', function () {
    $user = maakTestGebruiker();

    $response = $this->postJson('/api/login', [
        'email' => $user->email,
        'password' => 'password123',
    ]);

    $response->assertOk()->assertJsonStructure(['token']);
});

test('inloggen met fout wachtwoord geeft een fout', function () {
    $user = maakTestGebruiker();

    $response = $this->postJson('/api/login', [
        'email' => $user->email,
        'password' => 'verkeerd',
    ]);

    $response->assertStatus(422);
});

test('manager moet via de manager login inloggen', function () {
    $manager = maakTestGebruiker('manager');

    $response = $this->postJson('/api/login', [
        'email' => $manager->email,
        'password' => 'password123',
    ]);

    $response->assertStatus(403);
});