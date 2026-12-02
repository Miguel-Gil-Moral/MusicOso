function guardarDatos(numero_nivell, tiempo, precision, estrellas, intentos) {
    let id_sesio = null;
    const data = {
        id_sesio: id_sesio,
        nom_joc: 'GeOsometryDash',
        numero_nivell: numero_nivell,
        tiemps_partida: tiempo,
        precisio: precision,
        vidas: null,
        combo: null,
        estrellas: estrellas,
        pasos: null,
        intents: intentos
    };

    fetch('/metricas', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content
        },
        body: JSON.stringify(data)
    });

    fetch('/sesiones')
    .then(response => response.json())
    .then(data => {
        id_sesio = data.id;
    })
}