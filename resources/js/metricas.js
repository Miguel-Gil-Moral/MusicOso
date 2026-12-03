export function guardarMetricas(metricas, { endpoint = '/metricas', keepalive = false } = {}) {
    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;

    if (!csrfToken) {
        return Promise.reject(new Error('No s’ha trobat el token CSRF per desar les mètriques.'));
    }

    return fetch(endpoint, {
        method: 'POST',
        keepalive,
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': csrfToken
        },
        body: JSON.stringify(metricas)
    });
}