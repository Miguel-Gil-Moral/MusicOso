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

    /** FIN NUEVO */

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
    const tiempoActualSegundos = minutosActual * 60 + segundosActual;
    if (tiempoActualSegundos > tiempoRecord || tiempoRecord === null) {
        tiempoRecord = tiempoActualSegundos;
        try {
            localStorage.setItem(`tiempoRecord_nivel_${numeroNivel}`, String(tiempoRecord));
        } catch (e) {
            // Ignorar si localStorage no está disponible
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
    const pantallaPausa = document.getElementById('pantallaPausa');
    const botonMenu = document.getElementById('botonMenu');
    const botonReanudar = document.getElementById('botonReanudar');
    const botonReiniciar = document.getElementById('botonReiniciar');
    const divNiveles = document.getElementById('niveles');
    const niveles = document.querySelectorAll('#niveles a');
    const barraVelocidad = document.getElementById('barraVelocidad');
    const valorVelocidad = document.getElementById('valorVelocidad');
    
    const tiempo = document.createElement('p');
    const intentos = document.createElement('h2');
    const suelo = document.createElement('div');
    const personaje = document.createElement('img');

    suelo.id = 'sueloJuego';
    personaje.src = '../../GeOsometryDash/imagenes/Oso.png';
    personaje.id = 'personaje';
    tiempo.id = 'tiempoJuego';
    intentos.id = 'intentos';

    establecerMenu();

    if (barraVelocidad && valorVelocidad) {
        const actualizarVelocidadDesdeBarra = () => {
            const multiplicador = parseFloat(barraVelocidad.value) || 1;
            velocidad = VELOCIDAD_BASE * multiplicador;
            valorVelocidad.textContent = multiplicador.toFixed(1) + 'x';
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
        divNiveles.style.display = 'none';
        pantallaActual = 'Menu';
        pararIntervalos();
        contenedorJuego.style.backgroundImage = 'url(../../GeOsometryDash/imagenes/Fondo_menu.jpg)';
        pantallaPausa.style.display = 'none';
        contenedorJuego.style.backgroundSize = 'cover';
        boton.removeAttribute('hidden');
    }

    function establecerNiveles() {
        contenedorJuego.style.backgroundImage = 'url(../../GeOsometryDash/imagenes/Fondo_menu.jpg)';
        contenedorJuego.style.backgroundSize = 'cover';
        divNiveles.style.display = 'flex';
        divNiveles.style.justifyContent = 'space-around';
        pantallaActual = 'Niveles';
        boton.setAttribute('hidden', '')
    }

    const encabezadoPausa = pantallaPausa.querySelector('h1');

    boton.addEventListener('click', function() {
        establecerNiveles();
    });

    niveles.forEach(nivel => {
        nivel.addEventListener('click', function() {
            const nivelesInstancia = new Niveles();
            pantallaActual = 'Juego';
            encabezadoPausa.textContent = nivel.dataset.nombre;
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
        audio.volume = 0.1;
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
            estadoVisible = !(elemento.posicion > 100 || elemento.posicion <= -100 && elemento.nombre != 'bandera') ? true : false;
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
                divTopBloque = document.createElement('div');
                divTopBloque.classList.add('bloqueTop');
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
        contenedorJuego.removeChild(suelo);
        contenedorJuego.removeChild(personaje);
        contenedorJuego.removeChild(intentos);
        contenedorJuego.removeChild(tiempo);
        elementosPillados.zarzas.forEach(zarza => {
            contenedorJuego.removeChild(zarza);
        });
        elementosPillados.bloques.forEach(bloque => {
            contenedorJuego.removeChild(bloque);
        });
        elementosPillados.topBloques.forEach(topBloque => {
            contenedorJuego.removeChild(topBloque);
        });
        elementosPillados.bottomBloques.forEach(bottomBloque => {
            contenedorJuego.removeChild(bottomBloque);
        });
        elementosPillados.letreros.forEach(letrero => {
            contenedorJuego.removeChild(letrero);
        });
        elementosPillados.espejos.forEach(espejo => {
            contenedorJuego.removeChild(espejo);
        });
        elementosPillados.bayas.forEach(baya => {
            contenedorJuego.removeChild(baya);
        });
        elementosPillados.trampolines.forEach(trampolin => {
            contenedorJuego.removeChild(trampolin);
        });
        elementosPillados.estrellas.forEach(estrella => {
            estrella.remove();
        });
        contenedorJuego.removeChild(elementosPillados.bandera);
    }

    botonMenu.addEventListener('click', function() {
        pantallaPausa.style.display = 'none';
        pause = false;
        guardarDatos();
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
        reiniciarJuego();
    })

    function comenzarJuego() {
        audio.currentTime = 0;
        audio.play();
        modoActual = 'Cubo';
        estadoPersonaje = 'quieto';
        posicionFondo = 0.00, posicionSuelo = 0.00, posicionPersonaje = 5, posicionIntentos = 45;
        limiteSalto = posicionPersonaje + 10, limiteCaidaLenta = limiteSalto - 1, limiteCaidaMedia = limiteSalto - 2;
        segundosActual = 0, minutosActual = 0;
        estrellasRecogidas = 0;
        cambioGravedad = false;
        enAire = false;
        prohibidoSaltar = false;
        espacioMantenido = false;

        pararIntervalos();
        contenedorJuego.append(personaje);
        contenedorJuego.append(tiempo);
        contenedorJuego.append(intentos);
        contenedorJuego.append(pantallaPausa);

        personaje.src = '../../GeOsometryDash/imagenes/Oso.png';
        personaje.style.transform = 'scaleX(1) scaleY(1)';

        contenedorJuego.style.backgroundImage = 'url(../../GeOsometryDash/imagenes/Fondo_juego.png)';
        contenedorJuego.style.backgroundSize = "";
        contenedorJuego.style.backgroundPosition = '0% center';

        personaje.style.bottom = posicionPersonaje + 'rem';
        tiempo.textContent = '0m 0s';
        document.getElementById('tiempoRecord').textContent = tiempoFormatoTexto;

        boton.setAttribute('hidden', '');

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
        window.guardarMetricas(metrica, { keepalive: true })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`No se guardaron las métricas (HTTP ${response.status}): ${response.statusText}`);
                }

                console.log('Se han guardado las metricas:', response);
            })
            .catch((error) => {
                console.error('No s\'han pogut desar les mètriques de GeOsometryDash.', error);
            });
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

             // Comprobamos si el personaje ha muerto
            if (muriendo) {
                if (tiempoActual - tiempoMuerte >= 2000) {
                    reiniciarJuego();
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

    function actualizarObstaculos(deltaTime) {

        //Zarzas, bloques, bloquesTop, bloquesBottom, espejo, letrero, baya, trampolin, estrella
        let iteraciones = [0, 0, 0, 0, 0, 0, 0, 0, 0];
        for (let i = 0; i < estructuraNivel.length; i++) {

            estructuraNivel[i].posicion -= 0.2 * deltaTime * velocidad;

            switch (estructuraNivel[i].nombre) {
                case 'zarzas':
                    if (estructuraNivel[i].posicion <= 100 && estructuraNivel[i].posicion > -10 && !estructuraNivel[i].visible) {
                        agregarElemento(elementosPillados.zarzas[iteraciones[0]]);
                        estructuraNivel[i].visible = true;
                    } else if (estructuraNivel[i].posicion <= -10 && estructuraNivel[i].visible){
                        eliminarElemento(elementosPillados.zarzas[iteraciones[0]]);
                        estructuraNivel[i].visible = false;
                    }
                    elementosPillados.zarzas[iteraciones[0]].style.left = estructuraNivel[i].posicion + 'rem';
                    iteraciones[0]++;
                    break;
                case 'bloque':
                    if (estructuraNivel[i].posicion <= 100 && estructuraNivel[i].posicion > -10 && !estructuraNivel[i].visible) {
                        agregarElemento(elementosPillados.bloques[iteraciones[1]]);
                        estructuraNivel[i].visible = true;
                    } else if (estructuraNivel[i].posicion <= -10 && estructuraNivel[i].visible){
                        eliminarElemento(elementosPillados.bloques[iteraciones[1]]);
                        estructuraNivel[i].visible = false;
                    }
                    elementosPillados.bloques[iteraciones[1]].style.left = estructuraNivel[i].posicion + 'rem';
                    iteraciones[1]++;
                    break;
                case 'bloqueTop':
                    if (estructuraNivel[i].posicion <= 100 && estructuraNivel[i].posicion > -10 && !estructuraNivel[i].visible) {
                        agregarElemento(elementosPillados.topBloques[iteraciones[2]]);
                        estructuraNivel[i].visible = true;
                    } else if (estructuraNivel[i].posicion <= -10 && estructuraNivel[i].visible){
                        eliminarElemento(elementosPillados.topBloques[iteraciones[2]]);
                        estructuraNivel[i].visible = false;
                    }
                    elementosPillados.topBloques[iteraciones[2]].style.left = estructuraNivel[i].posicion + 'rem';
                    iteraciones[2]++;
                    break;
                case 'bloqueBottom':
                    if (estructuraNivel[i].posicion <= 100 && estructuraNivel[i].posicion > -10 && !estructuraNivel[i].visible) {
                        agregarElemento(elementosPillados.bottomBloques[iteraciones[3]]);
                        estructuraNivel[i].visible = true;
                    } else if (estructuraNivel[i].posicion <= -10 && estructuraNivel[i].visible){
                        eliminarElemento(elementosPillados.bottomBloques[iteraciones[3]]);
                        estructuraNivel[i].visible = false;
                    }
                    elementosPillados.bottomBloques[iteraciones[3]].style.left = estructuraNivel[i].posicion + 'rem';
                    iteraciones[3]++;
                    break;
                case 'espejo':
                    if (estructuraNivel[i].posicion <= 100 && estructuraNivel[i].posicion > -10 && !estructuraNivel[i].visible) {
                        agregarElemento(elementosPillados.espejos[iteraciones[4]]);
                        estructuraNivel[i].visible = true;
                    } else if (estructuraNivel[i].posicion <= -10 && estructuraNivel[i].visible){
                        eliminarElemento(elementosPillados.espejos[iteraciones[4]]);
                        estructuraNivel[i].visible = false;
                    }
                    elementosPillados.espejos[iteraciones[4]].style.left = estructuraNivel[i].posicion + 'rem';

                    iteraciones[4]++;
                    break;
                case 'letrero':
                    if (estructuraNivel[i].posicion <= 100 && estructuraNivel[i].posicion > -10 && !estructuraNivel[i].visible) {
                        agregarElemento(elementosPillados.letreros[iteraciones[5]]);
                        estructuraNivel[i].visible = true;
                    } else if (estructuraNivel[i].posicion <= -10 && estructuraNivel[i].visible){
                        eliminarElemento(elementosPillados.letreros[iteraciones[5]]);
                        estructuraNivel[i].visible = false;
                    }
                    elementosPillados.letreros[iteraciones[5]].style.left = estructuraNivel[i].posicion + 'rem';
                    
                    iteraciones[5]++;
                    break;
                case 'baya':
                    if (estructuraNivel[i].posicion <= 100 && estructuraNivel[i].posicion > -10 && !estructuraNivel[i].visible) {
                        agregarElemento(elementosPillados.bayas[iteraciones[6]]);
                        estructuraNivel[i].visible = true;
                    } else if (estructuraNivel[i].posicion <= -10 && estructuraNivel[i].visible){
                        eliminarElemento(elementosPillados.bayas[iteraciones[6]]);
                        estructuraNivel[i].visible = false;
                    }
                    elementosPillados.bayas[iteraciones[6]].style.left = estructuraNivel[i].posicion + 'rem';

                    iteraciones[6]++;
                    break;
                case 'trampolin':
                    if (estructuraNivel[i].posicion <= 100 && estructuraNivel[i].posicion > -10 && !estructuraNivel[i].visible) {
                        agregarElemento(elementosPillados.trampolines[iteraciones[7]]);
                        estructuraNivel[i].visible = true;
                    } else if (estructuraNivel[i].posicion <= -10 && estructuraNivel[i].visible){
                        eliminarElemento(elementosPillados.trampolines[iteraciones[7]]);
                        estructuraNivel[i].visible = false;
                    }
                    elementosPillados.trampolines[iteraciones[7]].style.left = estructuraNivel[i].posicion + 'rem';
                    
                    iteraciones[7]++;
                    break;
                case 'estrella':
                    if (estructuraNivel[i].posicion <= 100 && estructuraNivel[i].posicion > -10 && !estructuraNivel[i].visible){
                        agregarElemento(elementosPillados.estrellas[iteraciones[8]]);
                        estructuraNivel[i].visible = true;
                    } else if (estructuraNivel[i].posicion <= -10 && estructuraNivel[i].visible){
                        eliminarElemento(elementosPillados.topBloques[iteraciones[8]]);
                        estructuraNivel[i].visible = false;
                    }
                    elementosPillados.estrellas[iteraciones[8]].style.left = estructuraNivel[i].posicion + 'rem';

                    iteraciones[8]++;
                    break;
                case 'bandera':
                    elementosPillados.bandera.style.left = estructuraNivel[i].posicion + 'rem';
                    break;
            }
        }
    }

    function eliminarElemento(elemento) {
        elemento.style.display = 'none';
    }

    function agregarElemento(elemento) {
        elemento.style.display = 'block';
    }

    function reiniciarJuego() {
        actualizarTiempoRecord();
        const encabezadoPausa = document.getElementById('encabezadoPausa');
        const niveles = new Niveles();
        quitarElementos();
        intentoActual++;
        intentos.textContent = 'Intento ' + intentoActual;
        estructuraNivel = niveles.getEstructura(encabezadoPausa.textContent);
        crearEstructura();
        comenzarJuego();
    }

    // NUEVO --> cambiar estado del personaje
    // Ahora la función "Actualizar personaje" es la que mueve arriba y abajo el pj
    function surf() {
        estadoPersonaje = 'surf_subida';
        sumaSurf = 0.1;

        window.addEventListener('keyup', bajadaSurf);

        window.addEventListener('blur', bajadaSurf);
    }

    function bajadaSurf() {
        if (modoActual == 'Surf') {
            estadoPersonaje = 'surf_bajada';
            sumaSurf = 0.01
        } else {
            window.removeEventListener('keyup', bajadaSurf);
            window.removeEventListener('blur', bajadaSurf);
        }
    }

    window.addEventListener('keydown', function(event) {
        switch(event.key){
            case 'Escape':
                if (!pause && pantallaActual === 'Juego') {
                    audio.pause();
                    pararIntervalos();
                    actualizarTiempoRecord();
                    pantallaPausa.style.display = 'flex';
                    pause = true;
                } else if (pause && pantallaActual === 'Juego'){
                    pantallaPausa.style.display = 'none';
                    pause = false;
                    pararIntervalos();
                    guardarDatos();
                    establecerNiveles();
                    quitarElementos();
                } else {
                    establecerMenu();
                }
                break;
            case ' ':
                if (pantallaActual === 'Juego') {
                    event.preventDefault();
                    if (barraVelocidad && document.activeElement === barraVelocidad) {
                        barraVelocidad.blur();
                    }
                }
                if(pause && (pantallaActual != 'Menu' || pantallaActual != 'Niveles')) {
                    pause = false;
                    pantallaPausa.style.display = 'none';
                    audio.play();
                    arrancarJuego();
                    if (enAire) {
                        realizarCaida();
                    }
                } else {
                    if (modoActual === 'Cubo') {
                        espacioMantenido = true;
                        realizarSalto();
                    } else if (modoActual === 'Surf') {
                        surf();
                    } else if (modoActual === 'Bola' && !prohibidoSaltar) {
                        prohibidoSaltar = true;
                        espejoGravedad();
                        realizarCaida();
                    } else if (modoActual === 'Ufo') {
                        prohibidoSaltar = false;
                        realizarSalto();
                    }
                }
                break;
            case 'r':
                if (!pause) {
                    reiniciarJuego();
                }
                break;
        }
    })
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