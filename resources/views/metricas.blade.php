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

    <div id="metricasEncabezado">
        <form>
            @csrf

            <label for="juego">Selecciona un juego</label>
            <select id="juego" name="juego">
                <option value="">Selecciona un juego</option>
                <option value="GitarherOso">GitarherOso</option>
                <option value="OsoDancer">OsoDancer</option>
                <option value="GeOsometryDash">GeOsometryDash</option>
            </select>
            <button id="botonMetricas"
                data-url="{{ route('metricas.analizar') }}"
                data-token="{{ csrf_token() }}"
                type="button">Analizar métricas</button>
        </form>

        <div id="metricasImagenes"></div>
    </div>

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
                <td>{{ $metrica->numero_nivell }}</td>
                <td>{{ $metrica->precisio }}</td>
                <td>{{ $metrica->vidas ?? 'default' }}</td>
                <td>{{ $metrica->combo ?? 'default' }}</td>
                <td>{{ $metrica->pasos ?? 'default' }}</td>
                <td>{{ $metrica->intents ?? 'default' }}</td>
                <td>{{ $metrica->estrellas ?? 'default' }}</td>
                <td>{{ $metrica->temps_partida ?? 'default' }}</td>
            </tr>
        @endforeach
    </table>
</body>

<script src="{{ asset('js/metricas.js') }}"></script>
</html>
