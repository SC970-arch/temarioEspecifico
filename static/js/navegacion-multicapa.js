 // 13. MENÚ CONTEXTUAL DINÁMICO CON BUSCADOR Y ACORDEÓN POR CAPA (1..8)
    const menuContextual = document.getElementById('menu-contextual-rapido');
    const ctxCortinilla = document.getElementById('ctx-cortinilla');

    if (menuContextual && !document.getElementById('bloque-selector-capas-ctx')) {
        const bloqueCapas = document.createElement('div');
        bloqueCapas.id = 'bloque-selector-capas-ctx';
        bloqueCapas.style.cssText = 'padding: 4px; border-bottom: 1px solid #334155; margin-bottom: 4px; display: flex; flex-direction: column; gap: 4px;';

        bloqueCapas.innerHTML = `
            <input type="text" id="buscador-capas-ctx" placeholder="🔍 Capa o nº de tema (ej: 32, 45)..." 
                   style="width: 100%; background: #1e293b; color: #f8fafc; border: 1px solid #475569; border-radius: 4px; padding: 5px 8px; font-size: 12px; outline: none; box-sizing: border-box;">
            <div id="lista-destinos-ctx" style="display: flex; flex-direction: column; gap: 2px; max-height: 260px; overflow-y: auto;">
                <button type="button" class="btn-salto-ctx" data-capa="1">🗺️ Capa 1: Esquema Base</button>
            </div>
        `;

        menuContextual.insertBefore(bloqueCapas, menuContextual.firstChild);

        const listaDestinos = bloqueCapas.querySelector('#lista-destinos-ctx');

        // Agrupamos cada capa en su propio bloque acordeón
        document.querySelectorAll('.capa-temario').forEach(contCapa => {
            const numCapa = contCapa.getAttribute('data-capa');
            const tituloCapa = contCapa.getAttribute('data-titulo') || `Capa ${numCapa}`;

            const grupoCapa = document.createElement('div');
            grupoCapa.className = 'grupo-capa-ctx';
            grupoCapa.setAttribute('data-capa', numCapa);
            grupoCapa.style.cssText = 'display: flex; flex-direction: column; gap: 1px;';

            const filaCabecera = document.createElement('div');
            filaCabecera.style.cssText = 'display: flex; align-items: center; gap: 2px;';

            const btnToggleGrupo = document.createElement('button');
            btnToggleGrupo.type = 'button';
            btnToggleGrupo.className = 'btn-acordeon-ctx';
            btnToggleGrupo.title = 'Desplegar/plegar temas de esta capa';
            btnToggleGrupo.style.cssText = 'padding: 6px 7px !important; font-size: 11px !important; flex-shrink: 0; color: #94a3b8 !important;';
            btnToggleGrupo.textContent = '▸';

            const btnCapa = document.createElement('button');
            btnCapa.type = 'button';
            btnCapa.className = 'btn-salto-ctx';
            btnCapa.setAttribute('data-capa', numCapa);
            btnCapa.style.cssText = 'flex: 1; padding-left: 6px !important;';
            btnCapa.textContent = '📐 ' + tituloCapa;

            filaCabecera.appendChild(btnToggleGrupo);
            filaCabecera.appendChild(btnCapa);
            grupoCapa.appendChild(filaCabecera);

            const subListaTemas = document.createElement('div');
            subListaTemas.className = 'sublista-temas-ctx';
            subListaTemas.style.cssText = 'display: none; flex-direction: column; gap: 1px; padding-left: 14px; border-left: 1px solid #334155; margin-left: 10px;';

            contCapa.querySelectorAll('h2').forEach(h2 => {
                const idTema = h2.id;
                const tituloLimpio = h2.childNodes[0]?.textContent?.trim() || h2.textContent.trim();
                if (idTema && tituloLimpio) {
                    const btnTema = document.createElement('button');
                    btnTema.type = 'button';
                    btnTema.className = 'btn-salto-ctx item-tema-ctx';
                    btnTema.setAttribute('data-capa', numCapa);
                    btnTema.setAttribute('data-destino', idTema);
                    btnTema.style.cssText = 'font-size: 11.5px !important; padding: 5px 8px !important;';
                    btnTema.textContent = '↳ ' + tituloLimpio.substring(0, 34);
                    subListaTemas.appendChild(btnTema);
                }
            });

            btnToggleGrupo.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const abierto = subListaTemas.style.display === 'flex';
                subListaTemas.style.display = abierto ? 'none' : 'flex';
                btnToggleGrupo.textContent = abierto ? '▸' : '▾';
            });

            grupoCapa.appendChild(subListaTemas);
            listaDestinos.appendChild(grupoCapa);
        });

        const inputBuscador = document.getElementById('buscador-capas-ctx');
        inputBuscador.addEventListener('pointerdown', e => e.stopPropagation());
        inputBuscador.addEventListener('mousedown', e => e.stopPropagation());
        inputBuscador.addEventListener('click', e => e.stopPropagation());

        inputBuscador.addEventListener('input', (e) => {
            const q = e.target.value.toLowerCase().trim();

            listaDestinos.querySelectorAll('.grupo-capa-ctx').forEach(grupo => {
                const btnCapa = grupo.querySelector('.fila-cabecera .btn-salto-ctx') || grupo.querySelector('.btn-salto-ctx');
                const btnFlecha = grupo.querySelector('.btn-acordeon-ctx');
                const subLista = grupo.querySelector('.sublista-temas-ctx');
                const temas = Array.from(subLista.querySelectorAll('.item-tema-ctx'));

                if (!q) {
                    grupo.style.display = 'flex';
                    subLista.style.display = 'none';
                    if (btnFlecha) btnFlecha.textContent = '▸';
                    temas.forEach(t => t.style.setProperty('display', 'flex', 'important'));
                } else {
                    const coincideCapa = btnCapa.textContent.toLowerCase().includes(q);
                    let algunTemaCoincide = false;

                    temas.forEach(t => {
                        const match = t.textContent.toLowerCase().includes(q) || (t.getAttribute('data-destino') || '').toLowerCase().includes(q);
                        if (match || coincideCapa) {
                            t.style.setProperty('display', 'flex', 'important');
                            if (match) algunTemaCoincide = true;
                        } else {
                            t.style.setProperty('display', 'none', 'important');
                        }
                    });

                    if (coincideCapa || algunTemaCoincide) {
                        grupo.style.display = 'flex';
                        subLista.style.display = 'flex';
                        if (btnFlecha) btnFlecha.textContent = '▾';
                    } else {
                        grupo.style.display = 'none';
                    }
                }
            });
        });

        inputBuscador.addEventListener('keydown', (e) => {
            e.stopPropagation();
            if (e.key === 'Enter') {
                e.preventDefault();
                const primerTema = Array.from(listaDestinos.querySelectorAll('.item-tema-ctx')).find(b => b.style.display !== 'none' && b.closest('.sublista-temas-ctx')?.style.display !== 'none');
                const primerCapa = Array.from(listaDestinos.querySelectorAll('.btn-salto-ctx:not(.item-tema-ctx)')).find(b => b.closest('.grupo-capa-ctx')?.style.display !== 'none' || b.dataset.capa === '1');
                if (primerTema) primerTema.click();
                else if (primerCapa) primerCapa.click();
            }
        });
    }

    function cambiarACapa(numeroCapa, idDestino = null) {
        desactivarModoEstratos3D();
        const saliente = obtenerContenedorCapa(capaActiva);
        const entrante = obtenerContenedorCapa(numeroCapa);
        if (!entrante) return;

        if (saliente) {
            memoriaCapas[capaActiva] = {
                x: window.scrollX,
                y: window.scrollY,
                zoom: parseFloat(saliente.style.zoom) || 1
            };
        }

        const cont1 = document.getElementById('principal');
        if (cont1) cont1.style.display = (numeroCapa === 1) ? 'block' : 'none';

        document.querySelectorAll('.capa-temario').forEach(c => {
            const n = parseInt(c.getAttribute('data-capa'), 10);
            c.style.display = (n === numeroCapa) ? 'block' : 'none';
        });

        capaActiva = numeroCapa;
        const mem = obtenerMemoriaCapa(capaActiva);
        escalaActual = mem.zoom;
        entrante.style.zoom = escalaActual;

        document.querySelectorAll('.btn-salto-ctx').forEach(b => {
            const c = parseInt(b.getAttribute('data-capa'), 10);
            const esPrincipal = !b.classList.contains('item-tema-ctx');
            b.style.background = (esPrincipal && c === capaActiva) ? '#0369a1' : '';
        });

        if (idDestino) {
            const objetivo = document.getElementById('lamina-' + idDestino) || document.getElementById(idDestino);
            if (objetivo) {
                const rect = objetivo.getBoundingClientRect();
                window.scrollTo({
                    left: Math.max(0, (window.scrollX + rect.left) - 40),
                    top: Math.max(0, (window.scrollY + rect.top) - 40),
                    behavior: 'smooth'
                });
                objetivo.classList.remove('tarjeta-enfocada');
                void objetivo.offsetWidth;
                objetivo.classList.add('tarjeta-enfocada');
                return;
            }
        }

        window.scrollTo({
            left: mem.x,
            top: mem.y,
            behavior: 'instant'
        });
    }

    document.body.addEventListener('click', (e) => {
        const btnCtx = e.target.closest('.btn-salto-ctx');
        if (btnCtx) {
            e.preventDefault();
            e.stopPropagation();
            const c = parseInt(btnCtx.getAttribute('data-capa'), 10) || 1;
            const dest = btnCtx.getAttribute('data-destino');
            cerrarMenuContextual();
            cambiarACapa(c, dest);
            return;
        }

        const btnTexto = e.target.closest('.btn-salto-capa, .btn-portal');
        if (btnTexto) {
            e.preventDefault();
            e.stopPropagation();
            const c = parseInt(btnTexto.getAttribute('data-ir-capa'), 10) || 1;
            const dest = btnTexto.getAttribute('data-destino');
            cambiarACapa(c, dest);
        }
    });

    function abrirMenuContextual(x, y) {
        if (!menuContextual) return;
        menuContextual.classList.add('activo');

        const inputBuscador = document.getElementById('buscador-capas-ctx');
        if (inputBuscador) {
            inputBuscador.value = '';
            inputBuscador.dispatchEvent(new Event('input'));
        }

        const anchoMenu = menuContextual.offsetWidth || 230;
        const altoMenu = menuContextual.offsetHeight || 260;
        const posX = Math.min(x, window.innerWidth - anchoMenu - 10);
        const posY = Math.min(y, window.innerHeight - altoMenu - 10);

        menuContextual.style.left = Math.max(10, posX) + 'px';
        menuContextual.style.top = Math.max(10, posY) + 'px';
    }

    function cerrarMenuContextual() {
        if (menuContextual) {
            menuContextual.classList.remove('activo');
        }
    }

    document.body.addEventListener('contextmenu', (e) => {
        if (e.target.closest('.card, .columna-lamina, #globo-formato-seleccion, #ventana-flotante-rapida, #cortinilla-estudio, #menu-contextual-rapido')) {
            return;
        }
        e.preventDefault();
        abrirMenuContextual(e.clientX, e.clientY);
    });

    let timerMenuFondo = null;
    let fondoInicioX = 0;
    let fondoInicioY = 0;

    document.body.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1 || e.target.closest('.card, .columna-lamina, h1, h2, h3, p, a, button, #globo-formato-seleccion, #ventana-flotante-rapida, #cortinilla-estudio, #menu-contextual-rapido')) {
            clearTimeout(timerMenuFondo);
            return;
        }
        fondoInicioX = e.touches[0].clientX;
        fondoInicioY = e.touches[0].clientY;

        timerMenuFondo = setTimeout(() => {
            if (navigator.vibrate) navigator.vibrate(35);
            abrirMenuContextual(fondoInicioX, fondoInicioY);
        }, 420);
    }, { passive: true });

    document.body.addEventListener('touchmove', (e) => {
        if (!timerMenuFondo) return;
        if (e.touches.length > 1 || Math.abs(e.touches[0].clientX - fondoInicioX) > 8 || Math.abs(e.touches[0].clientY - fondoInicioY) > 8) {
            clearTimeout(timerMenuFondo);
            timerMenuFondo = null;
        }
    }, { passive: true });

    document.body.addEventListener('touchend', () => { clearTimeout(timerMenuFondo); timerMenuFondo = null; });
    document.body.addEventListener('touchcancel', () => { clearTimeout(timerMenuFondo); timerMenuFondo = null; });

    document.addEventListener('pointerdown', (e) => {
        if (menuContextual && menuContextual.classList.contains('activo') && !e.target.closest('#menu-contextual-rapido')) {
            cerrarMenuContextual();
        }
    });

    if (ctxCortinilla) {
        ctxCortinilla.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            cerrarMenuContextual();
            if (!cortinilla) return;

            const vaAAbrirse = !cortinilla.classList.contains('activa');
            cortinilla.classList.toggle('activa');

            if (vaAAbrirse) {
                const capaVisible = obtenerContenedorCapa(capaActiva);
                const zoomActual = parseFloat(capaVisible?.style.zoom) || 1;
                const vv = window.visualViewport;
                const anchoVis = vv ? vv.width : window.innerWidth;
                const altoVis = vv ? vv.height : window.innerHeight;

                cortinilla.style.left = Math.max(10, (window.scrollX + (anchoVis - cortinilla.offsetWidth * zoomActual) / 2) / zoomActual) + 'px';
                cortinilla.style.top = Math.max(10, (window.scrollY + (altoVis - cortinilla.offsetHeight * zoomActual) / 2) / zoomActual) + 'px';
            }
        });
    }