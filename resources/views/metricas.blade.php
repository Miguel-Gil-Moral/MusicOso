<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Metricas</title>
    <link rel="stylesheet" href="{{ asset('css/metricas.css') }}">
</head>

<body>
    <h1>Metricas</h1>
    <table>
        <tr>
            <th>Nombre</th>
            <th>Nivel</th>
            <th>Precision</th>
            <th>Vidas</th>
            <th>Combo</th>
            <th>Pasos</th>
            <th>Intentos</th>
            <th>Estrellas</th>
            <th>Tiempo Partida</th>
        </tr>
        @foreach ($metricas as $metrica)
            <tr>
                <td>{{ $metrica->nom_joc }}</td>
                <td>
                    {{ $metrica->numero_nivell }}
                </td>
                <td>{{ $metrica->precisio }}</td>
                <td>
                    @if ($metrica->vidas != null)
                        {{ $metrica->vidas }}
                    @else
                        default
                    @endif
                </td>
                <td>
                    @if ($metrica->combo != null)
                        {{ $metrica->combo }}
                    @else
                        default
                    @endif
                </td>
                <td>{{ $metrica->pasos }}</td>
                <td>
                    @if ($metrica->pasos != null)
                        {{ $metrica->pasos }}
                    @else
                        default
                    @endif
                </td>
                <td>
                    @if ($metrica->intents != null)
                        {{ $metrica->intents }}
                    @else
                        default
                    @endif
                </td>
                <td>
                    @if ($metrica->estrellas != null)
                        {{ $metrica->estrellas }}
                    @else
                        default
                    @endif
                </td>
                <td>
                    @if ($metrica->temps_partida != null)
                        {{ $metrica->temps_partida }}
                    @else
                        default
                    @endif
                </td>
            </tr>
        @endforeach
    </table>
    <form method="GET" action="{{ route('metricas.index') }}">
        <label for="juego">Selecciona un juego:</label>
        <select id="juego" name="juego" onchange="this.form.submit()">
            <option value="GitarherOso" @selected($juego === 'GitarherOso')>GitarherOso</option>
            <option value="OsoDancer" @selected($juego === 'OsoDancer')>OsoDancer</option>
            <option value="GeOsometryDash" @selected($juego === 'GeOsometryDash')>GeOsometryDash</option>
        </select>
    </form>
</body>

            <label for="juego">Selecciona un juego</label>
            <select id="juego" name="juego">
                <option value="">Selecciona un juego</option>
                <option value="OsoDancer">osoDancer</option>
                <option value="GeOsometryDash">GeOsometryDash</option>
                <option value="GuitarherOso">GuitarherOso</option>
            </select>
            <button id="botonMetricas" data-url="{{ route('metricas.analizar') }}" data-token="{{ csrf_token() }}" type="button">Analizar métricas</button>
        </form>
        <div id="metricasImagenes">

        </div>
        {{-- <table>
            <tr>
                <th>Nombre</th>
                <th>Nivel</th>
                <th>Precision</th>
                <th>Vidas</th>
                <th>Combo</th>
                <th>Pasos</th>
                <th>Intentos</th>
                <th>Estrellas</th>
                <th>Tiempo Partida</th>
            </tr>
            @foreach ($metricas as $metrica)
                <tr>
                    <td>{{ $metrica->nom_joc }}</td>
                    <td>{{ $metrica->numero_nivell }}</td>
                    <td>{{ $metrica->precisio }}</td>
                    <td>
                        @if ($metrica->vidas != null)
                            {{ $metrica->vidas }}
                        @else
                            default
                        @endif
                    </td>
                    <td>
                        @if ($metrica->combo != null)
                            {{ $metrica->combo }}
                        @else
                            default
                        @endif
                    </td>
                    <td>
                        @if ($metrica->pasos != null)
                            {{ $metrica->pasos }}
                        @else
                            default
                        @endif
                    </td>
                    <td>
                        @if ($metrica->intents != null)
                            {{ $metrica->intents }}
                        @else
                            default
                        @endif
                    </td>
                    <td>
                        @if ($metrica->estrellas != null)
                            {{ $metrica->estrellas }}
                        @else
                            default
                        @endif
                    </td>
                    <td>
                        @if ($metrica->temps_partida != null)
                            {{ $metrica->temps_partida }}
                        @else
                            default
                        @endif
                    </td>
                </tr>
            @endforeach
        </table> --}}
    </div>
</body>
<script src="https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.js"></script>
</html>
