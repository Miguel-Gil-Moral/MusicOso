function obtenerLimiteSuperiorPersonaje() {
    const contenedor = document.getElementById('contenedorJuego');
    const pj = document.getElementById('personaje');
    if (!contenedor || !pj) {
        return 40;
    }
    const remPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const limite = (contenedor.clientHeight - pj.offsetHeight) / remPx;
    return Math.max(5, limite);
}

// TOCAR LOS VALORES Y/O AÑADIR MULTIPLICADOR DE VELOCIDAD PARA AJUSTAR LA CURVA DE SALTO
function actualizarPersonaje(deltaTime) {
    const limiteSuperior = obtenerLimiteSuperiorPersonaje();
    const esModoVuelo = modoActual === 'Surf' || modoActual === 'Ufo';

    switch (estadoPersonaje) {
        case 'saltando':
            if(!cambioGravedad){
                if (posicionPersonaje >= limiteCaidaLenta &&
                    posicionPersonaje < limiteSalto) {
                    posicionPersonaje += 0.07 * deltaTime * velocidad;
                } else if (posicionPersonaje >= limiteCaidaMedia &&
                    posicionPersonaje < limiteCaidaLenta) {
                    posicionPersonaje += 0.17 * deltaTime * velocidad;
                } else {
                    posicionPersonaje += 0.27 * deltaTime * velocidad;
                }
                if ((esModoVuelo || modoActual === 'Bola') && posicionPersonaje >= limiteSuperior) {
                    posicionPersonaje = limiteSuperior;
                    realizarCaida();
                } else if (posicionPersonaje >= limiteSalto) {
                    posicionPersonaje = limiteSalto;
                    realizarCaida();
                }
            } else {
                if (posicionPersonaje <= limiteCaidaLenta &&
                    posicionPersonaje > limiteSalto) {
                    posicionPersonaje -= 0.07 * deltaTime * velocidad;
                } else if (posicionPersonaje <= limiteCaidaMedia &&
                    posicionPersonaje > limiteCaidaLenta) {
                    posicionPersonaje -= 0.17 * deltaTime * velocidad;
                } else {
                    posicionPersonaje -= 0.27 * deltaTime * velocidad;
                }
                if (esModoVuelo && posicionPersonaje <= 5) {
                    posicionPersonaje = 5;
                    realizarCaida();
                } else if (posicionPersonaje <= limiteSalto) {
                    posicionPersonaje = limiteSalto;
                    realizarCaida();
                }
            }
            break;
        case 'cayendo':
            if (!cambioGravedad) {
                if (posicionPersonaje >= limiteCaidaLenta &&
                    posicionPersonaje < limiteSalto) {
                    posicionPersonaje -= 0.07 * deltaTime * velocidad;
                } else if (posicionPersonaje >= limiteCaidaMedia &&
                    posicionPersonaje < limiteCaidaLenta) {
                    posicionPersonaje -= 0.17 * deltaTime * velocidad;
                } else {
                    posicionPersonaje -= 0.27 * deltaTime * velocidad;
                }
            } else {
                limiteCaidaLenta = posicionPersonaje + 1;
                limiteCaidaMedia = posicionPersonaje + 2;
                if (posicionPersonaje >= limiteCaidaLenta) {
                    posicionPersonaje += 0.07 * deltaTime * velocidad;

                } else if (posicionPersonaje >= limiteCaidaMedia) {
                    posicionPersonaje += 0.17 * deltaTime * velocidad;

                } else {
                    posicionPersonaje += 0.27 * deltaTime * velocidad;
                }
            }
            if (posicionPersonaje <= sueloPersonaje && !cambioGravedad) {
                posicionPersonaje = sueloPersonaje;
                estadoPersonaje = 'quieto';
                enAire = false;
                prohibidoSaltar = false;
            } else if (cambioGravedad && posicionPersonaje >= limiteSuperior) {
                posicionPersonaje = limiteSuperior;
                if (esModoVuelo || modoActual === 'Bola') {
                    sueloPersonaje = 5;
                    estadoPersonaje = 'quieto';
                    enAire = false;
                    prohibidoSaltar = false;
                } else {
                    personajeCaido();
                }
            }
            break;
        case 'surf_subida':
            if (!cambioGravedad) {
                posicionPersonaje += sumaSurf * deltaTime * velocidad;
                if (posicionPersonaje >= limiteSuperior) {
                    posicionPersonaje = limiteSuperior;
                } else {
                    sumaSurf += 0.01;
                }
            } else {
                posicionPersonaje -= sumaSurf * deltaTime * velocidad;
                if (posicionPersonaje <= 5) {
                    posicionPersonaje = 5;
                } else {
                    sumaSurf += 0.01;
                }
            }
            break;
        case 'surf_bajada':
            if (!cambioGravedad) {
                posicionPersonaje -= sumaSurf * deltaTime * velocidad;
                sumaSurf += 0.01;
                if (posicionPersonaje <= sueloPersonaje) {
                    posicionPersonaje = sueloPersonaje;
                    estadoPersonaje = 'quieto';
                    enAire = false;
                    prohibidoSaltar = false;
                }
            } else {
                posicionPersonaje += sumaSurf * deltaTime * velocidad;
                sumaSurf += 0.01;
                if (posicionPersonaje >= limiteSuperior) {
                    posicionPersonaje = limiteSuperior;
                    estadoPersonaje = 'quieto';
                    enAire = false;
                    prohibidoSaltar = false;
                }
            }
            break;
    }
    if (esModoVuelo || modoActual === 'Bola') {
        if (posicionPersonaje > limiteSuperior) {
            posicionPersonaje = limiteSuperior;
        } else if (posicionPersonaje < 5) {
            posicionPersonaje = 5;
        }
    }
    personaje.style.bottom = posicionPersonaje + 'rem';
    if (espacioMantenido &&
        modoActual === 'Cubo' &&
        estadoPersonaje === 'quieto') {
        realizarSalto();
    }
}

function realizarSalto() {
    enAire = true;
    sueloPersonaje = 5;

    if(!prohibidoSaltar || dobleSalto) {
        if (!cambioGravedad) {
            limiteSalto = posicionPersonaje + 10;
            limiteCaidaLenta = limiteSalto - 1;
            limiteCaidaMedia = limiteSalto - 2;
            sueloPersonaje = 5;
        } else {
            limiteSalto = posicionPersonaje - 10;
            limiteCaidaLenta = limiteSalto + 1;
            limiteCaidaMedia = limiteSalto + 2;
        }
        
        prohibidoSaltar = true;
        
        // NUEVO --> cambiar estado del personaje
        // Ahora la función "Actualizar personaje" es la que mueve arriba y abajo el pj
        estadoPersonaje = "saltando";
    }

}

// NUEVO --> cambiar estado del personaje
// Ahora la función "Actualizar personaje" es la que mueve arriba y abajo el pj
function realizarCaida() {
    estadoPersonaje = 'cayendo';
}

function personajeCaido() {
    if (muriendo) return;
    clearInterval(tiempoSuma);
    if (!modoPractica && audio) {
        audio.pause();
    }

    muriendo = true;
    tiempoMuerte = performance.now();
    if (typeof actualizarTiempoRecord === 'function') {
        actualizarTiempoRecord();
    } else if (tiempoRecord < (minutosActual * 60 + segundosActual) || tiempoRecord === null) {
        tiempoRecord = minutosActual * 60 + segundosActual;
    }

    estadoPersonaje = 'quieto';
    enAire = false;
}

function espejoGravedad(personaje) {
    if(cambioGravedad) {
        cambioGravedad = false;
        sueloPersonaje = 5;
        if (modoActual != 'Cubo') {
            personaje.style.transform = 'scaleX(-1) scaleY(1)';
        } else {
            personaje.style.transform = 'scaleX(1) scaleY(1)';
        }
    } else {
        cambioGravedad = true;
        if (modoActual != 'Cubo') {
            personaje.style.transform = 'scaleX(-1) scaleY(-1)';
        } else {
            personaje.style.transform = 'scaleX(1) scaleY(-1)';
        }
    }
}

function cambiarImagenPersonaje(personaje) {
    switch(modoActual) {
        case 'Cubo':
            personaje.src = '../../GeOsometryDash/imagenes/Oso.png';
            break;
        case 'Surf':
            personaje.src = '../../GeOsometryDash/imagenes/Oso_surf.png';
            break;
        case 'Bola':
            personaje.src = '../../GeOsometryDash/imagenes/Oso_bola.png';
            break;
        case 'Ufo':
            personaje.src = '../../GeOsometryDash/imagenes/Oso_ufo.png';
            break;
    }
    if (modoActual == 'Cubo') {
        if (cambioGravedad) {
            personaje.style.transform = 'scaleX(1) scaleY(-1)';
        } else {
            personaje.style.transform = 'scaleX(1) scaleY(1)';
        }
    } else {
        if (cambioGravedad) {
            personaje.style.transform = 'scaleX(-1) scaleY(-1)';
        } else {
            personaje.style.transform = 'scaleX(-1) scaleY(1)';
        }
    }
}