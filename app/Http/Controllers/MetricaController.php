<?php

namespace App\Http\Controllers;

use App\Models\Metrica;
use App\Models\Sesio;
use App\Models\Usuari;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Process;
use Illuminate\Validation\Rule;

class MetricaController extends Controller
{
    public function index()
    {
        $metricas = Metrica::all();

        return view('metricas', compact('metricas'));
    }

    public function analizar(Request $request): JsonResponse
    {
        $request->validate([
            'juego' => 'required|string',
        ]);

        $juego = $request->input('juego');
        $scriptPath = app_path('scripts/Analisi_de_metriques.py');
        $pythonBinary = config('services.python.binary') ?: $this->discoverPythonBinary();

        if ($pythonBinary === null) {
            return response()->json([
                'error' => true,
                'message' => 'No se encontró Python. Configura PYTHON_BINARY con la ruta al ejecutable de Python.',
            ], 500);
        }

        $result = Process::path(base_path())->run([
            $pythonBinary,
            $scriptPath,
            $juego,
        ]);

        if ($result->failed()) {
            return response()->json([
                'error' => true,
                'message' => 'Error al ejecutar Python: '.$result->errorOutput(),
            ], 500);
        }

        $data = json_decode($result->output(), true);

        if (! $data) {
            return response()->json([
                'error' => true,
                'message' => 'Python no ha devuelto un JSON valido '.$result->output(),
            ], 500);
        }

        return response()->json($data);
    }

    private function discoverPythonBinary(): ?string
    {
        if (PHP_OS_FAMILY !== 'Windows') {
            return 'python3';
        }

        $localAppData = getenv('LOCALAPPDATA');

        if (! is_string($localAppData) || $localAppData === '') {
            return null;
        }

        $pythonBinaries = glob(
            rtrim($localAppData, '\\/').DIRECTORY_SEPARATOR.'Programs'.DIRECTORY_SEPARATOR.'Python'.DIRECTORY_SEPARATOR.'Python*'.DIRECTORY_SEPARATOR.'python.exe'
        ) ?: [];

        usort(
            $pythonBinaries,
            static fn (string $first, string $second): int => strnatcmp($second, $first)
        );

        return $pythonBinaries[0] ?? null;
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
