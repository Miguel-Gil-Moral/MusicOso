<?php

namespace App\Http\Controllers;

use App\Models\Metrica;
use App\Models\Sesio;
use App\Models\Usuari;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Symfony\Component\Process\Exception\ProcessFailedException;
use Symfony\Component\Process\Process;

class MetricaController extends Controller
{
    public function index(Request $request)
    {
        $juego = $request->query('juego', 'GitarherOso');

        $juego = validator(
            ['juego' => $juego],
            ['juego' => ['required', Rule::in([
                'GitarherOso',
                'OsoDancer',
                'GeOsometryDash',
            ])]]
        )->validate()['juego'];

        if ($request->filled('juego')) {
            $process = new Process([
                'python',
                base_path('app/scripts/Analisi_de_metriques.py'),
                $juego,
            ], base_path());
            $process->run();

            //if (! $process->isSuccessful()) {
                //throw new ProcessFailedException($process);
            //}
        }

        $metricas = Metrica::all();

        return view('metricas', compact('metricas', 'juego'));
    }

    public function create()
    {
        //
    }

    public function store(Request $request): JsonResponse
    {
        $usuari = $request->user();

        if (! $usuari instanceof Usuari) {
            abort(403);
        }

        $sesio = Sesio::query()
            ->whereKey($request->session()->get('id_sesio_actual'))
            ->where('id_usuari', $usuari->getAuthIdentifier())
            ->firstOrFail();

        $datos = $request->validate([
            'nom_joc' => ['required', 'string', Rule::exists('nivells', 'nom_joc')],
            'numero_nivell' => [
                'nullable',
                'integer',
                Rule::exists('nivells', 'numero_nivell')
                    ->where('nom_joc', $request->input('nom_joc')),
            ],
            'precisio' => 'nullable|numeric|min:0|max:100',
            'temps_partida' => 'nullable|integer|min:0',
            'pasos' => 'nullable|integer|min:0',
            'vidas' => 'nullable|integer|min:0',
            'estrellas' => 'nullable|integer|min:0|max:3',
            'combo' => 'nullable|integer|min:0',
            'intents' => 'nullable|integer|min:0',
            'data_hora_inici' => 'required|date',
        ]);

        $datos = array_merge([
            'id_sesio' => $sesio->id,
            'numero_nivell' => null,
            'precisio' => null,
            'temps_partida' => null,
            'pasos' => null,
            'vidas' => null,
            'estrellas' => null,
            'combo' => null,
            'intents' => null,
        ], $datos);

        if ($datos['nom_joc'] === 'GitarherOso' && $datos['numero_nivell'] !== null) {
            $datos['numero_nivell'] = [
                7 => 1,
                8 => 2,
                9 => 3,
            ][$datos['numero_nivell']] ?? $datos['numero_nivell'];
        }

        $metrica = Metrica::create($datos);

        return response()->json($metrica);
    }

    public function show(string $id)
    {
        return Metrica::findOrFail($id);
    }

    public function edit(string $id)
    {
        //
    }

    public function update(Request $request, string $id)
    {
        //
    }

    public function destroy(string $id)
    {
        //
    }
}
