@props([
    'id' => 'hoja',
    'href' => route('welcome'),
    'withBack' => true,
    'backLabel' => 'Volver al mapa',
    'backBlueprint' => 'salida',
])

@if ($withBack)
    <button
        type="button"
        class="back-button"
        data-hoja-open="{{ $id }}"
        data-hoja-blueprint="{{ $backBlueprint }}"
        aria-label="{{ $backLabel }}"
    >
        <img src="{{ Vite::asset('resources/assets/backButton.png') }}" alt="">
    </button>
@endif

<dialog
    id="{{ $id }}"
    class="hoja-dialog"
    aria-labelledby="{{ $id }}-title"
    data-hoja-dialog
    data-hoja-default-href="{{ $href }}"
    {{ $attributes }}
>
    <div class="hoja-dialog__content">
        <h2 id="{{ $id }}-title" data-hoja-title></h2>
        <p data-hoja-message></p>
        <div class="hoja-dialog__actions" data-hoja-actions></div>
    </div>
</dialog>
