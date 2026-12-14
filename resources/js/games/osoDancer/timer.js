import { perderVida } from "./vidas.js";
import { decidir } from "./enemigos.js";
import { createMap, enemigosNivel, matriz } from "./mapa.js";
import { estado } from "./estado.js";
import "../../../assets/osoDancer/barra.svg";

let duracionTick = 500;
let duracionJugador = duracionTick * 2;
let margen = 100;

let tick = 0;
let inicio = performance.now();
let onTickJugador = null;

const mensaje = document.getElementById("mensaje");
const barraIzquierda = document.querySelector(".izquierda");
const barraDerecha = document.querySelector(".derecha");

document.documentElement.style.setProperty("--duracion", `${duracionJugador}ms`);

export function alTickJugador(callback) {
    onTickJugador = callback;
}

function hojaAbierta() {
    return Boolean(document.querySelector("dialog.hoja-dialog[open], dialog.leave-level-dialog[open]"));
}

function gameTick() {
    if (estado.finalizando || hojaAbierta()) {
        return;
    }

    tick++;

    // 1. Jugador
    if (onTickJugador) {
        onTickJugador();
    }

    if (estado.finalizando) {
        createMap();
        return;
    }

    // 2. Enemigos
    for (const enemigo of enemigosNivel) {
        if (tick % enemigo.velocidad === 0) {
            decidir(enemigo, matriz, enemigosNivel);
        }
    }

    createMap();

    if (tick % 2 === 0) {
        reiniciarBarra();
    }
}

let intervalo = setInterval(gameTick, duracionTick);

export function configurarTiempos(tiempoTick, tiempoRespuesta) {
    if (!Number.isFinite(tiempoTick) || !Number.isFinite(tiempoRespuesta)) {
        return;
    }

    duracionTick = Math.max(500, Math.min(2000, tiempoTick));
    duracionJugador = duracionTick * 2;
    margen = Math.max(100, Math.min(500, tiempoRespuesta));
    clearInterval(intervalo);
    tick = 0;
    inicio = performance.now();
    estado.accionPendiente = null;
    document.documentElement.style.setProperty("--duracion", `${duracionJugador}ms`);
    reiniciarBarra();
    intervalo = setInterval(gameTick, duracionTick);
}

function reiniciarBarra() {
    barraIzquierda.style.animation = "none";
    barraDerecha.style.animation = "none";

    void barraIzquierda.offsetWidth;

    barraIzquierda.style.animation = "";
    barraDerecha.style.animation = "";
}

reiniciarBarra();

export function comprobarTiming() {
    const tiempo = performance.now() - inicio;
    const turno = Math.max(1, Math.round(tiempo / duracionJugador));

    const precision = Math.max(0, 100 - (Math.abs(tiempo - turno * duracionJugador) / margen) * 100);

    if (precision >= 95) {
        mensaje.style.color = "#60a5fa";
        mensaje.textContent = "PERFECTO";
    } else if (precision >= 80) {
        mensaje.style.color = "#4ade80";
        mensaje.textContent = "BIEN";
    } else if (precision >= 50) {
        mensaje.style.color = "#facc15";
        mensaje.textContent = "OK";
    } else if (precision > 0) {
        mensaje.style.color = "#fb923c";
        mensaje.textContent = "AJUSTADO";
    } else {
        mensaje.style.color = "#f87171";
        mensaje.textContent = "FALLO";
        perderVida();
    }

    console.log(
        mensaje.textContent +
        " | Precisión: " +
        precision.toFixed(2) + "%"
    );

    return precision;
}
