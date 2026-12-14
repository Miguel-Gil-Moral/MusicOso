<?php

test('GuitarherOso renders the requested level for each entrance level', function (int $level) {
    $this->get(route('games.GuitarherOso', ['nivel' => $level]))
        ->assertOk()
        ->assertSee("data-nivel=\"{$level}\"", false);
})->with([
    'level 7' => 7,
    'level 8' => 8,
    'level 9' => 9,
]);

test('GuitarherOso rejects unsupported entrance levels', function () {
    $this->get('/games/GuitarherOso/10')
        ->assertNotFound();
});
