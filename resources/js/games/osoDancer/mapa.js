import { estado } from "./estado.js";
import { crearEnemigo } from "./enemigos.js";
import corazonImg from '../../../assets/osoDancer/corazonEntero.png';

const mapa1 = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 2, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

const mapa2 = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 3, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

const mapa3 = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 3, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

// Posiciones iniciales: x = columna, y = fila (se empieza a contar desde 0).
const enemigosMapa1 = [
    { tipo: "blanca", x: 5, y: 3 },
    { tipo: "negra", x: 8, y: 7 },
];

const enemigosMapa2 = [
    { tipo: "corchea", x: 8, y: 4 },
    { tipo: "negra", x: 13, y: 7 },
    { tipo: "blanca", x: 18, y: 5 },
];

const enemigosMapa3 = [
    { tipo: "negra", x: 8, y: 6 },
    { tipo: "corchea", x: 13, y: 4 },
    { tipo: "blanca", x: 14, y: 8 },
    { tipo: "negra", x: 19, y: 3 },
];

const enemigosPorNivel = {
    1: enemigosMapa1,
    2: enemigosMapa2,
    3: enemigosMapa3,
};

const mapasPorNivel = {
    1: mapa1,
    2: mapa2,
    3: mapa3,
};

const nivel = window.osoDancerMetricas.numeroNivel;

export const matriz = mapasPorNivel[nivel];
export const enemigosNivel = [];

const columnas = matriz[0].length;
const filas = matriz.length;

export function reiniciarEnemigos() {
    for (const enemigo of enemigosNivel) {
        enemigo.elementos.contenedor.remove();
    }
    enemigosNivel.splice(0);

    for (const posicion of enemigosPorNivel[nivel]) {
        const enemigo = crearEnemigo(posicion.tipo, posicion.x, posicion.y);
        enemigosNivel.push(enemigo);
    }
}

reiniciarEnemigos();

const map = document.getElementById("map");
const mensaje = document.getElementById("mensaje");
let jugador;

export function createMap() {
    if (estado.debeReiniciarEnemigos) {
        reiniciarEnemigos();
        estado.debeReiniciarEnemigos = false;
    }

    if (!jugador) {
        dibujarTerreno();
        jugador = crearElementos();
        jugador.imagen.classList.add('player');
        jugador.imagen.appendChild(mensaje);
    }

    posicionarElementos(jugador, estado.playerX, estado.playerY);
    animarAtaque(jugador, estado);

    for (const enemigo of enemigosNivel) {
        if (!enemigo.elementos) {
            enemigo.elementos = crearElementosEnemigo(enemigo);
        }

        posicionarElementos(enemigo.elementos, enemigo.x, enemigo.y);
        animarAtaque(enemigo.elementos, enemigo);
        actualizarCorazones(enemigo);
    }
}

function crearElementosEnemigo(enemigo) {
    const elementos = crearElementos();
    const imagen = document.createElement('img');
    imagen.src = enemigo.asset;
    imagen.alt = enemigo.nombre;
    imagen.classList.add('enemy');
    elementos.imagen.appendChild(imagen);

    elementos.corazones = document.createElement('span');
    elementos.corazones.classList.add('enemy-health');
    elementos.contenedor.appendChild(elementos.corazones);

    return elementos;
}

function actualizarCorazones(enemigo) {
    const elementos = enemigo.elementos;
    if (elementos.vida === enemigo.vida) return;

    elementos.corazones.replaceChildren();
    for (let vida = 0; vida < enemigo.vida; vida++) {
        const corazon = document.createElement('img');
        corazon.src = corazonImg;
        corazon.alt = '';
        elementos.corazones.appendChild(corazon);
    }
    elementos.corazones.setAttribute('aria-label', `${enemigo.vida} puntos de vida`);
    elementos.vida = enemigo.vida;
}

function crearElementos() {
    const contenedor = document.createElement('div');
    contenedor.classList.add('map-actor');
    contenedor.style.width = `${100 / columnas}%`;
    contenedor.style.height = `${100 / filas}%`;
    const imagen = document.createElement('div');
    imagen.classList.add('actor-sprite');
    contenedor.appendChild(imagen);
    map.appendChild(contenedor);
    return { contenedor, imagen };
}

function posicionarElementos(elementos, x, y) {
    if (elementos.x === x && elementos.y === y) return;

    // Solo se animan los desplazamientos de una casilla.
    const esPaso = Math.abs(elementos.x - x) + Math.abs(elementos.y - y) === 1;
    const posicionAnterior = getComputedStyle(elementos.contenedor);
    const desde = { left: posicionAnterior.left, top: posicionAnterior.top };
    elementos.movimiento?.cancel();
    elementos.contenedor.style.left = `${x * 100 / columnas}%`;
    elementos.contenedor.style.top = `${y * 100 / filas}%`;

    if (esPaso) {
        const posicionNueva = getComputedStyle(elementos.contenedor);
        const hasta = { left: posicionNueva.left, top: posicionNueva.top };
        elementos.movimiento = elementos.contenedor.animate([desde, hasta], {
            duration: 240,
            easing: 'ease-out',
        });
    }
    elementos.x = x;
    elementos.y = y;
}

function animarAtaque(elementos, personaje) {
    if (!personaje.ataque) return;

    const { x, y } = personaje.ataque;
    elementos.animacion?.cancel();
    elementos.animacion = elementos.imagen.animate([
        { transform: 'translate(0, 0)' },
        { transform: `translate(${x * 30}%, ${y * 30}%)` },
        { transform: 'translate(0, 0)' },
    ], { duration: 180, easing: 'ease-out' });
    delete personaje.ataque;
}

function dibujarTerreno() {
    for (let y = 0; y < filas; y++) {
        for (let x = 0; x < columnas; x++) {
            const tipo = matriz[y][x];
            const esClara = (x + y) % 2 === 0;
            const casilla = document.createElement("div");
            casilla.classList.add("cell");

            if (tipo === 1) {
                casilla.classList.add("wall");
                if (!esClara) {
                    casilla.classList.add("wall-dark");
                }
            } else if (tipo === 2) {
                casilla.classList.add("tower");
            } else if (tipo === 3) {
                casilla.classList.add("exit");
            } else {
                casilla.classList.add("floor");
                casilla.classList.add(esClara ? "floor-light" : "floor-dark");
            }

            map.appendChild(casilla);
        }
    }
}
