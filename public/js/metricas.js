const select = document.getElementById('juego');

cambiarSrc(select.value);

select.addEventListener('change', function(event) {
    const valor = event.target.value;

    cambiarSrc(valor);
});

function cambiarSrc(valor) {
    const graficos = document.querySelectorAll('#divGraficos img');
    let iteracion = 1;
    graficos.forEach(element => {
        switch (iteracion) {
            case 1:
                element.src = 'grafics/' + valor + '/1_distribucio_temps.png';
                break;
            case 2:
                element.src = 'grafics/' + valor + '/2_correlacio_intents_precisio.png';
                break;
            case 3:
                element.src = 'grafics/' + valor + '/3_evolucio_dau.png';
                break;
            case 4:
                element.src = 'grafics/' + valor + '/4_punt_abandonament.png';
                break;
        }
        iteracion++;
    });
}