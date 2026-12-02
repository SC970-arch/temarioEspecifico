
    // =========================================================
    // PORTALES BIDIRECCIONALES (COSIDO ENTRE CAPAS)
    // =========================================================
    let origenPortalPendiente = null;

    function generarIdSeguro(texto) {
        return 'pt-' + texto.toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
            .substring(0, 28) + '-' + Math.floor(100 + Math.random() * 900);
    }

    vincularBoton('g-portal', () => {
        const bloqueActual = obtenerBloqueBajoCursorOSeleccion();
        if (!bloqueActual) {
            alert('Haz doble clic o selecciona primero el texto donde quieres poner la puerta.');
            return;
        }

        // PASO 1: Fijar puerta de salida
        if (!origenPortalPendiente) {
            const sel = window.getSelection();
            const textoSel = (sel && !sel.isCollapsed) ? sel.toString().trim() : '';
            const etiqueta = textoSel || bloqueActual.textContent.trim().substring(0, 18);

            if (!bloqueActual.id) {
                bloqueActual.id = generarIdSeguro(etiqueta);
            }

            origenPortalPendiente = {
                capa: capaActiva,
                idElemento: bloqueActual.id,
                etiqueta: etiqueta
            };

            const btnGlobo = document.getElementById('g-portal');
            if (btnGlobo) {
                btnGlobo.textContent = '📌';
                btnGlobo.style.background = '#f59e0b';
                btnGlobo.title = 'Cerrar puntada aquí';
            }
            alert(`Puerta de salida fijada en Capa ${capaActiva} ("${etiqueta}").\n\nAhora ve a la capa destino, haz doble clic donde quieras aterrizar y pulsa 📌 en el globo.`);
            return;
        }

        // PASO 2: Cerrar la puntada en el destino
        if (origenPortalPendiente.capa === capaActiva) {
            alert('Estás en la misma capa. Cambia a la capa destino (con clic derecho) para cerrar la puntada allí.');
            return;
        }

        if (!bloqueActual.id) {
            bloqueActual.id = generarIdSeguro(bloqueActual.textContent.trim().substring(0, 18));
        }

        const elOrigen = document.getElementById(origenPortalPendiente.idElemento);
        if (elOrigen) {
            const btnIda = document.createElement('button');
            btnIda.type = 'button';
            btnIda.className = 'btn-portal';
            btnIda.setAttribute('data-ir-capa', String(capaActiva));
            btnIda.setAttribute('data-destino', bloqueActual.id);
            btnIda.textContent = `🚪 ${origenPortalPendiente.etiqueta}`;
            elOrigen.appendChild(document.createTextNode(' '));
            elOrigen.appendChild(btnIda);

            const btnVuelta = document.createElement('button');
            btnVuelta.type = 'button';
            btnVuelta.className = 'btn-portal portal-retorno';
            btnVuelta.setAttribute('data-ir-capa', String(origenPortalPendiente.capa));
            btnVuelta.setAttribute('data-destino', origenPortalPendiente.idElemento);
            btnVuelta.textContent = '↩ Volver';
            bloqueActual.appendChild(document.createTextNode(' '));
            bloqueActual.appendChild(btnVuelta);
        }

        origenPortalPendiente = null;
        const btnGlobo = document.getElementById('g-portal');
        if (btnGlobo) {
            btnGlobo.textContent = '🚪';
            btnGlobo.style.background = '#0ea5e9';
            btnGlobo.title = 'Coser portal entre capas';
        }
        desactivarModoEdicion();
        alert('¡Puntada cosida! Recuerda pulsar Ctrl+S en ambas capas para guardar los portales en Drive.');
    });
