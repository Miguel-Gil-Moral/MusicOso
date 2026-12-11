<?php

use App\Models\Rol;
use App\Models\Sesio;
use App\Models\Usuari;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

test('the common metrics endpoint stores omitted metrics as null', function () {
    $rol = Rol::create(['nom' => 'Usuari']);
    $usuari = Usuari::create([
        'nom' => 'oso',
        'contrasenya' => 'contrasenya-segura',
        'rol' => $rol->id,
    ]);

    $sesio = Sesio::create([
        'id_usuari' => $usuari->id,
        'temps_sesio' => 0,
        'data_hora_inici' => now(),
    ]);

    DB::table('nivells')->insert([
        'numero_nivell' => 1,
        'nom_joc' => 'GitarherOso',
    ]);

    $this->actingAs($usuari)
        ->withSession(['id_sesio_actual' => $sesio->id])
        ->postJson(route('metricas.store'), [
            'nom_joc' => 'GitarherOso',
            'vidas' => 4,
            'data_hora_inici' => '2026-12-02T16:30:00+01:00',
        ])
        ->assertOk()
        ->assertJsonPath('id_sesio', $sesio->id)
        ->assertJsonPath('numero_nivell', null)
        ->assertJsonPath('vidas', 4)
        ->assertJsonPath('precisio', null)
        ->assertJsonPath('temps_partida', null)
        ->assertJsonPath('pasos', null)
        ->assertJsonPath('estrellas', null)
        ->assertJsonPath('combo', null)
        ->assertJsonPath('intents', null);

    $this->withSession(['id_sesio_actual' => $sesio->id])
        ->postJson(route('metricas.store'), [
            'nom_joc' => 'GitarherOso',
        ])
        ->assertUnprocessable();
});

test('the common metrics endpoint requires authentication', function () {
    $this->postJson(route('metricas.store'), [])
        ->assertUnauthorized();
});

test('the common metrics endpoint stores the entered GuitarherOso level', function (int $level) {
    $rol = Rol::create(['nom' => 'Usuari']);
    $usuari = Usuari::create([
        'nom' => 'oso',
        'contrasenya' => 'contrasenya-segura',
        'rol' => $rol->id,
    ]);

    $sesio = Sesio::create([
        'id_usuari' => $usuari->id,
        'temps_sesio' => 0,
        'data_hora_inici' => now(),
    ]);

    $response = $this->actingAs($usuari)
        ->withSession(['id_sesio_actual' => $sesio->id])
        ->postJson(route('metricas.store'), [
            'nom_joc' => 'GitarherOso',
            'numero_nivell' => $level,
            'data_hora_inici' => '2026-12-11T16:00:00+01:00',
        ]);

    $response->assertOk()
        ->assertJsonPath('numero_nivell', $level);

    $this->assertDatabaseHas('metricas', [
        'id_sesio' => $sesio->id,
        'nom_joc' => 'GitarherOso',
        'numero_nivell' => $level,
    ]);
})->with([
    'level 7' => 7,
    'level 8' => 8,
    'level 9' => 9,
]);
