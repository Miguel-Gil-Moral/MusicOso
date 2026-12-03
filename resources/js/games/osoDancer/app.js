import { estado } from "./estado.js";
import { createMap, matriz, enemigosNivel } from "./mapa.js";
import { alTickJugador, comprobarTiming } from "./timer.js";
import { reiniciarVidasPartida } from "./vidas.js";
import { guardarMetricas } from "../../metricas.js";

let pasos = 0;
let mediaPrecision = 0;
let inicioPartida = new Date();
let guardandoMetricas = false;
let metricasGuardadas = false;

const configuracionMetricas = window.osoDancerMetricas ?? {};

function hojaAbierta() {
    return Boolean(document.querySelector("dialog.hoja-dialog[open], dialog.leave-level-dialog[open]"));
}

function formatearFechaMetricas(fecha) {
    const pad = (valor) => String(valor).padStart(2, "0");

    return [
        fecha.getFullYear(),
        pad(fecha.getMonth() + 1),
        pad(fecha.getDate()),
    ].join("-") + " " + [
        pad(fecha.getHours()),
        pad(fecha.getMinutes()),
        pad(fecha.getSeconds()),
    ].join(":");
}

async function guardarMetricasPartida() {
    if (guardandoMetricas || metricasGuardadas || !configuracionMetricas.idSesion) {
        return metricasGuardadas;
    }

    guardandoMetricas = true;

    try {
        const respuesta = await guardarMetricas({
            id_sesio: configuracionMetricas.idSesion,
            nom_joc: configuracionMetricas.nombreJuego,
            numero_nivell: configuracionMetricas.numeroNivel,
            precisio: pasos === 0 ? 0 : Number((mediaPrecision / pasos).toFixed(2)),
            temps_partida: Math.max(0, Math.round((Date.now() - inicioPartida.getTime()) / 1000)),
            pasos,
            vidas: estado.vidas,
            intents: estado.intentos,
            data_hora_inici: formatearFechaMetricas(inicioPartida),
        });

        if (!respuesta.ok) {
            throw new Error("No se han podido guardar las métricas de la partida.");
        }

        metricasGuardadas = true;
        return true;
    } catch (error) {
        console.error(error);
        return false;
    } finally {
        guardandoMetricas = false;
    }
}

function prepararNuevaPartida() {
    pasos = 0;
    mediaPrecision = 0;
    inicioPartida = new Date();
    metricasGuardadas = false;
    estado.finalizando = false;
    estado.accionPendiente = null;
    estado.playerX = 2;
    estado.playerY = 2;
    estado.debeReiniciarEnemigos = true;
    reiniciarVidasPartida();
    createMap();
}

async function resolverAccionJugador() {
    const accion = estado.accionPendiente;

    if (!accion || estado.finalizando) {
        return;
    }

    estado.accionPendiente = null;

    const newX = accion.x;
    const newY = accion.y;
    const indiceEnemigo = enemigosNivel.findIndex((enemigo) => enemigo.x === newX && enemigo.y === newY);

    if (indiceEnemigo !== -1) {
        const enemigo = enemigosNivel[indiceEnemigo];
        estado.ataque = { x: newX - estado.playerX, y: newY - estado.playerY };
        enemigo.vida -= 1;

        if (enemigo.vida <= 0) {
            enemigosNivel.splice(indiceEnemigo, 1);
        }

        return;
    }

    const cell = matriz[newY]?.[newX];

    if (cell === undefined || cell === 1) {
        return;
    }

    if (cell === 2) {
        estado.playerX = 2;
        estado.playerY = 2;
        return;
    }

    if (cell === 3) {
        estado.finalizando = true;
        estado.playerX = newX;
        estado.playerY = newY;

        const guardado = await guardarMetricasPartida();
        const precisionMedia = pasos === 0 ? "0.00" : (mediaPrecision / pasos).toFixed(2);
        const mensaje = [
            `Pasos: ${pasos}`,
            `Intentos: ${estado.intentos}`,
            `Acierto: ${precisionMedia}%`,
            guardado ? null : "No se han podido guardar las métricas.",
        ].filter(Boolean).join(" · ");

        window.abrirHoja?.("reiniciar", mensaje);
        return;
    }

    estado.playerX = newX;
    estado.playerY = newY;
}

window.alReiniciarPartida = async () => {
    if (!estado.finalizando) {
        return;
    }

    prepararNuevaPartida();
};

alTickJugador(resolverAccionJugador);

document.addEventListener("keydown", (event) => {
    if (estado.finalizando || guardandoMetricas || event.repeat || hojaAbierta()) {
        return;
    }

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

    const precision = comprobarTiming();

    if (precision === 0) {
        return;
    }

    mediaPrecision += precision;
    pasos++;
    estado.accionPendiente = { x: newX, y: newY };
});

createMap();
