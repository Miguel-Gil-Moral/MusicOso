document.getElementById('botonMetricas').addEventListener('click', function() {
    const nombreJuego = document.getElementById('juego').value;
    const contenedor = document.getElementById('metricasImagenes');
    const url = this.dataset.url;
    const token = this.dataset.token;

    if(!nombreJuego) {
        alert('Selecciona un juego, porfavor');
        return;
    }
    fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': token
        },
        body: JSON.stringify({ juego : nombreJuego })
    })
    .then(async response => {
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || 'Error en el servidor (' + response.status + ')');
        }
        return data;
    })
    .then(data => {
        if (data.grafics && data.grafics.length > 0) {
            data.grafics.forEach(ruta => {
                const imagen = document.createElement('img');

                imagen.src = '/' + ruta;
                imagen.alt = 'Gráfico de métricas';
                imagen.style.width = '100%';
                imagen.style.maxWidth = '550px';

                contenedor.appendChild(imagen);
            });
        }
    })
    .catch(error => console.error('No se ha podido ejecutar el script:', error));
})