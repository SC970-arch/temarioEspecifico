// =========================================================
    // 14. ÓRBITA 3D Y VISTA EXPLOSIVA DE ESTRATOS (ACELERADA POR GPU)
    // =========================================================
    let orbitando3D = false;
    let arrastrandoPan3D = false;
    let orbitaInicioX = 0;
    let orbitaInicioY = 0;
    let rotXActual = 0;
    let rotZActual = 0;
    let pan3DX = 0;
    let pan3DY = 0;
    let zoom3D = 0.45; // Escala inicial panorámica para abarcar los estratos
    let modoEstratosActivo = false;
    let frame3DPendiente = false;

    let escenario3D = document.getElementById('escenario-3d');
    if (!escenario3D) {
        escenario3D = document.createElement('div');
        escenario3D.id = 'escenario-3d';
        const p1 = document.getElementById('principal');
        if (p1 && p1.parentNode) {
            p1.parentNode.insertBefore(escenario3D, p1);
            escenario3D.appendChild(p1);
            document.querySelectorAll('.capa-temario').forEach(c => escenario3D.appendChild(c));
        }
    }

    if (menuContextual && !document.getElementById('ctx-estratos-3d')) {
        const btnEstratos = document.createElement('button');
        btnEstratos.type = 'button';
        btnEstratos.id = 'ctx-estratos-3d';
        btnEstratos.textContent = '📚 Ver todas las capas en 3D (Alt+E)';
        menuContextual.appendChild(btnEstratos);

        btnEstratos.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            cerrarMenuContextual();
            alternarModoEstratos3D();
        });
    }

    function solicitarRender3D() {
        if (frame3DPendiente) return;
        frame3DPendiente = true;
        requestAnimationFrame(() => {
            frame3DPendiente = false;
            renderizarTransformacion3D();
        });
    }

    function renderizarTransformacion3D() {
        if (modoEstratosActivo) {
            // Todo se ejecuta en una sola matriz GPU sin tocar el scroll del navegador
            escenario3D.style.transformOrigin = '50vw 45vh';
            escenario3D.style.transform = `translate3d(${pan3DX.toFixed(1)}px, ${pan3DY.toFixed(1)}px, 0px) scale(${zoom3D.toFixed(3)}) rotateX(${rotXActual.toFixed(1)}deg) rotateZ(${rotZActual.toFixed(1)}deg)`;
            return;
        }

        const capaVisible = obtenerContenedorCapa(capaActiva);
        if (!capaVisible) return;

        if (Math.abs(rotXActual) < 0.5 && Math.abs(rotZActual) < 0.5) {
            rotXActual = 0;
            rotZActual = 0;
            capaVisible.style.transform = '';
            capaVisible.classList.remove('lienzo-3d-activo');
            return;
        }

        const centroX = window.scrollX + (window.innerWidth / 2);
        const centroY = window.scrollY + (window.innerHeight / 2);
        const zoomF = parseFloat(capaVisible.style.zoom) || 1;

        capaVisible.style.transformOrigin = `${centroX / zoomF}px ${centroY / zoomF}px`;
        capaVisible.style.transform = `rotateX(${rotXActual.toFixed(1)}deg) rotateZ(${rotZActual.toFixed(1)}deg)`;
        capaVisible.classList.add('lienzo-3d-activo');
    }

    function activarModoEstratos3D() {
        modoEstratosActivo = true;
        document.body.classList.add('modo-estratos-3d');

        // Reseteamos zoom 2D individual para evitar doble escalado borroso en GPU
        const todasLasCapas = [
            document.getElementById('principal'),
            ...Array.from(document.querySelectorAll('.capa-temario'))
        ].filter(Boolean);

        todasLasCapas.forEach((capa, idx) => {
            capa.style.zoom = '1';
            capa.style.display = 'block';
            const alturaZ = (todasLasCapas.length - 1 - idx) * 260;
            capa.style.transform = `translate3d(0px, 0px, ${alturaZ}px)`;
        });

        rotXActual = 48;
        rotZActual = -24;
        pan3DX = 120;
        pan3DY = 80;
        zoom3D = 0.42;
        solicitarRender3D();
    }

    function desactivarModoEstratos3D() {
        if (!modoEstratosActivo) return;
        modoEstratosActivo = false;
        document.body.classList.remove('modo-estratos-3d');
        escenario3D.style.transform = '';

        const cont1 = document.getElementById('principal');
        if (cont1) {
            cont1.style.transform = '';
            cont1.style.zoom = obtenerMemoriaCapa(1).zoom;
            cont1.style.display = (capaActiva === 1) ? 'block' : 'none';
        }

        document.querySelectorAll('.capa-temario').forEach(c => {
            const n = parseInt(c.getAttribute('data-capa'), 10);
            c.style.transform = '';
            c.style.zoom = obtenerMemoriaCapa(n).zoom;
            c.style.display = (n === capaActiva) ? 'block' : 'none';
        });
    }

    function alternarModoEstratos3D() {
        if (modoEstratosActivo) {
            desactivarModoEstratos3D();
            resetearVistaCenital();
        } else {
            activarModoEstratos3D();
        }
    }

    function resetearVistaCenital() {
        desactivarModoEstratos3D();
        rotXActual = 0;
        rotZActual = 0;
        if (escenario3D) escenario3D.style.transform = '';
        document.querySelectorAll('#principal, .capa-temario').forEach(c => {
            c.style.transform = '';
            c.classList.remove('lienzo-3d-activo');
        });
    }

    // Control de ratón: Shift+arrastrar = Órbita 3D | Arrastrar normal en modo estratos = Desplazar plano GPU
    document.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;

        if (e.shiftKey) {
            e.preventDefault();
            e.stopPropagation();
            orbitando3D = true;
            orbitaInicioX = e.clientX;
            orbitaInicioY = e.clientY;
            document.body.style.cursor = 'all-scroll';
            return;
        }

        if (modoEstratosActivo && !e.target.closest('#menu-contextual-rapido, #ventana-flotante-rapida, #cortinilla-estudio')) {
            e.preventDefault();
            e.stopPropagation();
            arrastrandoPan3D = true;
            orbitaInicioX = e.clientX;
            orbitaInicioY = e.clientY;
            document.body.style.cursor = 'grabbing';
        }
    }, true);

    document.addEventListener('mousemove', (e) => {
        if (orbitando3D) {
            e.preventDefault();
            const deltaX = e.clientX - orbitaInicioX;
            const deltaY = e.clientY - orbitaInicioY;
            orbitaInicioX = e.clientX;
            orbitaInicioY = e.clientY;

            rotXActual = Math.max(5, Math.min(72, rotXActual - deltaY * 0.18));
            rotZActual = (rotZActual + deltaX * 0.18) % 360;
            solicitarRender3D();
            return;
        }

        if (arrastrandoPan3D) {
            e.preventDefault();
            const deltaX = e.clientX - orbitaInicioX;
            const deltaY = e.clientY - orbitaInicioY;
            orbitaInicioX = e.clientX;
            orbitaInicioY = e.clientY;

            pan3DX += deltaX;
            pan3DY += deltaY;
            solicitarRender3D();
        }
    });

    document.addEventListener('mouseup', () => {
        if (orbitando3D || arrastrandoPan3D) {
            orbitando3D = false;
            arrastrandoPan3D = false;
            document.body.style.cursor = '';
        }
    });

// Rueda del ratón en modo estratos 3D: zoom dirigido exactamente hacia el cursor
    window.addEventListener('wheel', (e) => {
        if (!modoEstratosActivo) return;
        e.preventDefault();
        e.stopPropagation();

        const zoomAnterior = zoom3D;
        const factor = e.deltaY < 0 ? 1.09 : 0.91;
        const nuevoZoom = Math.min(1.6, Math.max(0.12, zoomAnterior * factor));
        if (nuevoZoom === zoomAnterior) return;

        const ratio = nuevoZoom / zoomAnterior;

        // Origen de transformación en píxeles de pantalla (coincide con 50vw 45vh)
        const origenX = window.innerWidth * 0.5 + pan3DX;
        const origenY = window.innerHeight * 0.45 + pan3DY;

        // Vector desde el origen de escala hasta el cursor
        const vx = e.clientX - origenX;
        const vy = e.clientY - origenY;

        // Compensamos la traslación para que el punto bajo el cursor no se desplace
        pan3DX -= vx * (ratio - 1);
        pan3DY -= vy * (ratio - 1);
        zoom3D = nuevoZoom;

        solicitarRender3D();
    }, { passive: false, capture: true });

    window.addEventListener('keydown', (e) => {
        if (e.altKey && (e.key === 'e' || e.key === 'E' || e.code === 'KeyE')) {
            e.preventDefault();
            alternarModoEstratos3D();
        }
        if (e.altKey && (e.key === 'r' || e.key === 'R' || e.code === 'KeyR')) {
            e.preventDefault();
            resetearVistaCenital();
        }
    });