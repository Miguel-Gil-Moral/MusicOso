@extends('games.main')

@section('title', 'Mapa')

@section('content')

    <button type="button" class="back-button" data-leave-dialog="confirmar-salida-guitarher-oso" aria-label="Volver al mapa">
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
        </header>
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
                <div>
                    <button id="botonMenu">Menú</button>
                    <button id="botonReanudar">Reanudar</button>
                    <button id="botonReiniciar">Reintentar</button>
                </div>
            </div>
        </div>

        <script src='{{ asset('GeOsometryDash/js/script.js') }}'></script>
        <script src="{{ asset('GeOsometryDash/js/niveles.js') }}"></script>
        <script src="{{ asset('GeOsometryDash/js/personaje.js') }}"></script>
        <script src='{{ asset('GeOsometryDash/js/colisiones.js') }}'></script>
        <script src="{{ asset('GeOsometryDash/js/metricas.js') }}"></script>

@endsection

@push('scripts')
    {{-- <script>
        window.GeOsometryDashMetricas = {
            idSesion: @json(session('id_sesio_actual')),
            nombreJuego: 'GeOsometryDash',
            numeroNivel: @json((int) $nivel),
        };
    </script> --}}
    @vite([
        'resources/css/components/confirm-leave-level.css',
        'resources/js/components/confirm-leave-level.js',
        ])
@endpush
