    let estructuraNivel = [], audio;
    let elementosPillados = {};

    /** NUEVO **/

    let enAire = false;
    let pause = false;
    let cambioGravedad = false;
    let prohibidoSaltar = false;
    let dobleSalto = false;

    let pantallaActual = 'Menu';
    let modoActual = 'Cubo';
    let segundosActual = 0;
    let minutosActual = 0;
    let espacioMantenido = false;
    let tiempoRecord = 0;
    let tiempoFormatoTexto = 'Tiempo Récord: 0m 0s';
    let estrellasRecogidas = 0;
    let numeroNivel = 1;
    let nombreNivelActual = '';

    const VELOCIDAD_BASE = 3.5;
    let velocidad = VELOCIDAD_BASE;

    // Main animation loop
    let animationFrameId = null;
    let ultimoFrame = 0;
    let tiempoSuma;
    let intentoActual = 1;

    // Character movement
    let estadoPersonaje = 'quieto';

    // Death timer
    let tiempoMuerte = null;
    let muriendo = false;

    // Victory state
    let ganando = false;
    let tiempoVictoria = null;
    let velocidadModificadaEnPartida = false;

    // Practice mode
    let modoPractica = false;
    let checkpoints = [];
    let scrollAcumulado = 0;
    const entradasSaltoActivas = new Set();

    /** FIN NUEVO */

    const pantallaPausa = document.getElementById('pantallaPausa');
    const botonMenu = document.getElementById('botonMenu');
    const botonReanudar = document.getElementById('botonReanudar');
    const botonReiniciar = document.getElementById('botonReiniciar');
    const botonVolverJugar = document.getElementById('botonVolverJugar');

    let posicionFondo = 0, posicionSuelo = 0, sueloPersonaje = 5, posicionPersonaje = 5, posicionIntentos, sumaSurf;
    limiteSalto = posicionPersonaje + 10, limiteCaidaLenta = limiteSalto - 1, limiteCaidaMedia = limiteSalto - 2;

function formatearTiempoRecord(segundos) {
    const mins = Math.floor(segundos / 60);
    const segs = segundos % 60;
    return `Tiempo Récord: ${mins}m ${segs}s`;
}

function cargarTiempoRecord(nivel) {
    try {
        const guardado = localStorage.getItem(`tiempoRecord_nivel_${nivel}`);
        tiempoRecord = guardado !== null ? (parseInt(guardado, 10) || 0) : 0;
    } catch (e) {
        tiempoRecord = 0;
    }
    tiempoFormatoTexto = formatearTiempoRecord(tiempoRecord);
    const elTiempoRecord = document.getElementById('tiempoRecord');
    if (elTiempoRecord) {
        elTiempoRecord.textContent = tiempoFormatoTexto;
    }
}

function actualizarTiempoRecord() {
    if (!modoPractica) {
        const tiempoActualSegundos = minutosActual * 60 + segundosActual;
        if (tiempoActualSegundos > tiempoRecord || tiempoRecord === null) {
            tiempoRecord = tiempoActualSegundos;
            try {
                localStorage.setItem(`tiempoRecord_nivel_${numeroNivel}`, String(tiempoRecord));
            } catch (e) {
                // Ignorar si localStorage no está disponible
            }
        }
    }
    tiempoFormatoTexto = formatearTiempoRecord(tiempoRecord || 0);
    const elTiempoRecord = document.getElementById('tiempoRecord');
    if (elTiempoRecord) {
        elTiempoRecord.textContent = tiempoFormatoTexto;
    }
}

document.addEventListener('DOMContentLoaded', function() {
   
    const contenedorJuego = document.getElementById('contenedorJuego');
    const boton = document.getElementById('botonJuego');
    const divNiveles = document.getElementById('niveles');
    const niveles = document.querySelectorAll('#niveles a');
    const barraVelocidad = document.getElementById('barraVelocidad');
    const valorVelocidad = document.getElementById('valorVelocidad');
    const botonPractica = document.getElementById('botonPractica');
    const botonPracticaPausa = document.getElementById('botonPracticaPausa');
    const ayudaPractica = document.getElementById('ayudaPractica');
    const pantallaVictoria = document.getElementById('pantallaVictoria');
    const encabezadoVictoria = document.getElementById('encabezadoVictoria');
    const estadoVictoria = document.getElementById('estadoVictoria');
    const detallesVictoria = document.getElementById('detallesVictoria');
    const botonVictoriaMenu = document.getElementById('botonVictoriaMenu');
    const botonVictoriaRejugar = document.getElementById('botonVictoriaRejugar');
    
    const tiempo = document.createElement('p');
    const intentos = document.createElement('h2');
    const suelo = document.createElement('div');
    const personaje = document.createElement('img');
    const estadoPractica = document.createElement('div');

    suelo.id = 'sueloJuego';
    personaje.src = '../../GeOsometryDash/imagenes/Oso.png';
    personaje.id = 'personaje';
    tiempo.id = 'tiempoJuego';
    intentos.id = 'intentos';
    estadoPractica.id = 'estadoPractica';
    estadoPractica.hidden = true;

    function actualizarUIPractica() {
        if (botonPractica) {
            botonPractica.textContent = modoPractica ? 'Modo Práctica: ON' : 'Practicar nivel';
            botonPractica.classList.toggle('activo', modoPractica);
        }
        if (botonPracticaPausa) {
            botonPracticaPausa.textContent = modoPractica ? 'Salir de Práctica' : 'Modo Práctica';
            botonPracticaPausa.classList.toggle('activo', modoPractica);
        }
        if (ayudaPractica) {
            ayudaPractica.hidden = !modoPractica;
        }
        estadoPractica.textContent = `Práctica · Puntos: ${checkpoints.length} (Z: poner · X: quitar)`;
        estadoPractica.hidden = !(modoPractica && pantallaActual === 'Juego');
    }

    function limpiarCheckpoints() {
        checkpoints.forEach(cp => cp.elemento.remove());
        checkpoints = [];
        actualizarUIPractica();
    }

    function alternarModoPractica(desdePausa = false) {
        if (ganando) return;
        modoPractica = !modoPractica;
        if (audio) {
            audio.loop = modoPractica;
        }

        if (!modoPractica) {
            limpiarCheckpoints();
        }

        if (pantallaActual === 'Juego') {
            if (!modoPractica) {
                pantallaPausa.style.display = 'none';
                pause = false;
                reiniciarJuego(false);
            } else if (desdePausa) {
                pantallaPausa.style.display = 'none';
                pause = false;
                if (audio) audio.play().catch(() => {});
                arrancarJuego();
                if (enAire) {
                    realizarCaida();
                }
            }
        }

        actualizarUIPractica();
        if (botonPractica) botonPractica.blur();
        if (botonPracticaPausa) botonPracticaPausa.blur();
    }

    if (botonPractica) {
        botonPractica.addEventListener('click', () => alternarModoPractica(false));
    }
    if (botonPracticaPausa) {
        botonPracticaPausa.addEventListener('click', () => alternarModoPractica(true));
    }

    establecerMenu();

    if (barraVelocidad && valorVelocidad) {
        const actualizarVelocidadDesdeBarra = () => {
            const multiplicador = parseFloat(barraVelocidad.value) || 1;
            velocidad = VELOCIDAD_BASE * multiplicador;
            valorVelocidad.textContent = multiplicador.toFixed(1) + 'x';
            if (pantallaActual === 'Juego' && Math.abs(multiplicador - 1) > 0.001) {
                velocidadModificadaEnPartida = true;
            }
        };

        actualizarVelocidadDesdeBarra();

        barraVelocidad.addEventListener('input', actualizarVelocidadDesdeBarra);
        barraVelocidad.addEventListener('change', () => {
            actualizarVelocidadDesdeBarra();
            barraVelocidad.blur();
        });
        barraVelocidad.addEventListener('mouseup', () => barraVelocidad.blur());
    }    
    
    function establecerMenu() {
        entradasSaltoActivas.clear();
        ganando = false;
        tiempoVictoria = null;
        if (audio) {
            audio.pause();
            audio.loop = false;
        }
        divNiveles.style.display = 'none';
        pantallaActual = 'Menu';
        pararIntervalos();
        contenedorJuego.style.backgroundImage = 'url(../../GeOsometryDash/imagenes/Fondo_menu.jpg)';
        pantallaPausa.style.display = 'none';
        if (pantallaVictoria) pantallaVictoria.style.display = 'none';
        contenedorJuego.style.backgroundSize = 'cover';
        boton.removeAttribute('hidden');
        actualizarUIPractica();
    }

    function establecerNiveles() {
        entradasSaltoActivas.clear();
        ganando = false;
        tiempoVictoria = null;
        if (audio) {
            audio.pause();
            audio.loop = false;
        }
        contenedorJuego.style.backgroundImage = 'url(../../GeOsometryDash/imagenes/Fondo_menu.jpg)';
        contenedorJuego.style.backgroundSize = 'cover';
        divNiveles.style.display = 'flex';
        divNiveles.style.justifyContent = 'space-around';
        pantallaActual = 'Niveles';
        if (pantallaVictoria) pantallaVictoria.style.display = 'none';
        boton.setAttribute('hidden', '');
        actualizarUIPractica();
    }

    const encabezadoPausa = pantallaPausa.querySelector('h1');

    boton.addEventListener('click', function() {
        establecerNiveles();
    });

    niveles.forEach(nivel => {
        nivel.addEventListener('click', function() {
            const nivelesInstancia = new Niveles();
            pantallaActual = 'Juego';
            nombreNivelActual = nivel.dataset.nombre;
            encabezadoPausa.textContent = nombreNivelActual;
            divNiveles.style.display = 'none';
            switch(nivel.dataset.nombre){
                case "StereOso Madness":
                    establecerAudio('../../GeOsometryDash/audio/stereo_madness.mp3');
                    numeroNivel = 1;
                    break;
                case "Oso Can't Let Go":
                    establecerAudio('../../GeOsometryDash/audio/cant_let_go.mp3');
                    numeroNivel = 2;
                    break;
                case "UltraOso":
                    establecerAudio('../../GeOsometryDash/audio/sonic_blaster.mp3');
                    numeroNivel = 3;
                    break;
            }
            cargarTiempoRecord(numeroNivel);
            estructuraNivel = nivelesInstancia.getEstructura(nivel.dataset.nombre);
            crearEstructura();
            intentoActual = 1;
            intentos.textContent = 'Intento ' + intentoActual;
            comenzarJuego();
        })
    });

    function establecerAudio(ruta) {
        audio = new Audio(ruta);
        audio.volume = 0.5;
    }

    function crearEstructura() {
        let posicionBottom = 5, posicionBottom2;
        let divTopBloque, divBottomBloque;
        let temp = [], estadoVisible = true;
        contenedorJuego.appendChild(suelo);
        estructuraNivel.forEach(elemento => {
            posicionBottom = 5;
            const imagen = document.createElement('img');
            imagen.classList.add(elemento.nombre);
            imagen.src = asignarImagen(elemento);
            if (elemento.nombre == 'letrero') {
                imagen.dataset.modo = elemento.modoOso;
            } else if (elemento.nombre == 'trampolin') {
                posicionBottom = 3.5;
            }
            imagen.style.left = elemento.posicion + 'rem';
            imagen.style.bottom = (elemento?.posicionBottom) ? elemento.posicionBottom + 'rem': posicionBottom + 'rem';
            estadoVisible = !(elemento.posicion > 100 || elemento.posicion <= -10 && elemento.nombre != 'bandera') ? true : false;
            elemento.visible = estadoVisible;
            temp.push(elemento);
            imagen.style.display = estadoVisible ? 'block' : 'none';
            contenedorJuego.append(imagen);
            if(elemento?.bloquesEncima) {
                posicionBottom2 = (elemento?.posicionBottom) ? elemento.posicionBottom : null;
                for (let i = 0; i < elemento.bloquesEncima; i++) {
                    posicionBottom += 3.6;
                    posicionBottom2 += 3.6;
                    const bloqueEncima = document.createElement('img');
                    bloqueEncima.classList.add('bloque');
                    bloqueEncima.src = '../../GeOsometryDash/imagenes/Bloque.png';
                    bloqueEncima.style.left = elemento.posicion + 'rem';
                    bloqueEncima.style.bottom = (elemento?.posicionBottom) ? posicionBottom2 + 'rem' : posicionBottom + 'rem';
                    bloqueEncima.style.display = estadoVisible ? 'block' : 'none';
                    contenedorJuego.append(bloqueEncima);
                    temp.push({
                        nombre: bloqueEncima.classList[0],
                        posicion: elemento.posicion,
                        posicionBottom: parseFloat(bloqueEncima.style.bottom),
                        visible: estadoVisible
                    });
                }
            }
            if (elemento.nombre === 'bloque') {
                divTopBloque = document.createElement('div');
                divTopBloque.classList.add('bloqueTop');
                divTopBloque.style.left = elemento.posicion + 'rem';
                divTopBloque.style.bottom = (elemento?.posicionBottom) ? elemento.posicionBottom + 3.6 + 'rem' : posicionBottom + 3.6 + 'rem';
                divTopBloque.style.display = estadoVisible ? 'block' : 'none';
                contenedorJuego.append(divTopBloque);
                temp.push({ 
                    nombre: divTopBloque.classList[0],
                    posicion: elemento.posicion,
                    posicionBottom: parseFloat(divTopBloque.style.bottom),
                    visible: estadoVisible
                });
                if (elemento?.posicionBottom) {
                    divBottomBloque = document.createElement('div');
                    divBottomBloque.classList.add('bloqueBottom');
                    divBottomBloque.style.left = elemento.posicion + 'rem';
                    divBottomBloque.style.bottom = elemento.posicionBottom + 'rem';
                    divBottomBloque.style.display = estadoVisible ? 'block' : 'none';
                    contenedorJuego.append(divBottomBloque);
                    temp.push({
                        nombre: divBottomBloque.classList[0],
                        posicion: elemento.posicion,
                        posicionBottom: parseFloat(divBottomBloque.style.bottom),
                        visible: estadoVisible
                    });
                }
            }
            if(elemento?.elementoEncima){
                const elementoNuevo = document.createElement('img');
                elementoNuevo.classList.add(elemento.elementoEncima.nombre);
                elementoNuevo.src = asignarImagen(elemento.elementoEncima);
                if (elemento.elementoEncima.nombre === 'letrero') {
                    elementoNuevo.dataset.modo = elemento.elementoEncima.modoOso;
                }
                elementoNuevo.style.left = elemento.elementoEncima.posicion + 'rem';
                elementoNuevo.style.bottom = (elemento?.posicionBottom) ? (elemento.posicionBottom + 3.6) + 'rem': (posicionBottom + 3.6) + 'rem';
                elementoNuevo.style.display = estadoVisible ? 'block' : 'none';
                contenedorJuego.append(elementoNuevo);
                temp.push({
                    nombre: elementoNuevo.classList[0],
                    posicion: elemento.elementoEncima.posicion,
                    posicionBottom: parseFloat(elementoNuevo.style.bottom),
                    modoOso: elemento.elementoEncima.modoOso,
                    visible: estadoVisible
                });
            } else if (elemento?.elementoDebajo) {
                const elementoNuevo = document.createElement('img');
                elementoNuevo.classList.add(elemento.elementoDebajo.nombre);
                elementoNuevo.src = asignarImagen(elemento.elementoDebajo);
                elementoNuevo.style.left = elemento.elementoDebajo.posicion + 'rem';
                elementoNuevo.style.bottom = elemento.posicionBottom - 3.6 + 'rem';
                elementoNuevo.style.rotate = '180deg';
                elementoNuevo.style.display = estadoVisible ? 'block' : 'none';
                contenedorJuego.append(elementoNuevo);
                temp.push({
                    nombre: elementoNuevo.classList[0],
                    posicion: elemento.elementoDebajo.posicion,
                    posicionBottom: parseFloat(elementoNuevo.style.bottom),
                    modoOso: elemento.elementoDebajo.modoOso,
                    visible: estadoVisible
                })
            }
        })
        estructuraNivel = temp;
    }

    function asignarImagen(elemento) {
        let rutaImagen;
        switch (elemento.nombre) {
            case 'zarzas':
                rutaImagen = '../../GeOsometryDash/imagenes/Zarzas.png';
                break;
            case 'bloque':
                rutaImagen = '../../GeOsometryDash/imagenes/Bloque.png';
                break;
            case 'letrero':
                switch (elemento.modoOso){
                    case 'cubo':
                        rutaImagen = '../../GeOsometryDash/imagenes/Letrero\ Cubo.png';
                        break;
                    case 'surf':
                        rutaImagen = '../../GeOsometryDash/imagenes/Letrero\ Surf.png';
                        break;
                    case 'bola':
                        rutaImagen = '../../GeOsometryDash/imagenes/Letrero\ Bola.png';
                        break;
                    case 'ufo':
                        rutaImagen = '../../GeOsometryDash/imagenes/Letrero\ Ufo.png';
                        break;
                }
                break;
            case 'espejo':
                rutaImagen = '../../GeOsometryDash/imagenes/Espejo.png';
                break;
            case 'baya':
                rutaImagen = '../../GeOsometryDash/imagenes/Baya.png';
                break;
            case 'trampolin':
                rutaImagen = '../../GeOsometryDash/imagenes/Trampolin.png';
                break;
            case 'estrella':
                rutaImagen = '../../GeOsometryDash/imagenes/Estrella.png';
                break;
            case 'bandera':
                rutaImagen = '../../GeOsometryDash/imagenes/Bandera.png';
                break;
        }
        return rutaImagen;
    }

    function quitarElementos() {
        limpiarCheckpoints();
        suelo.remove();
        personaje.remove();
        intentos.remove();
        tiempo.remove();
        estadoPractica.remove();
        elementosPillados.zarzas?.forEach(zarza => {
            zarza.remove();
        });
        elementosPillados.bloques?.forEach(bloque => {
            bloque.remove();
        });
        elementosPillados.topBloques?.forEach(topBloque => {
            topBloque.remove();
        });
        elementosPillados.bottomBloques?.forEach(bottomBloque => {
            bottomBloque.remove();
        });
        elementosPillados.letreros?.forEach(letrero => {
            letrero.remove();
        });
        elementosPillados.espejos?.forEach(espejo => {
            espejo.remove();
        });
        elementosPillados.bayas?.forEach(baya => {
            baya.remove();
        });
        elementosPillados.trampolines?.forEach(trampolin => {
            trampolin.remove();
        });
        elementosPillados.estrellas?.forEach(estrella => {
            estrella.remove();
        });
        if (elementosPillados.bandera) {
            elementosPillados.bandera.remove();
        }
    }

    botonMenu.addEventListener('click', function() {
        pantallaPausa.style.display = 'none';
        pause = false;
        quitarElementos();
        pararIntervalos();
        establecerNiveles();
    })

    botonReanudar.addEventListener('click', function(){
        pause = false;
        audio.play();
        pantallaPausa.style.display = 'none';
        arrancarJuego();
        if (enAire) {
            realizarCaida();
        }
    })

    botonReiniciar.addEventListener('click', function() {
        pantallaPausa.style.display = 'none';
        pause = false;
        reiniciarDesdeCheckpointOInicio();
    })

    if (botonVictoriaMenu) {
        botonVictoriaMenu.addEventListener('click', function() {
            pantallaVictoria.style.display = 'none';
            ganando = false;
            tiempoVictoria = null;
            quitarElementos();
            pararIntervalos();
            establecerNiveles();
        });
    }

    if (botonVictoriaRejugar) {
        botonVictoriaRejugar.addEventListener('click', function() {
            pantallaVictoria.style.display = 'none';
            ganando = false;
            tiempoVictoria = null;
            intentoActual = 0;
            reiniciarJuego();
        });
    }

    function comenzarJuego(mantenerMusica = false) {
        if (audio) {
            audio.loop = modoPractica;
            if (!mantenerMusica) {
                audio.currentTime = 0;
            }
            if (audio.paused) {
                audio.play().catch(() => {});
            }
        }
        scrollAcumulado = 0;
        ganando = false;
        tiempoVictoria = null;
        const multiplicadorInicial = barraVelocidad ? (parseFloat(barraVelocidad.value) || 1) : 1;
        velocidadModificadaEnPartida = Math.abs(multiplicadorInicial - 1) > 0.001;
        if (pantallaVictoria) pantallaVictoria.style.display = 'none';
        modoActual = 'Cubo';
        estadoPersonaje = 'quieto';
        posicionFondo = 0.00, posicionSuelo = 0.00, posicionPersonaje = 5, posicionIntentos = 45;
        limiteSalto = posicionPersonaje + 10, limiteCaidaLenta = limiteSalto - 1, limiteCaidaMedia = limiteSalto - 2;
        segundosActual = 0, minutosActual = 0;
        estrellasRecogidas = 0;
        cambioGravedad = false;
        enAire = false;
        prohibidoSaltar = false;
        espacioMantenido = entradasSaltoActivas.size > 0;

        pararIntervalos();
        contenedorJuego.append(personaje);
        contenedorJuego.append(tiempo);
        contenedorJuego.append(intentos);
        contenedorJuego.append(estadoPractica);
        contenedorJuego.append(pantallaPausa);
        if (pantallaVictoria) contenedorJuego.append(pantallaVictoria);

        botonReanudar.hidden = false;
        botonReiniciar.hidden = false;
        botonVolverJugar.hidden = true;

        personaje.src = '../../GeOsometryDash/imagenes/Oso.png';
        personaje.style.transform = 'scaleX(1) scaleY(1)';

        contenedorJuego.style.backgroundImage = 'url(../../GeOsometryDash/imagenes/Fondo_juego.png)';
        contenedorJuego.style.backgroundSize = "";
        contenedorJuego.style.backgroundPosition = '0% center';

        personaje.style.bottom = posicionPersonaje + 'rem';
        intentos.style.left = posicionIntentos + 'rem';
        tiempo.textContent = '0m 0s';
        document.getElementById('tiempoRecord').textContent = tiempoFormatoTexto;

        boton.setAttribute('hidden', '');
        actualizarUIPractica();

        arrancarJuego();
    }

    function pararIntervalos() {
        if (animationFrameId !== null) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
        }
        clearInterval(tiempoSuma);

        ultimoFrame = 0;
    }

    function actualizarTiempo(){
        tiempoSuma = setInterval(function() {
            if (segundosActual < 59) {
                segundosActual += 1;
            } else {
                segundosActual = 0;
                minutosActual++;
            }
            tiempo.textContent = minutosActual + 'm ' + segundosActual + 's';
        }, 1000);
    }

    function guardarDatos() {
        actualizarTiempoRecord();
        const metrica = {
            nom_joc: 'GeOsometryDash',
            numero_nivell: numeroNivel,
            precisio: 0,
            intents: intentoActual,
            estrellas: estrellasRecogidas,
            temps_partida: tiempoRecord,
            data_hora_inici: new Date().toISOString()
        }
        // window.guardarMetricas(metrica, { keepalive: true })
        //     .then((response) => {
        //         if (!response.ok) {
        //             throw new Error(`No se guardaron las métricas (HTTP ${response.status}): ${response.statusText}`);
        //         }

        //         console.log('Se han guardado las metricas:', response);
        //     })
        //     .catch((error) => {
        //         console.error('No s\'han pogut desar les mètriques de GeOsometryDash.', error);
        //     });
    }

    //Funcionamiento juego
    function arrancarJuego() {
        pantallaActual = 'Juego';
        actualizarTiempo();

        elementosPillados.bloques = document.querySelectorAll('.bloque');
        elementosPillados.topBloques = document.querySelectorAll('.bloqueTop');
        elementosPillados.bottomBloques = document.querySelectorAll('.bloqueBottom');
        elementosPillados.zarzas = document.querySelectorAll('.zarzas');
        elementosPillados.letreros = document.querySelectorAll('.letrero');
        elementosPillados.espejos = document.querySelectorAll('.espejo');
        elementosPillados.bayas = document.querySelectorAll('.baya');
        elementosPillados.trampolines = document.querySelectorAll('.trampolin');
        elementosPillados.estrellas = document.querySelectorAll('.estrella');
        elementosPillados.bandera = document.querySelector('.bandera');

        /** VARIABLES NUEVAS */

        muriendo = false;
        tiempoMuerte = null;
        ganando = false;
        tiempoVictoria = null;
        ultimoFrame = 0;

        animationFrameId = requestAnimationFrame(bucleJuego);

        function bucleJuego(tiempoActual) {

            if (ultimoFrame === 0) {
                ultimoFrame = tiempoActual;
            }

            // Tiempo que ha pasado desde el último frame
            // 16.67 ms represents approximately 60 FPS.
            let deltaTime = (tiempoActual - ultimoFrame) /  16.67;
       
            // Avoid enormous movements after a tab is inactive.
            deltaTime = Math.min(deltaTime, 2);

            ultimoFrame = tiempoActual;

            if (ganando) {
                if (tiempoActual - tiempoVictoria >= 2000) {
                    mostrarPantallaVictoria();
                    return;
                }
            } else if (muriendo) {
                const esperaMuerte = (modoPractica && checkpoints.length > 0) ? 700 : 2000;
                if (tiempoActual - tiempoMuerte >= esperaMuerte) {
                    if (modoPractica && checkpoints.length > 0) {
                        reaparecerEnCheckpoint();
                    } else {
                        reiniciarJuego(modoPractica);
                    }
                    return;
                }
            } else {
                actualizarFondo(deltaTime);
                actualizarObstaculos(deltaTime);
                actualizarPersonaje(deltaTime);
                comprobarColisiones(personaje);
            }

            // Solicitamos el siguiente fotograma
            animationFrameId = requestAnimationFrame(bucleJuego);
        }

    }

    function mostrarPantallaVictoria() {
        pararIntervalos();
        const multiplicadorActual = barraVelocidad ? (parseFloat(barraVelocidad.value) || 1) : 1;
        const esCompletadoValido = !modoPractica && !velocidadModificadaEnPartida && Math.abs(multiplicadorActual - 1) < 0.001;
        const nombreNivel = encabezadoPausa.textContent || 'Nivel';

        if (esCompletadoValido) {
            guardarDatos();
            try {
                localStorage.setItem(`nivelCompletado_${numeroNivel}`, 'true');
            } catch (e) {
                // Ignorar si localStorage no está disponible
            }
            encabezadoVictoria.textContent = `¡${nombreNivel} completado!`;
            estadoVictoria.textContent = 'Nivel completado correctamente (velocidad x1.0 y modo normal).';
            estadoVictoria.classList.remove('invalido');
        } else {
            encabezadoVictoria.textContent = '¡Has llegado a la meta!';
            estadoVictoria.textContent = 'Este intento no cuenta como nivel completado. Para completar el nivel tendrás que jugarlo sin modificar la velocidad (x1.0) y en modo normal.';
            estadoVictoria.classList.add('invalido');
        }

        detallesVictoria.textContent = `Tiempo: ${minutosActual}m ${segundosActual}s · Intentos: ${intentoActual} · Estrellas: ${estrellasRecogidas}`;
        pantallaVictoria.style.display = 'flex';
    }

    function nivelCompletado() {
        if (ganando || muriendo || pantallaActual !== 'Juego') return;
        ganando = true;
        tiempoVictoria = performance.now();

        clearInterval(tiempoSuma);
        if (audio) audio.pause();
        entradasSaltoActivas.clear();
        soltarAccionSalto();
        estadoPersonaje = 'quieto';
        enAire = false;
    }
    window.nivelCompletado = nivelCompletado;

    function actualizarFondo(deltaTime) {
        const factorVelocidad = velocidad / VELOCIDAD_BASE;

        // Antes movías +0,01 por cada milisegundo. Ahora es lo mismo * 16 (cada FPS)
        posicionFondo += 0.01 * deltaTime * 16 * factorVelocidad;
        posicionSuelo -= 0.5 * deltaTime * 5 * factorVelocidad;
        posicionIntentos -= 0.2 * deltaTime * velocidad;

        contenedorJuego.style.backgroundPositionX =
            posicionFondo + '%';

        suelo.style.backgroundPositionX =
            posicionSuelo + '%';

        intentos.style.left = posicionIntentos + 'rem';
    }

    function sincronizarElementosConEstructura(desplazamiento = 0, forzarVisibilidad = false) {
        const listasElementos = {
            zarzas: { lista: elementosPillados.zarzas, idx: 0 },
            bloque: { lista: elementosPillados.bloques, idx: 0 },
            bloqueTop: { lista: elementosPillados.topBloques, idx: 0 },
            bloqueBottom: { lista: elementosPillados.bottomBloques, idx: 0 },
            espejo: { lista: elementosPillados.espejos, idx: 0 },
            letrero: { lista: elementosPillados.letreros, idx: 0 },
            baya: { lista: elementosPillados.bayas, idx: 0 },
            trampolin: { lista: elementosPillados.trampolines, idx: 0 },
            estrella: { lista: elementosPillados.estrellas, idx: 0 }
        };

        for (let i = 0; i < estructuraNivel.length; i++) {
            const item = estructuraNivel[i];
            if (desplazamiento !== 0) {
                item.posicion -= desplazamiento;
            }

            if (item.nombre === 'bandera') {
                if (elementosPillados.bandera) {
                    const debeSerVisible = item.posicion <= 100 && item.posicion > -10;
                    if (forzarVisibilidad || debeSerVisible !== item.visible) {
                        if (debeSerVisible) {
                            agregarElemento(elementosPillados.bandera);
                        } else {
                            eliminarElemento(elementosPillados.bandera);
                        }
                        item.visible = debeSerVisible;
                    }
                    elementosPillados.bandera.style.left = item.posicion + 'rem';
                }
                continue;
            }

            const entry = listasElementos[item.nombre];
            if (!entry) continue;

            const elDom = entry.lista[entry.idx++];
            if (!elDom) continue;

            if (item.nombre === 'estrella' && elDom.dataset.recogida === 'true') {
                elDom.style.display = 'none';
                item.visible = false;
                continue;
            }

            const debeSerVisible = item.posicion <= 100 && item.posicion > -10;
            if (forzarVisibilidad || debeSerVisible !== item.visible) {
                if (debeSerVisible) {
                    agregarElemento(elDom);
                } else {
                    eliminarElemento(elDom);
                }
                item.visible = debeSerVisible;
            }
            elDom.style.left = item.posicion + 'rem';
        }
    }

    function actualizarCheckpointsVisuales() {
        checkpoints.forEach(cp => {
            const pos = 25 - (scrollAcumulado - cp.scrollEnCheckpoint);
            cp.elemento.style.left = pos + 'rem';
            cp.elemento.style.display = (pos <= 100 && pos > -10) ? 'block' : 'none';
        });
    }

    function actualizarObstaculos(deltaTime) {
        const desplazamiento = 0.2 * deltaTime * velocidad;
        scrollAcumulado += desplazamiento;
        sincronizarElementosConEstructura(desplazamiento, false);
        actualizarCheckpointsVisuales();
    }

    function colocarCheckpoint() {
        if (pantallaActual !== 'Juego' || !modoPractica || pause || muriendo || ganando) return;

        const marcador = document.createElement('div');
        marcador.classList.add('checkpointPractica');
        marcador.style.left = '25rem';
        marcador.style.bottom = posicionPersonaje + 'rem';
        contenedorJuego.appendChild(marcador);

        checkpoints.push({
            elemento: marcador,
            scrollEnCheckpoint: scrollAcumulado,
            posiciones: estructuraNivel.map(el => el.posicion),
            posicionFondo: posicionFondo,
            posicionSuelo: posicionSuelo,
            posicionPersonaje: posicionPersonaje,
            sueloPersonaje: sueloPersonaje,
            limiteSalto: limiteSalto,
            limiteCaidaLenta: limiteCaidaLenta,
            limiteCaidaMedia: limiteCaidaMedia,
            sumaSurf: sumaSurf,
            modoActual: modoActual,
            estadoPersonaje: estadoPersonaje,
            enAire: enAire,
            cambioGravedad: cambioGravedad,
            prohibidoSaltar: prohibidoSaltar,
            dobleSalto: dobleSalto,
            minutosActual: minutosActual,
            segundosActual: segundosActual,
            audioTime: audio ? audio.currentTime : 0,
            estrellasRecogidas: estrellasRecogidas,
            estrellasEstado: Array.from(elementosPillados.estrellas).map(e => Boolean(e.dataset.recogida)),
            espejosDeshabilitados: Array.from(elementosPillados.espejos).map(e => e.classList.contains('deshabilitar')),
            encimaBloque: typeof encimaBloque !== 'undefined' ? encimaBloque : false,
            estaBaya: typeof estaBaya !== 'undefined' ? estaBaya : false
        });

        actualizarUIPractica();
    }

    function quitarUltimoCheckpoint() {
        if (pantallaActual !== 'Juego' || !modoPractica || pause || ganando) return;
        if (checkpoints.length === 0) return;

        const eliminado = checkpoints.pop();
        eliminado.elemento.remove();
        actualizarUIPractica();
    }

    function reaparecerEnCheckpoint() {
        const cp = checkpoints[checkpoints.length - 1];
        if (!cp) {
            reiniciarJuego();
            return;
        }

        pararIntervalos();
        intentoActual++;
        intentos.textContent = 'Intento ' + intentoActual;

        scrollAcumulado = cp.scrollEnCheckpoint;
        posicionFondo = cp.posicionFondo;
        posicionSuelo = cp.posicionSuelo;
        posicionIntentos = 45;
        posicionPersonaje = cp.posicionPersonaje;
        sueloPersonaje = cp.sueloPersonaje;
        limiteSalto = cp.limiteSalto;
        limiteCaidaLenta = cp.limiteCaidaLenta;
        limiteCaidaMedia = cp.limiteCaidaMedia;
        sumaSurf = cp.sumaSurf;
        modoActual = cp.modoActual;
        estadoPersonaje = cp.estadoPersonaje;
        enAire = cp.enAire;
        cambioGravedad = cp.cambioGravedad;
        prohibidoSaltar = cp.prohibidoSaltar;
        dobleSalto = cp.dobleSalto;
        minutosActual = cp.minutosActual;
        segundosActual = cp.segundosActual;
        estrellasRecogidas = cp.estrellasRecogidas;
        const manteniendoSalto = entradasSaltoActivas.size > 0;
        espacioMantenido = manteniendoSalto;

        if (modoActual === 'Surf') {
            if (manteniendoSalto) {
                estadoPersonaje = 'surf_subida';
                sumaSurf = 0.1;
            } else if (estadoPersonaje === 'surf_subida') {
                estadoPersonaje = 'surf_bajada';
                sumaSurf = 0.01;
            }
        }

        if (typeof encimaBloque !== 'undefined') encimaBloque = cp.encimaBloque;
        if (typeof estaBaya !== 'undefined') estaBaya = cp.estaBaya;

        for (let i = 0; i < estructuraNivel.length; i++) {
            estructuraNivel[i].posicion = cp.posiciones[i];
        }

        elementosPillados.espejos.forEach((espejo, idx) => {
            if (cp.espejosDeshabilitados[idx]) {
                espejo.classList.add('deshabilitar');
            } else {
                espejo.classList.remove('deshabilitar');
            }
        });

        elementosPillados.estrellas.forEach((estrella, idx) => {
            if (cp.estrellasEstado[idx]) {
                estrella.dataset.recogida = 'true';
                estrella.style.display = 'none';
            } else {
                delete estrella.dataset.recogida;
            }
        });

        sincronizarElementosConEstructura(0, true);
        actualizarCheckpointsVisuales();

        cambiarImagenPersonaje(personaje);
        personaje.style.bottom = posicionPersonaje + 'rem';
        contenedorJuego.style.backgroundPositionX = posicionFondo + '%';
        suelo.style.backgroundPositionX = posicionSuelo + '%';
        intentos.style.left = posicionIntentos + 'rem';
        tiempo.textContent = minutosActual + 'm ' + segundosActual + 's';

        if (audio) {
            audio.loop = modoPractica;
            if (audio.paused) {
                audio.play().catch(() => {});
            }
        }

        actualizarUIPractica();
        arrancarJuego();
    }

    function eliminarElemento(elemento) {
        elemento.style.display = 'none';
    }

    function agregarElemento(elemento) {
        elemento.style.display = 'block';
    }

    function reiniciarDesdeCheckpointOInicio() {
        if (modoPractica && checkpoints.length > 0) {
            reaparecerEnCheckpoint();
        } else {
            reiniciarJuego(modoPractica);
        }
    }

    function reiniciarJuego(mantenerMusica = false) {
        actualizarTiempoRecord();
        const encabezadoPausa = document.getElementById('encabezadoPausa');
        const nombreNivel = nombreNivelActual || (encabezadoPausa ? encabezadoPausa.textContent.trim() : '');
        const nivelesInstancia = new Niveles();
        quitarElementos();
        intentoActual++;
        intentos.textContent = 'Intento ' + intentoActual;
        estructuraNivel = nivelesInstancia.getEstructura(nombreNivel) || [];
        crearEstructura();
        comenzarJuego(mantenerMusica);
    }

    // NUEVO --> cambiar estado del personaje
    // Ahora la función "Actualizar personaje" es la que mueve arriba y abajo el pj
    function surf() {
        estadoPersonaje = 'surf_subida';
        sumaSurf = 0.1;
    }

    function bajadaSurf() {
        if (modoActual === 'Surf' && estadoPersonaje === 'surf_subida') {
            estadoPersonaje = 'surf_bajada';
            sumaSurf = 0.01;
        }
    }

    function despegarBloqueEnBola() {
        const remPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        const pjRect = personaje.getBoundingClientRect();
        let desplazamientoPx = 0;

        if (!cambioGravedad && elementosPillados.topBloques) {
            elementosPillados.topBloques.forEach(topBloque => {
                if (topBloque.style.display !== 'none' && colision(personaje, topBloque)) {
                    const rect = topBloque.getBoundingClientRect();
                    desplazamientoPx = Math.max(desplazamientoPx, pjRect.bottom - rect.top + 2);
                }
            });
            if (desplazamientoPx > 0) {
                posicionPersonaje += desplazamientoPx / remPx;
            }
        } else if (cambioGravedad && elementosPillados.bottomBloques) {
            elementosPillados.bottomBloques.forEach(bottomBloque => {
                if (bottomBloque.style.display !== 'none' && colision(personaje, bottomBloque)) {
                    const rect = bottomBloque.getBoundingClientRect();
                    desplazamientoPx = Math.max(desplazamientoPx, rect.bottom - pjRect.top + 2);
                }
            });
            if (desplazamientoPx > 0) {
                posicionPersonaje -= desplazamientoPx / remPx;
            }
        }

        if (desplazamientoPx > 0) {
            personaje.style.bottom = posicionPersonaje + 'rem';
        }
    }

    function ejecutarAccionSalto() {
        if (pantallaActual !== 'Juego' || pause || muriendo || ganando) return;

        if (modoActual === 'Cubo' || estaBaya) {
            espacioMantenido = true;
            realizarSalto();
        } else if (modoActual === 'Surf') {
            surf();
        } else if (modoActual === 'Bola' && !prohibidoSaltar) {
            despegarBloqueEnBola();
            prohibidoSaltar = true;
            espejoGravedad();
            sueloPersonaje = 5;
            if (typeof encimaBloque !== 'undefined') encimaBloque = false;
            limiteSalto = posicionPersonaje;
            limiteCaidaLenta = cambioGravedad ? posicionPersonaje + 1 : posicionPersonaje - 1;
            limiteCaidaMedia = cambioGravedad ? posicionPersonaje + 2 : posicionPersonaje - 2;
            realizarCaida();
        } else if (modoActual === 'Ufo') {
            prohibidoSaltar = false;
            realizarSalto();
        }
    }

    function soltarAccionSalto() {
        espacioMantenido = false;
        bajadaSurf();
    }

    window.addEventListener('keydown', function(event) {
        const tecla = event.key.toLowerCase();

        if (ganando) {
            if (event.key === 'Escape' && pantallaVictoria && pantallaVictoria.style.display === 'flex' && botonVictoriaMenu) {
                botonVictoriaMenu.click();
            }
            return;
        }

        switch (event.key) {
            case 'Escape':
                entradasSaltoActivas.clear();
                soltarAccionSalto();
                if (!pause && pantallaActual === 'Juego') {
                    audio.pause();
                    pararIntervalos();
                    actualizarTiempoRecord();
                    pantallaPausa.style.display = 'flex';
                    pause = true;
                } else if (pause && pantallaActual === 'Juego') {
                    pantallaPausa.style.display = 'none';
                    pause = false;
                    pararIntervalos();
                    guardarDatos();
                    quitarElementos();
                    establecerNiveles();
                } else {
                    establecerMenu();
                }
                return;
            case ' ':
            case 'ArrowUp':
                if (pantallaActual === 'Juego') {
                    event.preventDefault();
                    if (document.activeElement && document.activeElement !== document.body) {
                        document.activeElement.blur();
                    }
                }
                if (event.key === ' ' && pause && pantallaActual === 'Juego') {
                    pause = false;
                    pantallaPausa.style.display = 'none';
                    audio.play().catch(() => {});
                    arrancarJuego();
                    if (enAire) {
                        realizarCaida();
                    }
                } else if (pantallaActual === 'Juego' && !pause) {
                    entradasSaltoActivas.add(event.key === 'ArrowUp' ? 'ArrowUp' : 'Space');
                    if (!event.repeat) {
                        ejecutarAccionSalto();
                    }
                }
                return;
        }

        if (event.repeat) return;

        if (tecla === 'z') {
            colocarCheckpoint();
        } else if (tecla === 'x') {
            quitarUltimoCheckpoint();
        } else if (tecla === 'r' && pantallaActual === 'Juego' && !pause) {
            reiniciarDesdeCheckpointOInicio();
        }
    });

    window.addEventListener('keyup', function(event) {
        if (event.key === ' ' || event.code === 'Space') {
            entradasSaltoActivas.delete('Space');
        } else if (event.key === 'ArrowUp') {
            entradasSaltoActivas.delete('ArrowUp');
        } else {
            return;
        }

        if (entradasSaltoActivas.size === 0) {
            soltarAccionSalto();
        }
    });

    contenedorJuego.addEventListener('mousedown', function(event) {
        if (event.button !== 0) return;
        if (pantallaActual !== 'Juego' || pause || ganando) return;
        if (event.target.closest('button, input, a, #pantallaPausa, #pantallaVictoria, #niveles')) return;

        event.preventDefault();
        if (document.activeElement && document.activeElement !== document.body) {
            document.activeElement.blur();
        }
        entradasSaltoActivas.add('Mouse');
        if (!muriendo) {
            ejecutarAccionSalto();
        }
    });

    window.addEventListener('mouseup', function(event) {
        if (event.button === 0) {
            entradasSaltoActivas.delete('Mouse');
            if (entradasSaltoActivas.size === 0) {
                soltarAccionSalto();
            }
        }
    });

    window.addEventListener('blur', function() {
        entradasSaltoActivas.clear();
        soltarAccionSalto();
    });
})


/**  ARREGLAR POSTERIORMENTE
 * 
 * Dos detalles que quiero que tengas en cuenta antes de probarlo
 * En comprobarColisiones() debes evitar que los elementos ya eliminados se sigan comprobando. Además, sería conveniente comprobar que bandera y los demás elementos existen antes de acceder a ellos en actualizarObstaculos(). La implementación actual conserva algunas limitaciones de tu sistema de eliminación original.
 * 
 * 
 * 
 * (??) Hay que tener especial cuidado con las colisiones del trampolín, que ahora pueden llamar a realizarSalto() en varios fotogramas consecutivos.
 * 
 */