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
    let tiempoRecord = null;
    let estrellasRecogidas = 0;
    let numeroNivel = 0;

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

document.addEventListener('DOMContentLoaded', function() {
   
    const velocidad = 3.5; // Aplicar a los elementos que aparezcan lentos
    const contenedorJuego = document.getElementById('contenedorJuego');
    const boton = document.getElementById('botonJuego');
    const pantallaPausa = document.getElementById('pantallaPausa');
    const botonMenu = document.getElementById('botonMenu');
    const botonReanudar = document.getElementById('botonReanudar');
    const botonReiniciar = document.getElementById('botonReiniciar');
    const divNiveles = document.getElementById('niveles');
    const niveles = document.querySelectorAll('a');
    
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

    boton.addEventListener('click', function() {
        establecerNiveles();
        const encabezadoPausa = pantallaPausa.querySelector('h1');
        niveles.forEach(nivel => {
            nivel.addEventListener('click', function() {
                const niveles = new Niveles();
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
                estructuraNivel = niveles.getEstructura(nivel.dataset.nombre);
                crearEstructura();
                intentoActual = 1;
                intentos.textContent = 'Intento ' + intentoActual;
                comenzarJuego();
            })
        })
    })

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
            estadoVisible = !(elemento.posicion > 300 || elemento.posicion <= -50 && elemento.nombre != 'bandera') ? true : false;
            elemento.visible = estadoVisible;
            temp.push(elemento);
            if (estadoVisible) {
                contenedorJuego.append(imagen);
            }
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
                    if (estadoVisible) {
                        contenedorJuego.append(bloqueEncima);
                    }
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
                if (estadoVisible) {
                    contenedorJuego.append(divTopBloque);
                }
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
                    if (estadoVisible) {
                        contenedorJuego.append(divBottomBloque);
                    }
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
                if (estadoVisible) {
                    contenedorJuego.append(elementoNuevo);
                }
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
                if (estadoVisible) {
                    contenedorJuego.append(elementoNuevo);
                }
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
            contenedorJuego.removeChild(estrella);
        });
        // contenedorJuego.removeChild(elementosPillados.bandera);
    }

    botonMenu.addEventListener('click', function() {
        pantallaPausa.style.display = 'none';
        pause = false;
        quitarElementos();
        pararIntervalos();
        // guardarDatos(numeroNivel, tiempoRecord, 0, estrellasRecogidas, intentoActual);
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
        }, 999);
    }

    //Funcionamiento juego
    function arrancarJuego() {
        pantallaActual = 'Juego';
        actualizarTiempo();

        elementosPillados.bloques = Array.from(document.querySelectorAll('.bloque'));
        elementosPillados.topBloques = Array.from(document.querySelectorAll('.bloqueTop'));
        elementosPillados.bottomBloques = Array.from(document.querySelectorAll('.bloqueBottom'));
        elementosPillados.zarzas = Array.from(document.querySelectorAll('.zarzas'));
        elementosPillados.letreros = Array.from(document.querySelectorAll('.letrero'));
        elementosPillados.espejos = Array.from(document.querySelectorAll('.espejo'));
        elementosPillados.bayas = Array.from(document.querySelectorAll('.baya'));
        elementosPillados.trampolines = Array.from(document.querySelectorAll('.trampolin'));
        elementosPillados.estrellas = Array.from(document.querySelectorAll('.estrella'));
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

        // Antes movías +0,01 por cada milisegundo. Ahora es lo mismo * 16 (cada FPS)
        posicionFondo += 0.01 * deltaTime * 16;
        posicionSuelo -= 0.5 * deltaTime * 5;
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

            if (estructuraNivel[i].posicion <= 300 && estructuraNivel[i].posicion > -10) {
                if (!estructuraNivel[i].visible) {
                    agregarElemento(estructuraNivel[i]);
                    estructuraNivel[i].visible = true;
                }
            } else {
                if (estructuraNivel[i].visible) {
                    eliminarElemento();
                    estructuraNivel[i].visible = false;
                }
            }
            if (estructuraNivel[i].visible){
                switch (estructuraNivel[i].nombre) {
                    case 'zarzas':
                        elementosPillados.zarzas[iteraciones[0]].style.left = estructuraNivel[i].posicion + 'rem';
                        // eliminarElemento(i, elementosPillados.zarzas[iteraciones[0]], iteraciones[0]);
                        iteraciones[0]++;
                        break;
                    case 'bloque':
                        elementosPillados.bloques[iteraciones[1]].style.left = estructuraNivel[i].posicion + 'rem';
                        // eliminarElemento(i, elementosPillados.bloques[iteraciones[1]], iteraciones[1]);
                        iteraciones[1]++;
                        break;
                    case 'bloqueTop':
                        elementosPillados.topBloques[iteraciones[2]].style.left = estructuraNivel[i].posicion + 'rem';
                        // eliminarElemento(i, elementosPillados.topBloques[iteraciones[2]], iteraciones[2]);
                        iteraciones[2]++;
                        break;
                    case 'bloqueBottom':
                        elementosPillados.bottomBloques[iteraciones[3]].style.left = estructuraNivel[i].posicion + 'rem';
                        // eliminarElemento(i, elementosPillados.bottomBloques[iteraciones[3]], iteraciones[3]);
                        iteraciones[3]++;
                        break;
                    case 'espejo':
                        elementosPillados.espejos[iteraciones[4]].style.left = estructuraNivel[i].posicion + 'rem';

                        iteraciones[4]++;
                        break;
                    case 'letrero':
                        elementosPillados.letreros[iteraciones[5]].style.left = estructuraNivel[i].posicion + 'rem';
                        
                        iteraciones[5]++;
                        break;
                    case 'baya':
                        elementosPillados.bayas[iteraciones[6]].style.left = estructuraNivel[i].posicion + 'rem';

                        iteraciones[6]++;
                        break;
                    case 'trampolin':
                        elementosPillados.trampolines[iteraciones[7]].style.left = estructuraNivel[i].posicion + 'rem';
                        
                        iteraciones[7]++;
                        break;
                    case 'estrella':
                        elementosPillados.estrellas[iteraciones[8]].style.left = estructuraNivel[i].posicion + 'rem';

                        iteraciones[8]++;
                        break;
                    case 'bandera':
                        // elementosPillados.bandera.style.left = estructuraNivel[i].posicion + 'rem';
                        break;
                }
            }
        }
    }

    function eliminarElemento(elemento) {
        let listaElementos;
        // contenedorJuego.removeChild(elemento);
        switch (elemento.classList[0]) {
            case 'zarzas':
                listaElementos = elementosPillados.zarzas;
                break;
            case 'bloque':
                listaElementos = elementosPillados.bloques;
                break;
            case 'bloqueTop':
                listaElementos = elementosPillados.topBloques;
                break;
            case 'bloqueBottom':
                listaElementos = elementosPillados.bottomBloques;
                break;
            case 'espejo':
                listaElementos = elementosPillados.espejos;
                break;
            case 'letrero':
                listaElementos = elementosPillados.letreros;
                break;
            case 'baya':
                listaElementos = elementosPillados.bayas;
                break;
            case 'trampolin':
                listaElementos = elementosPillados.trampolines;
                break;
            case 'estrella':
                listaElementos = elementosPillados.estrellas;
                break;
        }
        if (listaElementos) {
            let posicion = listaElementos.indexOf(elemento);
            if (posicion != -1) {
                let posicionArray = 0;

                for (let i = 0; i < posicion; i++) {
                    if (estructuraNivel[i].nombre == elemento.nombre &&
                        estructuraNivel[i].visible) {
                        posicionArray++;
                    }
                }

                lista[posicionArray].remove();
                lista.splice(posicionArray, 1);
            }
        }
    }

    function agregarElemento(elemento) {
        if (elemento.nombre != 'bloqueTop' && elemento.nombre != 'bloqueBottom') {
            let elementoNuevo = document.createElement('img');
            elementoNuevo.classList.add(elemento.nombre);
            elementoNuevo.src = asignarImagen(elemento);
            elementoNuevo.style.left = elemento.posicion + 'rem';
            elementoNuevo.style.bottom = (elemento?.posicionBottom) ? elemento.posicionBottom + 'rem' : 5 + 'rem';
            if (elemento.nombre === 'letrero') {
                elementoNuevo.dataset.modo = elemento.modoOso;
            }
            switch (elemento.nombre) {
                case 'zarzas':
                    elementosPillados.zarzas.push(elementoNuevo);
                    break;
                case 'bloque':
                    elementosPillados.bloques.push(elementoNuevo);
                    break;
                case 'espejo':
                    elementosPillados.espejos.push(elementoNuevo);
                    break;
                case 'letrero':
                    elementosPillados.letreros.push(elementoNuevo);
                    break;
                case 'baya':
                    elementosPillados.bayas.push(elementoNuevo);
                    break;
                case 'trampolin':
                    elementosPillados.trampolines.push(elementoNuevo);
                    break;
                case 'estrella':
                    elementosPillados.estrellas.push(elementoNuevo);
                    break;
            }
            contenedorJuego.append(elementoNuevo);
        } else {
            let elementoNuevo = document.createElement('div');
            elementoNuevo.classList.add(elemento.nombre);
            elementoNuevo.style.left = elemento.posicion + 'rem';
            elementoNuevo.style.bottom = elemento.posicionBottom + 'rem';
            if (elemento.nombre === 'bloqueTop') {
                elementosPillados.topBloques.push(elementoNuevo);
            } else {
                elementosPillados.bottomBloques.push(elementoNuevo);
            }
            contenedorJuego.append(elementoNuevo);
        }
    }

    function reiniciarJuego() {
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
                    pantallaPausa.style.display = 'flex';
                    pause = true;
                    console.log(estructuraNivel);
                } else if (pause && pantallaActual === 'Juego'){
                    pantallaPausa.style.display = 'none';
                    pause = false;
                    pararIntervalos();
                    // guardarDatos(numeroNivel, tiempoRecord, 0, estrellasRecogidas, intentoActual);
                    establecerNiveles();
                    quitarElementos();
                } else {
                    establecerMenu();
                }
                break;
            case ' ':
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