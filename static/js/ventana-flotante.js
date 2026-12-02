    // 08. ENLACES Y VENTANA MODAL FLOTANTE
    const ventanaFlotante = document.getElementById('ventana-flotante-rapida');

    if (ventanaFlotante) {
        const btnCerrar = ventanaFlotante.querySelector('.btn-cerrar-flotante');
        if (btnCerrar) {
            btnCerrar.addEventListener('click', (e) => {
                e.preventDefault();
                ventanaFlotante.classList.remove('activa');
                const cont = document.getElementById('contenido-flotante-rapido');
                if (cont) cont.innerHTML = '';
            });
        }
    }

    // Soporte para los botones internos del temario (abrirModalConContenido) usando la ventana flotante
    window.abrirModalConContenido = function(idElemento) {
        const origen = document.getElementById(idElemento);
        const contFlotante = document.getElementById('contenido-flotante-rapido');
        const rutaMigas = document.getElementById('ruta-migas-flotante');
        if (!origen || !contFlotante || !ventanaFlotante) return;

        if (rutaMigas) rutaMigas.textContent = 'Ampliación Temario';
        contFlotante.innerHTML = '';
        const clon = origen.cloneNode(true);
        clon.style.display = 'block';
        contFlotante.appendChild(clon);

        ventanaFlotante.style.left = '50%';
        ventanaFlotante.style.top = '50%';
        ventanaFlotante.style.transform = 'translate(-50%, -50%)';
        ventanaFlotante.classList.add('activa');
    };

    document.body.addEventListener('click', (e) => {
        const enlace = e.target.closest('a');
        if (!enlace) return;

        const href = enlace.getAttribute('href');
        if (href && href.startsWith('#') && href.length > 1) {
            const idDestino = href.substring(1);
            const elementoDestino = document.getElementById(idDestino);

            if (elementoDestino) {
                e.preventDefault();

                let h1Actual = "", h2Actual = "", h3Actual = "";
                let cursor = elementoDestino.previousElementSibling || elementoDestino.parentElement;
                let saltos = 0;

                while (cursor && cursor !== mainContent && saltos < 50) {
                    if (cursor.matches) {
                        if (cursor.matches('h1') && !h1Actual) h1Actual = cursor.textContent;
                        if (cursor.matches('h2') && !h2Actual) h2Actual = cursor.textContent;
                        if (cursor.matches('h3') && !h3Actual) h3Actual = cursor.textContent;
                    }
                    cursor = cursor.previousElementSibling || cursor.parentElement;
                    saltos++;
                }

                if (elementoDestino.matches('h3')) h3Actual = elementoDestino.textContent;
                if (elementoDestino.matches('h2')) h2Actual = elementoDestino.textContent;
                if (elementoDestino.matches('h1')) h1Actual = elementoDestino.textContent;

                let migasTexto = [h1Actual, h2Actual, h3Actual].filter(Boolean);
                const contenedorRuta = document.getElementById('ruta-migas-flotante');
                if (contenedorRuta) {
                    contenedorRuta.textContent = migasTexto.length > 0 ? migasTexto.join(' ➔ ') : 'Ubicación general';
                }

                const contenedorFlotante = document.getElementById('contenido-flotante-rapido');
                if (contenedorFlotante) {
                    contenedorFlotante.innerHTML = '';
                    const clon = elementoDestino.cloneNode(true);
                    clon.classList.remove('parrafo-oculto', 'elemento-en-flotante', 'contenido-solo-modal');
                    clon.style.display = 'block';

                    clon.querySelectorAll('.parrafo-oculto, .titulo-colapsado, .contenido-solo-modal').forEach(el => {
                        el.classList.remove('parrafo-oculto', 'titulo-colapsado', 'contenido-solo-modal');
                        el.style.display = 'block';
                    });

                    contenedorFlotante.appendChild(clon);

                    if (ventanaFlotante) {
                        ventanaFlotante.style.left = '50%';
                        ventanaFlotante.style.top = '50%';
                        ventanaFlotante.style.transform = 'translate(-50%, -50%)';
                        ventanaFlotante.classList.add('activa');
                    }
                }
            }
        }
    });

    // 09. ARRASTRE DE VENTANA MODAL
    let estaArrastrando = false;
    let difX = 0, difY = 0;

    if (ventanaFlotante) {
        ventanaFlotante.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('btn-cerrar-flotante') || e.target.closest('#contenido-flotante-rapido')) return;
            estaArrastrando = true;
            const rect = ventanaFlotante.getBoundingClientRect();
            difX = e.clientX - rect.left;
            difY = e.clientY - rect.top;
            ventanaFlotante.style.transform = 'none';
            ventanaFlotante.style.left = rect.left + 'px';
            ventanaFlotante.style.top = rect.top + 'px';
        });
    }

    document.addEventListener('mousemove', (e) => {
        if (!estaArrastrando || !ventanaFlotante) return;
        e.preventDefault();
        let nuevaY = Math.max(0, e.clientY - difY);
        ventanaFlotante.style.left = (e.clientX - difX) + 'px';
        ventanaFlotante.style.top = nuevaY + 'px';
    });

    document.addEventListener('mouseup', () => { estaArrastrando = false; });
