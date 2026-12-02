<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('medewerker kan inloggen met juiste gegevens', function () {
    $user = User::factory()->create(['email' => 'medewerker@geoprofs.nl', 'password' => 'password123']);

    $response = $this->postJson('/api/login', [
        'email' => $user->email,
        'password' => 'password123',
    ]);

    $response->assertOk()->assertJsonStructure(['token']);
});

test('inloggen met fout wachtwoord geeft een fout', function () {
    $user = User::factory()->create(['password' => 'password123']);

    $response = $this->postJson('/api/login', [
        'email' => $user->email,
        'password' => 'verkeerd',
    ]);

    $response->assertStatus(422);
});

test('manager moet via de manager login inloggen', function () {
    $manager = User::factory()->manager()->create(['password' => 'password123']);

    $response = $this->postJson('/api/login', [
        'email' => $manager->email,
        'password' => 'password123',
    ]);

    $response->assertStatus(403);
});
