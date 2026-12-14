@extends('layouts.app')

@section('title', 'Selección de niveles')

@section('content')
@vite('resources/css/welcome.css')

<div class="welcome-background">
    <form action="{{ route('logout') }}" method="POST" class="logout-form">
        @csrf
        <button type="submit" class="logout-button" aria-label="Cerrar sesión">
            <img src="{{ Vite::asset('resources/assets/buttonLogout.png') }}" alt="">
        </button>
    </form>

    @php
        $nivelDesbloqueado = auth()->user()->nivells_superats + 1;
    @endphp
    @for ($i = 1; $i <= 9; $i++)
        @php
            $bloqueado = $i > $nivelDesbloqueado;
            if ($i <= 3) {
                $juego = 'osoDancer';
            } elseif ($i <= 6) {
                $juego = 'GeOsometryDash';
            } else {
                $juego = 'GuitarherOso';
            }
        @endphp
        @if ($bloqueado)
            <span class="boton-nivel nivel-{{ $i }} nivel-bloqueado"
                  aria-label="Nivel {{ $i }} bloqueado" aria-disabled="true"></span>
        @else
            <a href="{{ route('games.'.$juego, ['nivel' => $i]) }}"
               class="boton-nivel nivel-{{ $i }}"
               aria-label="Jugar nivel {{ $i }}"></a>
        @endif
    @endfor
</div>

<script>
    window.addEventListener("pageshow", function(event) {
        if (event.persisted) window.location.reload();
    });

    window.addEventListener("load", function() {
        const contenedor = document.querySelector(".welcome-background");

        window.scrollTo(0, document.body.scrollHeight);
        contenedor.scrollTop = contenedor.scrollHeight;
    });
</script>
@endsection
