<?php

use Illuminate\Support\Facades\Process;

test('uses the configured Python executable to analyze metrics', function () {
    $pythonBinary = 'C:\\Python\\python.exe';
    $scriptPath = app_path('scripts/Analisi_de_metriques.py');
    $game = 'GitarherOso';

    config(['services.python.binary' => $pythonBinary]);
    Process::fake([
        '*' => '{"joc":"GitarherOso"}',
    ]);

    $this->postJson(route('metricas.analizar'), [
        'juego' => $game,
    ])
        ->assertOk()
        ->assertJsonPath('joc', $game);

    Process::assertRan([
        $pythonBinary,
        $scriptPath,
        $game,
    ]);
});
