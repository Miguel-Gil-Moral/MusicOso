let encimaBloque = false;
let estaBaya = false;
let hayColisionTop = false;
let hayColisionBottom = false;
let hayColisionBaya = false;
function colision(personaje, elemento) {
    const el1 = personaje.getBoundingClientRect();
    const el2 = elemento.getBoundingClientRect();

    return !(
        el1.right - 16 < el2.left ||
        el1.left + 16 > el2.right ||
        el1.bottom - 16 < el2.top ||
        el1.top + 16 > el2.bottom
    );
}

function colisionZarza(personaje, zarza) {
    const el1 = personaje.getBoundingClientRect();
    const el2 = zarza.getBoundingClientRect();

    return !(
        el1.right - 16 < el2.left + 16||
        el1.left + 16 > el2.right - 16 ||
        el1.bottom - 16 < el2.top + 20 ||
        el1.top + 16 > el2.bottom - 20
    );
}

function colisionBloque(personaje, bloque) {
    const el1 = personaje.getBoundingClientRect();
    const el2 = bloque.getBoundingClientRect();

    return !(
        el1.right - 16 < el2.left + 3.5 ||
        el1.left + 16 > el2.right - 3.5 ||
        el1.bottom - 16 < el2.top + (16 * 2) ||
        el1.top + 16 > el2.bottom - (16 * 2)
    )
}

// REVISAR USO
function colisionTopBloque(personaje, bloqueTop) {
    const el1 = personaje.getBoundingClientRect();
    const el2 = bloqueTop.getBoundingClientRect();

    return !(
        el1.right - 16 > el2.left ||
        el1.left + 16 < el2.right ||
        el1.bottom - 16 >= el2.top ||
        el1.bottom + 16 <= el2.top + 10
    )
}

function colisionBaya(personaje, baya) {
    const el1 = personaje.getBoundingClientRect();
    const el2 = baya.getBoundingClientRect();

    return !(
        el1.right - 16 >= el2.left + (16 * 8) ||
        el1.left + 16 <= el2.right - (16 * 8) ||
        el1.bottom - 16 >= el2.top + (16 * 8) ||
        el1.top + 16 <= el2.bottom - (16 * 8)
    )
}

function comprobarColisiones(personaje) {
    encimaBloque = false;
    estaBaya = false;

    elementosPillados.zarzas.forEach(zarza => {
        if (colisionZarza(personaje, zarza)) {
            personajeCaido();
        }
    });
    elementosPillados.bloques.forEach(bloque => {
        if(colisionBloque(personaje, bloque)) {
            personajeCaido();
        }
    });
    elementosPillados.topBloques.forEach(topBloque => {
        hayColisionTop = colision(personaje, topBloque);
        if (hayColisionTop && !cambioGravedad && estadoPersonaje != 'saltando' && estadoPersonaje != 'surf_subida'){
            sueloPersonaje = parseFloat(topBloque.style.bottom);
            estadoPersonaje = 'quieto';
            encimaBloque = true;
            prohibidoSaltar = false;
        } else if (hayColisionTop && cambioGravedad) {
            if (modoActual == 'Cubo') {
                personajeCaido();
            } else {
                if (estadoPersonaje != 'surf_bajada') {
                    posicionPersonaje = parseFloat(topBloque.style.bottom) + 3;
                }
                if (modoActual == 'Surf') {
                    sumaSurf = 0.01;
                } else if (modoActual == 'Ufo') {
                    realizarCaida();
                }
            }
        } else if (!hayColisionTop && !cambioGravedad &&
        sueloPersonaje != 5 && !encimaBloque) {
            sueloPersonaje = 5;
            limiteCaidaLenta = parseFloat(personaje.style.bottom) - 1;
            limiteCaidaMedia = limiteCaidaLenta - 1;
            prohibidoSaltar = true;
            if (modoActual != 'Surf') {
                realizarCaida();
            } else {
                sumaSurf = 0.01;
                estadoPersonaje = 'surf_bajada';
            }
        }
    });
    elementosPillados.bottomBloques.forEach(bottomBloque => {
        hayColisionBottom = colision(personaje, bottomBloque);
        if (hayColisionBottom && cambioGravedad && estadoPersonaje != 'saltando' && estadoPersonaje != 'surf_subida'){
            sueloPersonaje = parseFloat(bottomBloque.style.bottom);
            estadoPersonaje = 'quieto';
            encimaBloque = true;
            prohibidoSaltar = false;
        } else if (hayColisionBottom && !cambioGravedad) {
            if (modoActual == 'Cubo') {
                personajeCaido();
            } else {
                if (estadoPersonaje != 'surf_bajada') {
                    posicionPersonaje = parseFloat(bottomBloque.style.bottom) - 3;
                }
                if (modoActual == 'Surf') {
                    sumaSurf = 0.01;
                } else if (modoActual == 'Ufo') {
                    realizarCaida();
                }
            }
        } else if (!hayColisionBottom && cambioGravedad &&
        sueloPersonaje != 5 && !encimaBloque && estadoPersonaje != 'saltando') {
            sueloPersonaje = 5;
            limiteCaidaLenta = parseFloat(personaje.style.bottom) + 1;
            limiteCaidaMedia = limiteCaidaLenta + 1;
            prohibidoSaltar = true;
            if (modoActual != 'Surf') {
                realizarCaida();
            } else {
                sumaSurf = 0.01;
                estadoPersonaje = 'surf_bajada';
            }
        }
    });
    elementosPillados.letreros.forEach(letrero => {
        if (colision(personaje, letrero)){
            switch(letrero.dataset.modo) {
                case 'cubo':
                    modoActual = 'Cubo';
                    break;
                case 'surf':
                    modoActual = 'Surf';
                    break;
                case 'bola':
                    modoActual = 'Bola';
                    break;
                case 'ufo':
                    modoActual = 'Ufo';
                    break;
            }
            cambiarImagenPersonaje(personaje);
        }
    });
    elementosPillados.espejos.forEach(espejo => {
        if(colision(personaje, espejo) && !espejo.classList.contains('deshabilitar')){
            espejoGravedad(personaje);
            espejo.classList.add('deshabilitar');
            if (modoActual != 'Surf') {
                realizarCaida();
            } else {
                sumaSurf = 0.01;
                estadoPersonaje = 'surf_bajada';
            }
        }
    });
    elementosPillados.bayas.forEach(baya => {
        hayColisionBaya = colisionBaya(personaje, baya);
        if(hayColisionBaya){
            dobleSalto = true;
            estaBaya = true;
        } else if (!hayColisionBaya && !estaBaya) {
            dobleSalto = false;
        }
    });
    elementosPillados.trampolines.forEach(trampolin => {
        if (colision(personaje, trampolin)) {
            prohibidoSaltar = false;
            realizarSalto();
        }
    });
    elementosPillados.estrellas.forEach(estrella => {
        if (colision(personaje, estrella)) {
            estrellasRecogidas++;
            contenedorJuego.removeChild(estrella);
        }
    });
    if(colision(personaje, elementosPillados.bandera)) {
        cancelAnimationFrame(animationFrameId);
        setTimeout(function() {
            pantallaPausa.style.display = 'flex';
            botonReanudar.hidden = true;
            botonReiniciar.hidden = true;
            botonVolverJugar.hidden = false;
        }, 1500)
    }

    if(parseFloat(personaje.style.bottom) >= 45) {
        personajeCaido();
    } else if (parseFloat(personaje.style.bottom) >= 41 && modoActual != 'Cubo') {
        personaje.style.bottom = '41rem';
        posicionPersonaje = 41;
        if (modoActual == 'Surf') {
            sumaSurf = 0.01;
        } else if (modoActual == 'Bola') {
            estadoPersonaje = 'quieto';
        } else {
            realizarCaida();
        }
    }
}
