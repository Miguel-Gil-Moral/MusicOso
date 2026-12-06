@extends('games.main')

@section('title', 'Mapa')

@section('content')

    {{-- <button type="button" class="back-button" data-leave-dialog="confirmar-salida-guitarher-oso" aria-label="Volver al mapa">
        <img src="{{ Vite::asset('resources/assets/backButton.png') }}" alt="">
    </button>
    <x-confirm-leave-level dialog-id="confirmar-salida-ge-oso-metrydash" />
    <div id="Pantalla_principal">
        <header id="header">
            <div id="cartel-container">
                <img src="{{ Vite::asset('resources/assets/osoDancer/cartel.svg') }}" id="cartel-img" alt="">
                <div id="cartel-texto">
                    <h1 id="titulo">GeOsometry <br> Dash</h1>
                </div>
            </div>
        </header> --}}
        <link rel="stylesheet" href="{{ asset('GeOsometryDash/css/GeOsometryDash.css') }}">

        <div>
            <p>Aqui las corcheas para que salten al ritmo</p>
        </div>

        <div id="contenedorJuego">
            <button id="botonJuego">Jugar</button>
            <div id="niveles">
                <a data-nombre="StereOso Madness">
                    <div class="nivel">
                        <h4>Dificultad: Facíl</h4>
                        <h2>StereOso Madness</h2>
                        <p>Mecánicas: Surf y Espejo</p>
                    </div>
                </a>
                <a data-nombre="Oso Can't Let Go">
                    <div class="nivel">
                        <h4>Dificultad: Media</h4>
                        <h2>Oso Can't Let Go</h2>
                        <p>Mecánicas: Surf, Espejo, Bola, Bayas</p>
                    </div>
                </a>
                <a data-nombre="UltraOso">
                    <div class="nivel">
                        <h4>Dificultad: Difícil</h4>
                        <h2>UltraOso</h2>
                        <p>Mecánicas: Surf, Espejo, Bola, Ufo, Bayas, Trampolines</p>
                    </div>
                </a>
            </div>
            <div id="pantallaPausa">
                <h1 id="encabezadoPausa"></h1>
                <p id="tiempoRecord"></p>
                <div>
                    <button type="button" id="botonMenu">Menú</button>
                    <button type="button" id="botonReanudar">Reanudar</button>
                    <button type="button" id="botonReiniciar">Reintentar</button>
                    <button type="button" id="botonPracticaPausa">Modo Práctica</button>
                </div>
            </div>
            <div id="pantallaVictoria">
                <h1 id="encabezadoVictoria"></h1>
                <p id="estadoVictoria"></p>
                <p id="detallesVictoria"></p>
                <div>
                    <button type="button" id="botonVictoriaMenu">Menú</button>
                    <button type="button" id="botonVictoriaRejugar">Volver a jugar</button>
                </div>
            </div>
        </div>

        <div id="controlVelocidad">
            <label for="barraVelocidad">Velocidad:</label>
            <input type="range" id="barraVelocidad" min="0.5" max="2" step="0.1" value="1">
            <span id="valorVelocidad">1.0x</span>
            <button type="button" id="botonPractica">Practicar nivel</button>
            <span id="ayudaPractica" hidden>Z: Punto · X: Quitar</span>
        </div>

        <script src='{{ asset('GeOsometryDash/js/script.js') }}'></script>
        <script src="{{ asset('GeOsometryDash/js/niveles.js') }}"></script>
        <script src="{{ asset('GeOsometryDash/js/personaje.js') }}"></script>
        <script src='{{ asset('GeOsometryDash/js/colisiones.js') }}'></script>

@endsection

@push('scripts')
    @vite([
        'resources/css/components/confirm-leave-level.css',
        'resources/js/components/confirm-leave-level.js',
        'resources/js/games/GeOsometryDash/metricas.js',
        ])
@endpush
