export function guardarMetricas(metricas, { endpoint = '/metricas', keepalive = false } = {}) {
    const csrf = document.querySelector('meta[name="csrf-token"]')?.content
    
    if (!csrf) {
        return Promise.reject(new Error('No s\'ha trobat el token CSRF per desar les mètriques.'));
    }

    return fetch(endpoint, {
        method: 'POST',
        keepalive,
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': csrf
        },
        body: JSON.stringify(metricas)
    });
}