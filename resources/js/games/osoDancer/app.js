import { estado } from "./estado.js";
import "./barraTiempos.js";
import { createMap, matriz, enemigosNivel } from "./mapa.js";
import { alTickJugador, comprobarTiming } from "./timer.js";
import { guardarMetricas } from "../../metricas.js";

let pasos = 0;
let sumaPrecision = 0;
const inicioPartida = new Date();

const configuracionMetricas = window.osoDancerMetricas;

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
    if (!configuracionMetricas.idSesion) {
        return false;
    }

    try {
        const respuesta = await guardarMetricas({
            id_sesio: configuracionMetricas.idSesion,
            nom_joc: configuracionMetricas.nombreJuego,
            numero_nivell: configuracionMetricas.numeroNivel,
            precisio: pasos === 0 ? 0 : Number((sumaPrecision / pasos).toFixed(2)),
            pasos,
            vidas: estado.vidas,
            intents: estado.intentos,
            data_hora_inici: formatearFechaMetricas(inicioPartida),
        });

        if (!respuesta.ok) {
            throw new Error("No se han podido guardar las métricas de la partida.");
        }

        return true;
    } catch (error) {
        console.error(error);
        return false;
    }
}

async function resolverAccionJugador() {
    const accion = estado.accionPendiente;

    if (!accion) {
        return;
    }

    estado.accionPendiente = null;

    const destinoX = accion.x;
    const destinoY = accion.y;
    const indiceEnemigo = enemigosNivel.findIndex((enemigo) => enemigo.x === destinoX && enemigo.y === destinoY);

    if (indiceEnemigo !== -1) {
        const enemigo = enemigosNivel[indiceEnemigo];
        estado.ataque = { x: destinoX - estado.playerX, y: destinoY - estado.playerY };
        enemigo.vida -= 1;

        if (enemigo.vida <= 0) {
            enemigo.elementos.contenedor.remove();
            enemigosNivel.splice(indiceEnemigo, 1);
        }

        return;
    }

    const casilla = matriz[destinoY][destinoX];

    if (casilla === 1) {
        return;
    }

    if (casilla === 2) {
        estado.playerX = 2;
        estado.playerY = 2;
        return;
    }

    if (casilla === 3) {
        estado.finalizando = true;
        estado.playerX = destinoX;
        estado.playerY = destinoY;

        await finalizarPartida();
        return;
    }

    estado.playerX = destinoX;
    estado.playerY = destinoY;
}

async function finalizarPartida() {
    const guardado = await guardarMetricasPartida();
    const precisionMedia = pasos === 0 ? "0.00" : (sumaPrecision / pasos).toFixed(2);
    let mensaje = [
        `Pasos: ${pasos}`,
        `Intentos: ${estado.intentos}`,
        `Acierto: ${precisionMedia}%`,
    ].join(" · ");

    if (!guardado) {
        mensaje += " · No se han podido guardar las métricas.";
    }

    window.abrirHoja("reiniciar", mensaje);
}

alTickJugador(resolverAccionJugador);

document.addEventListener("keydown", (event) => {
    if (estado.finalizando || event.repeat || hojaAbierta()) {
        return;
    }

    let destinoX = estado.playerX;
    let destinoY = estado.playerY;

    switch (event.key) {
        case "ArrowUp":
            destinoY--;
            break;
        case "ArrowDown":
            destinoY++;
            break;
        case "ArrowLeft":
            destinoX--;
            break;
        case "ArrowRight":
            destinoX++;
            break;
        default:
            return;
    }

    event.preventDefault();

    const precision = comprobarTiming();

    if (precision === 0) {
        return;
    }

    sumaPrecision += precision;
    pasos++;
    estado.accionPendiente = { x: destinoX, y: destinoY };
});

createMap();
