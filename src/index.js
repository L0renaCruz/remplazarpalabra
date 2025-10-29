import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import SweetAlert2 from 'sweetalert2';
import '../dist/public/css/main.css';

const bloqueTexto = document.getElementById('bloque-texto');
const inputPalabra = document.getElementById('in_palabra');
const inputReemplazo = document.getElementById('in_reemplazo');
const botonBuscar = document.getElementById('btn_buscar');
const botonReemplazar = document.getElementById('btn_reemplazar');
const resultado = document.getElementById('resultado');
const botonLimpiar = document.getElementById('btn_limpiar');
const contadorCoincidencias = document.getElementById('contador-coincidencias');
const historialContainer = document.getElementById('historial-container');

let textoOriginal = '';
let historial = [];

// Función para escapar caracteres especiales en regex
function escaparRegex(texto) {
    return texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// BUSCAR Y RESALTAR
botonBuscar.addEventListener('click', () => {
    const frase = bloqueTexto.value;
    const palabra = inputPalabra.value;

    if (frase === '' || palabra === '') {
        SweetAlert2.fire({
            icon: 'error',
            title: 'Error',
            text: 'Por favor, ingresa un texto y una palabra para buscar.',
        });
        return;
    }

    textoOriginal = frase;
    const regex = new RegExp(`(${escaparRegex(palabra)})`, 'gi');
    
    const matches = frase.match(new RegExp(escaparRegex(palabra), 'gi'));
    const numeroCoincidencias = matches ? matches.length : 0;

    contadorCoincidencias.textContent = numeroCoincidencias;
   
    const fraseRemarcada = frase.replace(regex, '<mark>$1</mark>');
    resultado.innerHTML = fraseRemarcada;

    if (numeroCoincidencias === 0) {
        SweetAlert2.fire({
            icon: 'info',
            title: 'Sin resultados',
            text: `No se encontraron coincidencias de "${palabra}".`,
        });
    }
});

// REEMPLAZAR PALABRAS
botonReemplazar.addEventListener('click', () => {
    const frase = bloqueTexto.value;
    const palabra = inputPalabra.value;
    const reemplazo = inputReemplazo.value;

    if (frase === '' || palabra === '') {
        SweetAlert2.fire({
            icon: 'error',
            title: 'Error',
            text: 'Por favor, ingresa un texto y una palabra para reemplazar.',
        });
        return;
    }

    if (reemplazo === '') {
        SweetAlert2.fire({
            icon: 'error',
            title: 'Error',
            text: 'Por favor, ingresa la palabra de reemplazo.',
        });
        return;
    }

    const regex = new RegExp(escaparRegex(palabra), 'gi');
    const matches = frase.match(regex);
    const numeroCoincidencias = matches ? matches.length : 0;

    if (numeroCoincidencias === 0) {
        SweetAlert2.fire({
            icon: 'info',
            title: 'Sin resultados',
            text: `No se encontraron coincidencias de "${palabra}" para reemplazar.`,
        });
        return;
    }

    const fraseReemplazada = frase.replace(regex, reemplazo);
    
    // Guardar en historial
    historial.push({
        original: palabra,
        reemplazo: reemplazo,
        coincidencias: numeroCoincidencias,
        textoAnterior: frase,
        textoNuevo: fraseReemplazada
    });

    // Actualizar textarea y resultado
    bloqueTexto.value = fraseReemplazada;
    resultado.innerHTML = fraseReemplazada;
    contadorCoincidencias.textContent = '0';

    // Actualizar historial visual
    actualizarHistorial();

    SweetAlert2.fire({
        icon: 'success',
        title: '¡Éxito!',
        text: `Se reemplazaron ${numeroCoincidencias} coincidencias de "${palabra}" por "${reemplazo}".`,
    });
});

// Función para actualizar el historial visual
function actualizarHistorial() {
    if (historial.length === 0) {
        historialContainer.innerHTML = '<p class="text-muted">No hay cambios registrados aún.</p>';
        return;
    }

    historialContainer.innerHTML = historial.map((item, index) => `
        <div class="historial-item">
            <div class="historial-texto">
                <span class="historial-label">#${index + 1}:</span>
                "${item.original}" → "${item.reemplazo}" 
                (${item.coincidencias} ${item.coincidencias === 1 ? 'cambio' : 'cambios'})
            </div>
        </div>
    `).reverse().join('');
}

// Limpiar resultado
const limpiarResultado = () => {
    resultado.innerHTML = '<p class="text-muted">Aquí aparecerá el texto con las palabras resaltadas o reemplazadas.</p>';
    contadorCoincidencias.textContent = '0'; 
};

// Eventos de input para limpiar resultado
inputPalabra.addEventListener('input', limpiarResultado);
bloqueTexto.addEventListener('input', limpiarResultado);

// LIMPIAR TODO
botonLimpiar.addEventListener('click', () => {
    bloqueTexto.value = '';
    inputPalabra.value = '';
    inputReemplazo.value = '';
    limpiarResultado();
    historial = [];
    actualizarHistorial();
    textoOriginal = '';
});

// Enter en campo de palabra
inputPalabra.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        event.preventDefault();
        botonBuscar.click();
    }
});

// Enter en campo de reemplazo
inputReemplazo.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        event.preventDefault();
        botonReemplazar.click();
    }
});

// Enter en textarea
bloqueTexto.addEventListener('keypress', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        botonBuscar.click();
    }
});