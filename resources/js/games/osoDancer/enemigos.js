import corchea from '../../../assets/corchea.png';
import negra from '../../../assets/negra.png';
import blanca from '../../../assets/blanca.png';
import redonda from '../../../assets/redonda.png';
import { estado } from './estado.js';
import { perderVida } from './vidas.js';

export const enemigos = [
    { nombre: "corchea", velocidad: 1, vida: 1, daño: 1, asset: corchea },
    { nombre: "negra", velocidad: 2, vida: 2, daño: 1, asset: negra },
    { nombre: "blanca", velocidad: 4, vida: 4, daño: 1, asset: blanca },
    { nombre: "redonda", velocidad: 8, vida: 8, daño: 1, asset: redonda },
];

export function crearEnemigo(tipo, x, y) {
    const plantilla = enemigos.find((enemigo) => enemigo.nombre === tipo);
    let enemigo = null;

    if (plantilla) {
        enemigo = {
            ...plantilla,
            x,
            y,
            spawnX: x,
            spawnY: y,
        };
    }

    return enemigo;
}

export function decidir(enemigo, mapa, enemigosNivel) {
    const dx = estado.playerX - enemigo.x;
    const dy = estado.playerY - enemigo.y;

    if (Math.abs(dx) + Math.abs(dy) === 1) {
        atacar(enemigo, dx, dy);
        return;
    }

    const vecinas = [
        { x: enemigo.x + 1, y: enemigo.y },
        { x: enemigo.x - 1, y: enemigo.y },
        { x: enemigo.x, y: enemigo.y + 1 },
        { x: enemigo.x, y: enemigo.y - 1 },
    ].filter((casilla) => puedeMover(enemigo, casilla.x, casilla.y, mapa, enemigosNivel));

    if (vecinas.length === 0) {
        return;
    }

    const casilla = vecinas[Math.floor(Math.random() * vecinas.length)];
    mover(enemigo, casilla.x, casilla.y);
}

function puedeMover(enemigo, x, y, mapa, enemigosNivel) {
    const fila = mapa[y];

    if (fila === undefined || fila[x] === undefined || fila[x] === 1) {
        return false;
    }

    const ocupada = enemigosNivel.some((otro) =>
        otro !== enemigo && otro.x === x && otro.y === y
    );

    return !ocupada;
}

function mover(enemigo, x, y) {
    enemigo.x = x;
    enemigo.y = y;
}

function atacar(enemigo, dx, dy) {
    enemigo.ataque = { x: dx, y: dy };
    perderVida(enemigo.daño);
}
