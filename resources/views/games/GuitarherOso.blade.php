
@extends('games.main')

@section('title', 'Mapa')

@section('content')
    <audio id="musica-joc" loop preload="auto">
    </audio>
    <x-hoja-dialog />
    <div id="Pantalla_principal" data-nivel="{{ $nivel }}">
        <header id="header">
            <div id="cartel-container">
                <img
                    src="{{ Vite::asset('resources/assets/osoDancer/cartel.svg') }}"
                    id="cartel-img"
                    alt=""
                >
                <div id="cartel-texto">
                    <h1 id="titulo">Guitar <br> herOso</h1>
                </div>
            </div>
        </header>
        <p id="mensaje-juego" class="mensaje-juego mensaje-juego-visible" role="alert" aria-live="assertive">
            Pulsa cualquier tecla para empezar
        </p>
        <section class="game-settings" aria-label="Ajustes de ritmo">
            <label class="game-setting" for="note-travel-duration">
                <span class="game-setting__heading">
                    Duración del viaje
                    <output id="note-travel-duration-value" for="note-travel-duration" aria-live="polite">2500 ms</output>
                </span>
                <input id="note-travel-duration" type="range" min="1000" max="3000" step="100" value="2500">
            </label>
            <label class="game-setting" for="quarter-note-duration">
                <span class="game-setting__heading">
                    Duración del pulso
                    <output id="quarter-note-duration-value" for="quarter-note-duration" aria-live="polite">500 ms</output>
                </span>
                <input id="quarter-note-duration" type="range" min="250" max="1500" step="50" value="500">
            </label>
        </section>
        <div class="Gameplay-container">
            <div class="controles-wrapper">
                <div class="combo-cartel-container">
                    <img
                        src="{{ Vite::asset('resources/assets/osoDancer/cartel.svg') }}"
                        class="combo-cartel-img"
                        alt=""
                    >
                    <div id="combo" class="combo" aria-live="polite">Combo: 0</div>
                </div>
                <div id="Controles" class="Gameplay">
                <div id="7" class="nota control">
                    <p>J</p>
                </div>

                <div id="6" class="nota control">
                    <p>H</p>
                </div>

                <div id="5" class="nota control">
                    <p>G</p>
                </div>

                <div id="4" class="nota control">
                    <p>F</p>
                </div>

                <div id="3" class="nota control">
                    <p>D</p>
                </div>

                <div id="2" class="nota control">
                    <p>S</p>
                </div>

                <div id="1" class="nota control">
                    <p>A</p>
                </div>
                </div>
            </div>
            <div id="Pentagrama" class="Gameplay">

                <div id="G" class="nota">
                    <div class="linea-blanca"></div>
                </div>

                <div id="F" class="nota">
                  <div class="linea-horizontal"></div>
                </div>

                <div id="E" class="nota">
                    <div class="linea-blanca"></div>
                </div>

                <div id="D" class="nota">
                  <div class="linea-horizontal"></div>
                </div>

                <div id="C" class="nota">
                    <div class="linea-blanca"></div>
                </div>

                <div id="B" class="nota">
                  <div class="linea-horizontal"></div>
                </div>

                <div id="A" class="nota">
                    <div class="linea-blanca"></div>
                </div>
            </div>
            <div class="marco-nivel">
                <img
                    src="{{ Vite::asset('resources/assets/osoDancer/barra.svg') }}"
                    class="marco-nivel-img"
                    alt=""
                    aria-hidden="true"
                >
                <div class="barra-nivel">
                    <div
                        id="marcador-nivel"
                        class="marcador-nivel"
                        role="progressbar"
                        aria-label="Precisión"
                        aria-valuemin="0"
                        aria-valuemax="100"
                        aria-valuenow="50"
                    ></div>
                </div>
            </div>
        </div>
    </div>
   
@endsection

@push('scripts')
    @vite([
        'resources/css/games/GuitarherOso.css',
        'resources/js/games/GuitarherOso/Controls.js',
    ])
@endpush
