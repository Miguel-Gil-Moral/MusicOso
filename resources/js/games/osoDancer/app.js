import { estado } from "./estado.js";
import { createMap, matriz, enemigosNivel, reiniciarEnemigos } from "./mapa.js";
import { comprobarTiming } from "./timer.js";
import { guardarMetricas } from "../../metricas.js";

let pasos = 0;
let mediaPrecision = 0;
let inicioPartida = new Date();
let guardandoMetricas = false;
let metricasGuardadas = false;

const configuracionMetricas = window.osoDancerMetricas ?? {};

async function guardarMetricasPartida() {
    if (guardandoMetricas || metricasGuardadas || !configuracionMetricas.idSesion) {
        return;
    }

    guardandoMetricas = true;

    try {
        const respuesta = await guardarMetricas({
            id_sesio: configuracionMetricas.idSesion,
            nom_joc: configuracionMetricas.nombreJuego,
            numero_nivell: configuracionMetricas.numeroNivel,
            precisio: pasos === 0 ? 0 : Number((mediaPrecision / pasos).toFixed(2)),
            pasos,
            vidas: estado.vidas,
            intents: 1,
            data_hora_inici: inicioPartida.toISOString(),
        });

        if (!respuesta.ok) {
            throw new Error('No se han podido guardar las métricas de la partida.');
        }

        metricasGuardadas = true;
    } catch (error) {
        console.error(error);
    } finally {
        guardandoMetricas = false;
    }
}

document.addEventListener("keydown", async (event) => {
    if (guardandoMetricas || event.repeat) return;
    let newX = estado.playerX;
    let newY = estado.playerY;

    switch (event.key) {
        case "ArrowUp":
            newY--;
            break;
        case "ArrowDown":
            newY++;
            break;
        case "ArrowLeft":
            newX--;
            break;
        case "ArrowRight":
            newX++;
            break;
        default:
            return;
    }

    event.preventDefault();

    let precision = comprobarTiming();

    if (precision === 0) {
        return;
    }

    mediaPrecision += precision;
    pasos++;

    const indiceEnemigo = enemigosNivel.findIndex(enemigo => enemigo.x === newX && enemigo.y === newY);

    if (indiceEnemigo !== -1) {
        const enemigo = enemigosNivel[indiceEnemigo];
        estado.ataque = { x: newX - estado.playerX, y: newY - estado.playerY };
        enemigo.vida -= 1;

        if (enemigo.vida <= 0) {
            enemigosNivel.splice(indiceEnemigo, 1);
        }

        // El jugador ataca desde su casilla, incluso si derrota al enemigo.
        createMap();
        return;
    }

    const cell = matriz[newY]?.[newX];

    if (cell === undefined || cell === 1) {
        return;
    } else if (cell === 2) {
        estado.playerX = 2;
        estado.playerY = 2;
    } else if (cell === 3) {
        estado.finalizando = true;
        await guardarMetricasPartida();
        alert("¡Has llegado a la salida!" + "\n Pasos usados: " + pasos + "\n Porcentaje acierto: " + (mediaPrecision / pasos).toFixed(2));
        pasos = 0;
        mediaPrecision = 0;
        inicioPartida = new Date();
        metricasGuardadas = false;
        estado.playerX = 2;
        estado.playerY = 2;
        reiniciarEnemigos();
        estado.finalizando = false;
    } else {
        estado.playerX = newX;
        estado.playerY = newY;
    }

    createMap();
});

createMap();
