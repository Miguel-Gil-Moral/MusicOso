@extends('games.main')

@section('title', 'Mapa')

@section('content')

    {{-- <x-hoja-dialog />
    <div id="Pantalla_principal" data-nivel="{{ $nivel }}}}">
        <header id="header">
            <div id="cartel-container">
                <img src="{{ Vite::asset('resources/assets/osoDancer/cartel.svg') }}" id="cartel-img" alt="">
                <div id="cartel-texto">
                    <h1 id="titulo">GeOsometry <br> Dash</h1>
                </div>
            </div>
        </header> --}}
        <a href="{{ route('welcome') }}"><button id="botonSalir" type="button">Salir</button></a>
        <link rel="stylesheet" href="{{ asset('GeOsometryDash/css/GeOsometryDash.css') }}">

        <div id="bodyJuego">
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
                        <button id="botonMenu">Menú</button>
                        <button id="botonReanudar">Reanudar</button>
                        <button id="botonReiniciar">Reintentar</button>
                        <button id="botonVolverJugar" hidden>Volver a jugar</button>
                    </div>
                </div>
            </div>
        </div>
    {{-- </div> --}}

    <script src='{{ asset('GeOsometryDash/js/script.js') }}'></script>
    <script src="{{ asset('GeOsometryDash/js/niveles.js') }}"></script>
    <script src="{{ asset('GeOsometryDash/js/personaje.js') }}"></script>
    <script src='{{ asset('GeOsometryDash/js/colisiones.js') }}'></script>

@endsection
