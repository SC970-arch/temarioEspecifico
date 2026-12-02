/***********************************************************
 VISOR DEL LIENZO

 DEPENDENCIAS EXTERNAS

 - capaActiva
 - modoEstratosActivo
 - obtenerContenedorCapa()

***********************************************************/


// =========================================================
// ESTADO DEL VISOR
// =========================================================

let arrastrandoLienzo = false;

let manoInicioX = 0;
let manoInicioY = 0;

let scrollInicialX = 0;
let scrollInicialY = 0;

let seHaMovidoMano = false;

let escalaActual = 1;

const ESCALA_MIN = 0.25;
const ESCALA_MAX = 2.5;
const FACTOR_ZOOM = 0.1;


// =========================================================
// ARRASTRE DEL LIENZO CON MANO (GRAB)
// =========================================================

document.addEventListener('mousedown', (e) => {

    if (e.button !== 0) return;

    if (
        document.activeElement?.isContentEditable ||
        e.target.closest(
            '[contenteditable="true"], ' +
            '#cortinilla-estudio, ' +
            '#globo-formato-seleccion, ' +
            '#ventana-flotante-rapida, ' +
            'a, button, input, select, textarea'
        )
    ) {
        return;
    }

    arrastrandoLienzo = true;
    seHaMovidoMano = false;

    manoInicioX = e.clientX;
    manoInicioY = e.clientY;

    scrollInicialX = window.scrollX || window.pageXOffset;
    scrollInicialY = window.scrollY || window.pageYOffset;

    document.body.style.cursor = 'grabbing';

});


document.addEventListener('mousemove', (e) => {

    if (!arrastrandoLienzo) return;

    const deltaX = e.clientX - manoInicioX;
    const deltaY = e.clientY - manoInicioY;

    if (
        !seHaMovidoMano &&
        (
            Math.abs(deltaX) > 4 ||
            Math.abs(deltaY) > 4
        )
    ) {
        seHaMovidoMano = true;
    }

    if (seHaMovidoMano) {

        e.preventDefault();

        window.scrollTo({
            left: scrollInicialX - deltaX,
            top: scrollInicialY - deltaY,
            behavior: 'instant'
        });

    }

});


document.addEventListener('mouseup', () => {

    if (arrastrandoLienzo) {

        arrastrandoLienzo = false;

        document.body.style.cursor = '';

    }

});


document.addEventListener('mouseleave', () => {

    if (arrastrandoLienzo) {

        arrastrandoLienzo = false;

        document.body.style.cursor = '';

    }

});


// =========================================================
// ZOOM CON CTRL + RUEDA
// =========================================================

window.addEventListener('wheel', (e) => {

    if (!e.ctrlKey || modoEstratosActivo) {
        return;
    }

    if (
        e.target.closest(
            '#ventana-flotante-rapida, #cortinilla-estudio'
        )
    ) {
        return;
    }

    e.preventDefault();

    const capaVisible =
        obtenerContenedorCapa(capaActiva);

    if (!capaVisible) {
        return;
    }

    const escalaAnterior =
        parseFloat(capaVisible.style.zoom) ||
        escalaActual ||
        1;

    const direccion =
        e.deltaY < 0 ? 1 : -1;

    const nuevaEscala =
        Number(
            Math.min(
                ESCALA_MAX,
                Math.max(
                    ESCALA_MIN,
                    escalaAnterior *
                    (1 + direccion * FACTOR_ZOOM)
                )
            ).toFixed(3)
        );

    if (nuevaEscala === escalaAnterior) {
        return;
    }

    // Posición del cursor relativa al contenido real

    const rectCapa =
        capaVisible.getBoundingClientRect();

    const cursorEnCapaX =
        (e.clientX - rectCapa.left) /
        escalaAnterior;

    const cursorEnCapaY =
        (e.clientY - rectCapa.top) /
        escalaAnterior;

    capaVisible.style.transform = '';
    capaVisible.style.zoom = nuevaEscala;

    escalaActual = nuevaEscala;

    // Ajuste de scroll para mantener el cursor
    // exactamente sobre el mismo punto lógico

    const nuevoRectCapa =
        capaVisible.getBoundingClientRect();

    const deltaPantallaX =
        (
            nuevoRectCapa.left +
            cursorEnCapaX * nuevaEscala
        ) - e.clientX;

    const deltaPantallaY =
        (
            nuevoRectCapa.top +
            cursorEnCapaY * nuevaEscala
        ) - e.clientY;

    window.scrollTo({

        left: Math.max(
            0,
            window.scrollX + deltaPantallaX
        ),

        top: Math.max(
            0,
            window.scrollY + deltaPantallaY
        ),

        behavior: 'instant'

    });

}, { passive: false });