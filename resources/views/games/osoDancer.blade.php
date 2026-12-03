
@extends('games.main')

@section('title', 'Mapa')

@section('content')
    <x-hoja-dialog />
    <header id="header">
        <div id="cartel-container">
            <img src="{{ Vite::asset('resources/assets/osoDancer/cartel.svg') }}" id="cartel-img">
            <div id="cartel-texto">
                <h1 id="titulo">Oso <br> Dancer</h1>
            </div>
        </div>
    </header>
    <p id="mensaje"></p>

    <div id="vidas">
        <img src="{{ Vite::asset('resources/assets/osoDancer/corazonEntero.png') }}" alt="Vida" class="vida">
        <img src="{{ Vite::asset('resources/assets/osoDancer/corazonEntero.png') }}" alt="Vida" class="vida">
        <img src="{{ Vite::asset('resources/assets/osoDancer/corazonEntero.png') }}" alt="Vida" class="vida">
    </div>

    <main id="game">
        <div id="map"></div>
    </main>

    <div class="timer-bar-container">
        <img src="{{ Vite::asset('resources/assets/osoDancer/barra.svg') }}" id="timer-bar-img" alt="Barra de ritmo">
        <div class="timer-bar">
            <div class="objetivo"></div>
            <div class="izquierda"></div>
            <div class="derecha"></div>
        </div>
    </div>
@endsection

@push('scripts')
    <script>
        window.osoDancerMetricas = {
            idSesion: @json(session('id_sesio_actual')),
            nombreJuego: 'OsoDancer',
            numeroNivel: @json((int) $nivel),
            urlMenu: @json(route('welcome')),
        };
    </script>
    @vite([
        'resources/css/games/osoDancer.css',
        'resources/js/games/osoDancer/app.js',
    ])
@endpush
