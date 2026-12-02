    // 05. FORMATOS DE TEXTO
    function aplicarClaseASeleccion(nombreClase) {
        const seleccion = window.getSelection();
        if (!seleccion || seleccion.rangeCount === 0 || seleccion.isCollapsed) return;
        guardarEstadoHistorial();

        const rango = seleccion.getRangeAt(0);
        const elementoPadre = seleccion.anchorNode.parentElement;

        if (elementoPadre && elementoPadre.classList.contains(nombreClase)) {
            const texto = document.createTextNode(elementoPadre.textContent);
            elementoPadre.parentNode.replaceChild(texto, elementoPadre);
            return;
        }

        try {
            const span = document.createElement('span');
            span.className = nombreClase;
            span.appendChild(rango.extractContents());
            rango.insertNode(span);
            seleccion.removeAllRanges();
        } catch (err) {
            console.error(err);
        }
    }

    function aplicarNegritaNativa() {
        const seleccion = window.getSelection();
        if (!seleccion || seleccion.rangeCount === 0 || seleccion.isCollapsed) return;
        guardarEstadoHistorial();

        const rango = seleccion.getRangeAt(0);
        const elementoPadre = seleccion.anchorNode.parentElement;

        if (elementoPadre && elementoPadre.tagName === 'B') {
            const texto = document.createTextNode(elementoPadre.textContent);
            elementoPadre.parentNode.replaceChild(texto, elementoPadre);
            return;
        }

        try {
            const b = document.createElement('b');
            b.appendChild(rango.extractContents());
            rango.insertNode(b);
            seleccion.removeAllRanges();
        } catch (err) {
            console.error(err);
        }
    }



    function aplicarAumentoTamañoNativo() {
        const seleccion = window.getSelection();
        if (!seleccion || seleccion.rangeCount === 0 || seleccion.isCollapsed) return;
        guardarEstadoHistorial();

        const rango = seleccion.getRangeAt(0);
        const elementoPadre = seleccion.anchorNode.parentElement;

        if (elementoPadre && elementoPadre.tagName === 'BIG') {
            const texto = document.createTextNode(elementoPadre.textContent);
            elementoPadre.parentNode.replaceChild(texto, elementoPadre);
            return;
        }

        try {
            const big = document.createElement('big');
            big.appendChild(rango.extractContents());
            rango.insertNode(big);
            seleccion.removeAllRanges();
        } catch (err) {
            console.error(err);
        }
    }

    function aplicarDisminucionTamañoNativo() {
        const seleccion = window.getSelection();
        if (!seleccion || seleccion.rangeCount === 0 || seleccion.isCollapsed) return;
        guardarEstadoHistorial();

        const rango = seleccion.getRangeAt(0);
        const elementoPadre = seleccion.anchorNode.parentElement;

        if (elementoPadre && elementoPadre.tagName === 'SMALL') {
            const texto = document.createTextNode(elementoPadre.textContent);
            elementoPadre.parentNode.replaceChild(texto, elementoPadre);
            return;
        }

        if (elementoPadre && elementoPadre.tagName === 'BIG') {
            const texto = document.createTextNode(elementoPadre.textContent);
            elementoPadre.parentNode.replaceChild(texto, elementoPadre);
            return;
        }

        try {
            const small = document.createElement('small');
            small.appendChild(rango.extractContents());
            rango.insertNode(small);
            seleccion.removeAllRanges();
        } catch (err) {
            console.error(err);
        }
    }

    function limpiarFormatoSeleccion() {
        const seleccion = window.getSelection();
        if (!seleccion || seleccion.rangeCount === 0 || seleccion.isCollapsed) return;
        guardarEstadoHistorial();

        const rango = seleccion.getRangeAt(0);
        const contenedor = document.createElement('div');
        contenedor.appendChild(rango.extractContents());

        contenedor.querySelectorAll('.cl1, .cl2, b, strong, big, small, span, .tag-nace, .tag-cambio, .tag-fin').forEach(el => {
            const textoPlano = document.createTextNode(el.textContent);
            el.parentNode.replaceChild(textoPlano, el);
        });

        rango.insertNode(contenedor);
        while (contenedor.firstChild) {
            contenedor.parentNode.insertBefore(contenedor.firstChild, contenedor);
        }
        contenedor.remove();
        seleccion.removeAllRanges();
    }