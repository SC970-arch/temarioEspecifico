    // 06. CORTINILLA DE ESTUDIO
    const cortinilla = document.getElementById('cortinilla-estudio');
    const barraCortinilla = document.getElementById('barra-arrastre-cortinilla');
    const btnCerrarCortinilla = document.getElementById('btn-cerrar-cortinilla');

    if (cortinilla && barraCortinilla) {
        let arrastrandoCortina = false;
        let inicioPunteroX = 0;
        let inicioPunteroY = 0;
        let posInicialLeft = 0;
        let posInicialTop = 0;

        if (btnCerrarCortinilla) {
            btnCerrarCortinilla.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                cortinilla.classList.remove('activa');
            });
        }

        const obtenerZoomActivo = () => {
            const visible = obtenerContenedorCapa(capaActiva);
            return parseFloat(visible?.style.zoom) || 1;
        };

        const iniciarArrastre = (clientX, clientY) => {
            arrastrandoCortina = true;
            inicioPunteroX = clientX;
            inicioPunteroY = clientY;
            posInicialLeft = cortinilla.offsetLeft;
            posInicialTop = cortinilla.offsetTop;
        };

        const moverCortina = (clientX, clientY) => {
            if (!arrastrandoCortina) return;
            const factorZoom = obtenerZoomActivo();
            const deltaX = (clientX - inicioPunteroX) / factorZoom;
            const deltaY = (clientY - inicioPunteroY) / factorZoom;

            cortinilla.style.left = (posInicialLeft + deltaX) + 'px';
            cortinilla.style.top = Math.max(0, posInicialTop + deltaY) + 'px';
        };

        barraCortinilla.addEventListener('mousedown', (e) => {
            if (e.target.id === 'btn-cerrar-cortinilla') return;
            e.preventDefault();
            e.stopPropagation();
            iniciarArrastre(e.clientX, e.clientY);
        });

        document.addEventListener('mousemove', (e) => {
            if (!arrastrandoCortina) return;
            e.preventDefault();
            moverCortina(e.clientX, e.clientY);
        });

        document.addEventListener('mouseup', () => {
            arrastrandoCortina = false;
        });

        barraCortinilla.addEventListener('touchstart', (e) => {
            if (e.target.id === 'btn-cerrar-cortinilla' || e.touches.length > 1) return;
            e.preventDefault();
            e.stopPropagation();
            iniciarArrastre(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: false });

        document.addEventListener('touchmove', (e) => {
            if (!arrastrandoCortina || e.touches.length > 1) return;
            e.preventDefault();
            moverCortina(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: false });

        document.addEventListener('touchend', () => {
            arrastrandoCortina = false;
        });

        const tiradorCortina = document.getElementById('tirador-redimensionar-cortinilla');
        let redimensionandoCortina = false;
        let anchoInicialCortina = 0;
        let altoInicialCortina = 0;

        const iniciarRedimension = (clientX, clientY) => {
            redimensionandoCortina = true;
            inicioPunteroX = clientX;
            inicioPunteroY = clientY;
            anchoInicialCortina = cortinilla.offsetWidth;
            altoInicialCortina = cortinilla.offsetHeight;
        };

        const aplicarRedimension = (clientX, clientY) => {
            if (!redimensionandoCortina) return;
            const factorZoom = obtenerZoomActivo();
            const deltaX = (clientX - inicioPunteroX) / factorZoom;
            const deltaY = (clientY - inicioPunteroY) / factorZoom;

            cortinilla.style.width = Math.max(140, anchoInicialCortina + deltaX) + 'px';
            cortinilla.style.height = Math.max(50, altoInicialCortina + deltaY) + 'px';
        };

        if (tiradorCortina) {
            tiradorCortina.addEventListener('mousedown', (e) => {
                e.preventDefault();
                e.stopPropagation();
                iniciarRedimension(e.clientX, e.clientY);
            });

            tiradorCortina.addEventListener('touchstart', (e) => {
                if (e.touches.length > 1) return;
                e.preventDefault();
                e.stopPropagation();
                iniciarRedimension(e.touches[0].clientX, e.touches[0].clientY);
            }, { passive: false });
        }

        document.addEventListener('mousemove', (e) => {
            if (!redimensionandoCortina) return;
            e.preventDefault();
            aplicarRedimension(e.clientX, e.clientY);
        });

        document.addEventListener('touchmove', (e) => {
            if (!redimensionandoCortina || e.touches.length > 1) return;
            e.preventDefault();
            aplicarRedimension(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: false });

        document.addEventListener('mouseup', () => { redimensionandoCortina = false; });
        document.addEventListener('touchend', () => { redimensionandoCortina = false; });
    }