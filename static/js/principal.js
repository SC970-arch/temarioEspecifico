// =========================================================
// 00. INICIALIZACIÓN
// =========================================================

document.addEventListener('DOMContentLoaded', () => {
    
    document.querySelectorAll('#caja-control-flotante-fija, #marco-botonera-ley, #botonera-control-ley, #panel-esquema-excel, #area-lectura-arbol, #btn-guardar-flotante-disco, #btn-toggle-lateral, #panel-lateral-deslizante, #ctx-examen').forEach(el => el.remove());

    const mainContent = document.getElementById('principal') || document.body;

// =========================================================
// 01. ESTADO GLOBAL
// =========================================================
    let capaActiva = 1;
    const memoriaCapas = {};

// =========================================================
// 02. MULTICAPA
// =========================================================

    function obtenerContenedorCapa(num) {
        return (num === 1) ? document.getElementById('principal') : document.getElementById('capa-' + num);
    }

    function obtenerMemoriaCapa(num) {
        if (!memoriaCapas[num]) {
            memoriaCapas[num] = { x: 0, y: 0, zoom: 1 };
        }
        return memoriaCapas[num];
    }
// =========================================================
// 03. CONSTRUCTOR DE MURALES
// =========================================================
    function construirMuralesTodasLasCapas() {
        const paletaRamas = ['branch-1', 'branch-2', 'branch-3', 'branch-4', 'branch-5'];

        document.querySelectorAll('.capa-temario').forEach(contCapa => {
            if (contCapa.dataset.muralConstruido === 'true') return;

            const mural = document.createElement('div');
            mural.className = 'mural-laminas';

            const hijos = Array.from(contCapa.children);
            let i = 0;
            while (i < hijos.length) {
                const el = hijos[i];
                if (el.tagName === 'H2') {
                    const lamina = document.createElement('article');
                    lamina.className = 'lamina-a2';
                    lamina.id = 'lamina-' + (el.id || `${contCapa.dataset.capa}-${i}`);

                    const btnVolver = document.createElement('button');
                    btnVolver.type = 'button';
                    btnVolver.className = 'btn-salto-capa';
                    btnVolver.setAttribute('data-ir-capa', '1');
                    btnVolver.textContent = '⬅ Volver a Esquema';
                    el.appendChild(btnVolver);

                    lamina.appendChild(el);

                    const sig = hijos[i + 1];
                    if (sig && (sig.classList.contains('c2') || sig.classList.contains('c3'))) {
                        const numCols = sig.classList.contains('c2') ? 2 : 3;

                        // 1. Cada H3 se convierte en columna estilo .tree-branch
                        const ramasH3 = [];
                        let ramaActual = null;

                        Array.from(sig.children).forEach(nodo => {
                            if (nodo.tagName === 'H3') {
                                const idxColor = ramasH3.length % paletaRamas.length;
                                ramaActual = document.createElement('div');
                                ramaActual.className = `tree-branch ${paletaRamas[idxColor]}`;
                                if (nodo.id) ramaActual.id = nodo.id;

                                const header = document.createElement('div');
                                header.className = 'branch-header';
                                header.innerHTML = nodo.innerHTML;
                                ramaActual.appendChild(header);

                                ramasH3.push(ramaActual);
                            } else if (ramaActual) {
                                ramaActual.appendChild(nodo);
                            }
                        });

                        // 2. Dentro de cada rama, H4 -> .card y H5/H6 -> .sub-block
                        ramasH3.forEach(rama => {
                            const header = rama.querySelector('.branch-header');
                            const contenidoRama = Array.from(rama.children).filter(c => c !== header);
                            rama.innerHTML = '';
                            rama.appendChild(header);

                            let cardActual = null;
                            let subBlockActual = null;

                            contenidoRama.forEach(nodo => {
                                if (nodo.tagName === 'H4') {
                                    subBlockActual = null;
                                    cardActual = document.createElement('div');
                                    cardActual.className = 'card';
                                    if (nodo.id) cardActual.id = nodo.id;
                                    cardActual.appendChild(nodo);
                                    rama.appendChild(cardActual);
                                } else if (nodo.tagName === 'H5' || nodo.tagName === 'H6') {
                                    if (!cardActual) {
                                        cardActual = document.createElement('div');
                                        cardActual.className = 'card';
                                        rama.appendChild(cardActual);
                                    }
                                    subBlockActual = document.createElement('div');
                                    subBlockActual.className = 'sub-block';
                                    if (nodo.id) subBlockActual.id = nodo.id;
                                    subBlockActual.appendChild(nodo);
                                    cardActual.appendChild(subBlockActual);
                                } else {
                                    if (!cardActual) {
                                        cardActual = document.createElement('div');
                                        cardActual.className = 'card';
                                        rama.appendChild(cardActual);
                                    }
                                    if (subBlockActual) {
                                        subBlockActual.appendChild(nodo);
                                    } else {
                                        cardActual.appendChild(nodo);
                                    }
                                }
                            });
                        });

                        // 3. Reparto en las 2 o 3 columnas de c2/c3
                        const gruposCols = Array.from({ length: numCols }, () => {
                            const col = document.createElement('div');
                            col.style.cssText = 'display: flex; flex-direction: column; gap: 10px;';
                            return col;
                        });

                        const porCol = Math.ceil(ramasH3.length / numCols);
                        ramasH3.forEach((rama, idx) => {
                            const colDestino = Math.min(numCols - 1, Math.floor(idx / porCol));
                            gruposCols[colDestino].appendChild(rama);
                        });

                        sig.innerHTML = '';
                        gruposCols.forEach(g => sig.appendChild(g));
                        lamina.appendChild(sig);
                        i += 2;
                    } else {
                        i++;
                    }

                    mural.appendChild(lamina);
                } else {
                    i++;
                }
            }

            // Conservamos los bloques modales ocultos al final de cada capa
            const modales = Array.from(contCapa.querySelectorAll('[id^="bloque-"], [id^="historia-visual-"], #tabla-cronologia-pac, #tema-29-40-pac-ocm'));
            contCapa.innerHTML = '';
            contCapa.appendChild(mural);
            modales.forEach(m => {
                m.style.display = 'none';
                contCapa.appendChild(m);
            });

            contCapa.dataset.muralConstruido = 'true';
        });
    }

    construirMuralesTodasLasCapas();

// =========================================================
// 04. GLOBO DE EDICIÓN
// =========================================================
    let bloqueEditandoActual = null;
    let tocandoMenu = false;

    let globo = document.getElementById('globo-formato-seleccion');
    if (!globo) {
        globo = document.createElement('div');
        globo.id = 'globo-formato-seleccion';
        globo.setAttribute('contenteditable', 'false');
        globo.innerHTML = `
            <button type="button" id="g-guardar" style="background:#22c55e; color:#fff;" title="Guardar en Drive (Ctrl + S)">💾</button>
            <button type="button" id="g-editar" style="background:#0284c7; color:#fff;" title="Editar texto">✏️</button>
            <button type="button" id="g-portal" style="background:#0ea5e9; color:#fff;" title="Coser portal entre capas">🚪</button>
            <button type="button" id="g-amarillo" style="background:#fef08a; color:#000;" title="Amarillo (Alt + 1)">🟡</button>
            <button type="button" id="g-gris" style="background:#e2e8f0; color:#0f172a;" title="Gris (Alt + 2)">⚪</button>
            <button type="button" id="g-negrita" style="background:#ffffff; color:#000000;" title="Negrita (Alt + 3)"><b>B</b></button>
            <button type="button" id="g-agrandar" style="background:#0284c7; color:#ffffff;" title="Aumentar (Alt + 5)">A+</button>
            <button type="button" id="g-achicar" style="background:#0369a1; color:#ffffff;" title="Disminuir (Alt + 6)">A-</button>
            <button type="button" id="g-limpiar" style="background:#475569; color:#ffffff;" title="Limpiar (Alt + 4)">🧹</button>
            <button type="button" id="g-deshacer" style="background:#64748b; color:#ffffff;" title="Deshacer (Ctrl + Z)">↩️</button>
            <button type="button" id="g-cerrar" style="background:#ef4444; color:#ffffff; font-size: 11px;" title="Cerrar">✕</button>
        `;
        document.body.appendChild(globo);
    }

    // BLINDAJE TÁCTIL
    globo.addEventListener('touchstart', (e) => {
        tocandoMenu = true;
        e.preventDefault();
        e.stopPropagation();
    }, { passive: false });

    globo.addEventListener('touchend', (e) => {
        e.stopPropagation();
        setTimeout(() => { tocandoMenu = false; }, 250);
    });

    globo.addEventListener('mousedown', (e) => {
        e.preventDefault();
        e.stopPropagation();
    });

    // 02. POSICIONAMIENTO CONTROLADO
    function posicionarSobreRect(rect) {
        const scrollX = window.pageXOffset || document.documentElement.scrollLeft;
        const scrollY = window.pageYOffset || document.documentElement.scrollTop;

        const anchoGlobo = 395;
        const izquierda = rect.left + scrollX + (rect.width / 2) - (anchoGlobo / 2);
        const abajo = rect.bottom + scrollY + 8;

        globo.style.left = `${Math.max(10, izquierda)}px`;
        globo.style.top = `${abajo}px`;
        globo.classList.add('activo');
    }

    function obtenerBloqueBajoCursorOSeleccion() {
        const seleccion = window.getSelection();
        if (!seleccion || seleccion.rangeCount === 0) return bloqueEditandoActual;
        const nodo = seleccion.anchorNode ? (seleccion.anchorNode.nodeType === 1 ? seleccion.anchorNode : seleccion.anchorNode.parentElement) : null;
        return (nodo ? nodo.closest('p, li, h1, h2, h3, h4, h5, h6, td, th, div.card') : null) || bloqueEditandoActual;
    }

    function actualizarPosicionGlobo() {
        if (tocandoMenu) return;

        const seleccion = window.getSelection();

        if (seleccion && !seleccion.isCollapsed && seleccion.rangeCount > 0) {
            const texto = seleccion.toString().trim();
            if (texto.length > 0) {
                const rango = seleccion.getRangeAt(0);
                const rect = rango.getBoundingClientRect();
                if (rect.width > 0 || rect.height > 0) {
                    posicionarSobreRect(rect);
                    return;
                }
            }
        }

        if (bloqueEditandoActual && bloqueEditandoActual.getAttribute('contenteditable') === 'true') {
            const rectBloque = bloqueEditandoActual.getBoundingClientRect();
            posicionarSobreRect(rectBloque);
            return;
        }

        globo.classList.remove('activo');
    }

    let temporizadorSeleccion = null;
    document.addEventListener('selectionchange', () => {
        if (tocandoMenu) return;
        clearTimeout(temporizadorSeleccion);
        temporizadorSeleccion = setTimeout(actualizarPosicionGlobo, 70);
    });


// =========================================================
// 05. MODO EDICIÓN
// =========================================================
    function activarModoEdicion(elemento, desdeMovil = false) {
        if (!elemento) return;

        if (bloqueEditandoActual === elemento && elemento.getAttribute('contenteditable') === 'true') {
            return;
        }

        if (bloqueEditandoActual && bloqueEditandoActual !== elemento) {
            bloqueEditandoActual.removeAttribute('contenteditable');
        }

        guardarEstadoHistorial();
        bloqueEditandoActual = elemento;
        elemento.setAttribute('contenteditable', 'true');

        if (desdeMovil) {
            const seleccion = window.getSelection();
            const rango = document.createRange();
            rango.selectNodeContents(elemento);
            rango.collapse(false);
            if (seleccion) {
                seleccion.removeAllRanges();
                seleccion.addRange(rango);
            }
        }

        elemento.focus();

        if (navigator.vibrate && desdeMovil) {
            navigator.vibrate(35);
        }

        const rect = elemento.getBoundingClientRect();
        posicionarSobreRect(rect);
    }

    function desactivarModoEdicion() {
        if (bloqueEditandoActual) {
            if (document.activeElement === bloqueEditandoActual) {
                bloqueEditandoActual.blur();
            }
            bloqueEditandoActual.normalize();
            bloqueEditandoActual.removeAttribute('contenteditable');
            bloqueEditandoActual = null;
        }
        globo.classList.remove('activo');
    }

    // A. Activación en PC: Doble clic con ratón
    document.body.addEventListener('dblclick', (e) => {
        if (e.target.closest('#cortinilla-estudio, #globo-formato-seleccion, #ventana-flotante-rapida')) return;
        
        const bloque = e.target.closest('p, li, h1, h2, h3, h4, h5, h6, td, th, div.card');
        if (!bloque) return;

        if (bloque.getAttribute('contenteditable') === 'true') {
            return;
        }

        activarModoEdicion(bloque, false);
    });

    // B. Activación en móvil: Pulsación sostenida (~380 ms)
    let timerPulsacion = null;
    let posInicioX = 0;
    let posInicioY = 0;

    document.body.addEventListener('contextmenu', (e) => {
        if (e.target.closest('#globo-formato-seleccion, #ventana-flotante-rapida')) return;
        const bloque = e.target.closest('p, li, h1, h2, h3, h4, h5, h6, td, th, div.card');
        if (bloque && !bloque.isContentEditable) {
            e.preventDefault();
            activarModoEdicion(bloque, true);
        }
    });

    document.body.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1 || e.target.closest('a, #ventana-flotante-rapida, #globo-formato-seleccion')) {
            clearTimeout(timerPulsacion);
            return;
        }

        const bloque = e.target.closest('p, li, h1, h2, h3, h4, h5, h6, td, th, div.card');
        if (!bloque || bloque.isContentEditable) return;

        posInicioX = e.touches[0].clientX;
        posInicioY = e.touches[0].clientY;

        timerPulsacion = setTimeout(() => {
            activarModoEdicion(bloque, true);
        }, 380);
    }, { passive: true });

    document.body.addEventListener('touchmove', (e) => {
        if (e.touches.length > 1) {
            clearTimeout(timerPulsacion);
            return;
        }
        if (timerPulsacion) {
            const deltaX = Math.abs(e.touches[0].clientX - posInicioX);
            const deltaY = Math.abs(e.touches[0].clientY - posInicioY);
            if (deltaX > 8 || deltaY > 8) {
                clearTimeout(timerPulsacion);
            }
        }
    }, { passive: true });

    document.body.addEventListener('touchend', () => clearTimeout(timerPulsacion));
    document.body.addEventListener('touchcancel', () => clearTimeout(timerPulsacion));

    // CONTROL GLOBAL DE PÉRDIDA DE FOCO
    document.addEventListener('focusout', (e) => {
        if (tocandoMenu) return;
        setTimeout(() => {
            if (!tocandoMenu) {
                const elementoConFoco = document.activeElement;
                if (!elementoConFoco || !elementoConFoco.closest('[contenteditable="true"]')) {
                    if (bloqueEditandoActual && !bloqueEditandoActual.contains(elementoConFoco)) {
                        desactivarModoEdicion();
                    }
                }
            }
        }, 180);
    });

    // BOTONES DEL GLOBO DE FORMATO
    function vincularBoton(id, accion) {
        const boton = document.getElementById(id);
        if (!boton) return;

        const handler = (e) => {
            e.preventDefault();
            e.stopPropagation();
            accion();
        };

        boton.addEventListener('click', handler);
        boton.addEventListener('touchend', handler);
    }

    vincularBoton('g-guardar', () => {
        ejecutarGuardadoInteligente();
    });

    vincularBoton('g-editar', () => {
        const target = obtenerBloqueBajoCursorOSeleccion();
        if (target) {
            activarModoEdicion(target);
        }
    });

    vincularBoton('g-amarillo', () => {
        aplicarClaseASeleccion('cl1');
        actualizarPosicionGlobo();
    });

    vincularBoton('g-gris', () => {
        aplicarClaseASeleccion('cl2');
        actualizarPosicionGlobo();
    });

    vincularBoton('g-negrita', () => {
        aplicarNegritaNativa();
        actualizarPosicionGlobo();
    });

    vincularBoton('g-agrandar', () => {
        aplicarAumentoTamañoNativo();
        actualizarPosicionGlobo();
    });

    vincularBoton('g-achicar', () => {
        aplicarDisminucionTamañoNativo();
        actualizarPosicionGlobo();
    });

    vincularBoton('g-limpiar', () => {
        limpiarFormatoSeleccion();
        actualizarPosicionGlobo();
    });

    vincularBoton('g-deshacer', () => {
        ejecutarDeshacer();
        actualizarPosicionGlobo();
    });

    vincularBoton('g-cerrar', () => {
        desactivarModoEdicion();
    });

// =========================================================
// 06. HISTORIAL
// =========================================================
    const pilaDeshacer = [];
    const LIMITE_HISTORIAL = 15;

    function guardarEstadoHistorial() {
        const activo = obtenerContenedorCapa(capaActiva);
        if (!activo) return;
        if (pilaDeshacer.length >= LIMITE_HISTORIAL) pilaDeshacer.shift();
        pilaDeshacer.push({ capa: capaActiva, html: activo.innerHTML });
    }

    let temporizadorInput = null;
    document.body.addEventListener('beforeinput', (e) => {
        if (e.inputType === 'historyUndo' || e.inputType === 'historyRedo') return;
        if (!temporizadorInput) {
            guardarEstadoHistorial();
            temporizadorInput = setTimeout(() => { temporizadorInput = null; }, 800);
        }
    });

    function ejecutarDeshacer() {
        if (pilaDeshacer.length > 0) {
            const previo = pilaDeshacer.pop();
            const destino = obtenerContenedorCapa(previo.capa);
            if (destino) destino.innerHTML = previo.html;
        } else {
            document.execCommand('undo', false, null);
        }
    }



// =========================================================
// 07. ATAJOS DE TECLADO
// =========================================================
    window.addEventListener('keydown', (e) => {
        if (e.altKey && (e.key === '1' || e.code === 'Digit1')) { e.preventDefault(); aplicarClaseASeleccion('cl1'); }
        if (e.altKey && (e.key === '2' || e.code === 'Digit2')) { e.preventDefault(); aplicarClaseASeleccion('cl2'); }
        if (e.altKey && (e.key === '3' || e.code === 'Digit3')) { e.preventDefault(); aplicarNegritaNativa(); }
        if (e.altKey && (e.key === '4' || e.code === 'Digit4')) { e.preventDefault(); limpiarFormatoSeleccion(); }
        if (e.altKey && (e.key === '5' || e.code === 'Digit5')) { e.preventDefault(); aplicarAumentoTamañoNativo(); }
        if (e.altKey && (e.key === '6' || e.code === 'Digit6')) { e.preventDefault(); aplicarDisminucionTamañoNativo(); }
        if (e.altKey && (e.key === 'c' || e.key === 'C' || e.code === 'KeyC')) {
            e.preventDefault(); 
            e.stopPropagation();
            if (cortinilla) {
                const vaAAbrirse = !cortinilla.classList.contains('activa');
                cortinilla.classList.toggle('activa');
                if (vaAAbrirse) {
                    const scrollX = window.scrollX || window.pageXOffset;
                    const scrollY = window.scrollY || window.pageYOffset;
                    const vv = window.visualViewport;
                    const anchoVis = vv ? vv.width : window.innerWidth;
                    const altoVis = vv ? vv.height : window.innerHeight;

                    cortinilla.style.left = Math.max(10, scrollX + (anchoVis - cortinilla.offsetWidth) / 2) + 'px';
                    cortinilla.style.top = Math.max(10, scrollY + (altoVis - cortinilla.offsetHeight) / 2) + 'px';
                }
            }
        }
        if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.code === 'KeyS')) {
            e.preventDefault();
            ejecutarGuardadoInteligente();
        }
    }, true);

// =========================================================
// 08. GUARDADO
// =========================================================
    async function ejecutarGuardadoInteligente() {
        desactivarModoEdicion();
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
            document.activeElement.blur();
        }
        
        if (typeof desactivarModoEstratos3D === 'function') {
            desactivarModoEstratos3D();
        }

        if (globo) {
            globo.remove();
        }

        if (ventanaFlotante) {
            ventanaFlotante.classList.remove('activa');
            const cont = document.getElementById('contenido-flotante-rapido');
            if (cont) cont.innerHTML = '';
        }

        if (cortinilla) {
            cortinilla.classList.remove('activa');
            cortinilla.removeAttribute('style');
        }

        document.querySelectorAll('#principal, .capa-temario').forEach(capa => {
            capa.style.transform = '';
            capa.style.zoom = '';
            capa.classList.remove('lienzo-3d-activo');
            capa.querySelectorAll('[style*="font-size"]').forEach(el => {
                el.style.removeProperty('font-size');
                if (!el.getAttribute('style') || el.getAttribute('style').trim() === '') {
                    el.removeAttribute('style');
                }
            });
        });

        document.querySelectorAll('[contenteditable]').forEach(el => {
            el.normalize();
            el.removeAttribute('contenteditable');
        });

        await new Promise(resolve => setTimeout(resolve, 80));

        const bodyClon = document.body.cloneNode(true);

        const selectoresABorrar = [
            'script',
            'style',
            '#botonera-control-ley',
            '#modal-estadistica-overlay',
            '#globo-formato-seleccion',
            '#estilos-examen-anexo',
            '#script-examen-anexo',
            '#btn-toggle-lateral',
            '#panel-lateral-deslizante'
        ];

        selectoresABorrar.forEach(selector => {
            bodyClon.querySelectorAll(selector).forEach(el => el.remove());
        });

        let htmlParaGuardar = "";

        if (capaActiva === 1) {
            // Purgamos todas las capas de temario para guardar exclusivamente main01.html
            bodyClon.querySelectorAll('.capa-temario').forEach(el => el.remove());
            htmlParaGuardar = bodyClon.innerHTML.trim().replace(/<\/div>\s*<\/aside>\s*$/i, '');
        } else {
            // Reconstruimos exclusivamente el HTML limpio de la capa activa (2..8)
            const clonCapa = bodyClon.querySelector('#capa-' + capaActiva);
            if (clonCapa) {
                clonCapa.querySelectorAll('.btn-salto-capa').forEach(b => b.remove());
                const partesLimpias = [];

                clonCapa.querySelectorAll('.lamina-a2').forEach(lamina => {
                    const h2 = lamina.querySelector('h2');
                    const gridCols = lamina.querySelector('.c2, .c3');
                    if (h2) partesLimpias.push(h2.outerHTML);

                    if (gridCols) {
                        const divOriginal = document.createElement('div');
                        divOriginal.className = gridCols.classList.contains('c2') ? 'c2' : 'c3';

                        gridCols.querySelectorAll('.tree-branch').forEach(rama => {
                            const header = rama.querySelector('.branch-header');
                            if (header) {
                                const h3 = document.createElement('h3');
                                if (rama.id) h3.id = rama.id;
                                h3.innerHTML = header.innerHTML;
                                divOriginal.appendChild(h3);
                            }

                            rama.querySelectorAll('.card').forEach(card => {
                                Array.from(card.children).forEach(hijo => {
                                    if (hijo.classList.contains('sub-block')) {
                                        while (hijo.firstChild) divOriginal.appendChild(hijo.firstChild);
                                    } else {
                                        divOriginal.appendChild(hijo);
                                    }
                                });
                            });
                        });

                        partesLimpias.push(divOriginal.outerHTML);
                    }
                });

                clonCapa.querySelectorAll('[id^="bloque-"], [id^="historia-visual-"], #tabla-cronologia-pac, #tema-29-40-pac-ocm').forEach(m => {
                    m.removeAttribute('style');
                    partesLimpias.push(m.outerHTML);
                });

                htmlParaGuardar = partesLimpias.join('\n\n');
            }
        }

        if (typeof google !== 'undefined' && google.script && google.script.run) {
            google.script.run
              .withSuccessHandler(res => {
                  alert(res);
                  if (!document.getElementById('globo-formato-seleccion') && globo) {
                      document.body.appendChild(globo);
                  }
              })
              .withFailureHandler(err => {
                  alert("Error al guardar: " + err);
                  if (!document.getElementById('globo-formato-seleccion') && globo) {
                      document.body.appendChild(globo);
                  }
              })
              .guardarCapaEnDrive(htmlParaGuardar, capaActiva);
        } else {
            if (!document.getElementById('globo-formato-seleccion') && globo) {
                document.body.appendChild(globo);
            }
        }
    }


  
	
});
