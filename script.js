const btnGenerar = document.getElementById("btnGenerar");
const btnCopiarTodo = document.getElementById("btnCopiarTodo");
const selector = document.getElementById("tamano");
const paleta = document.getElementById("paleta");
const vistaPrevia = document.getElementById("vistaPrevia");
const previewContainer = document.getElementById("previewContainer");
const previewCard = document.getElementById("previewCard");
const previewTitulo = document.getElementById("previewTitulo");
const previewTexto = document.getElementById("previewTexto");
const previewBtn = document.getElementById("previewBtn");
const historial = document.getElementById("historial");
const historialLista = document.getElementById("historialLista");
const btnHex = document.getElementById("btnHex");
const btnHsl = document.getElementById("btnHsl");

const MAX_HISTORIAL = 3;
let historialPaletas = [];
let formatoActivo = "hex";

// ── Genera un color HEX aleatorio ──────────────────────────
function colorHex() {
    const letras = "0123456789ABCDEF";
    let color = "#";
    for (let i = 0; i < 6; i++) {
        color += letras[Math.floor(Math.random() * 16)];
    }
    return color;
}

// ── Convierte HEX a HSL ────────────────────────────────────
function hexAHsl(hex) {
    let r = parseInt(hex.slice(1, 3), 16) / 255;
    let g = parseInt(hex.slice(3, 5), 16) / 255;
    let b = parseInt(hex.slice(5, 7), 16) / 255;

    let max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
        h = s = 0;
    } else {
        let d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
            case g: h = ((b - r) / d + 2) / 6; break;
            case b: h = ((r - g) / d + 4) / 6; break;
        }
    }

    return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

// ── Obtiene el código según formato activo ─────────────────
function obtenerCodigo(hex) {
    if (formatoActivo === "hex") return hex;
    return hexAHsl(hex);
}

// ── Nombre aproximado del color ────────────────────────────
function nombreColor(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const luminancia = (max + min) / 2 / 255;

    if (luminancia < 0.15) return "Negro";
    if (luminancia > 0.92) return "Blanco";
    if (max - min < 20) {
        if (luminancia < 0.4) return "Gris oscuro";
        if (luminancia < 0.7) return "Gris";
        return "Gris claro";
    }

    if (r > g && r > b) {
        if (g > b * 1.5) return "Naranja";
        if (b > g * 1.2) return "Rosa";
        return "Rojo";
    }
    if (g > r && g > b) {
        if (r > b) return "Amarillo verdoso";
        return "Verde";
    }
    if (b > r && b > g) {
        if (r > g * 1.2) return "Violeta";
        if (g > r * 1.1) return "Cian";
        return "Azul";
    }
    if (r > b && g > b) return "Amarillo";
    if (r > g && b > g) return "Magenta";
    return "Color";
}

// ── Toast de feedback ──────────────────────────────────────
function mostrarToast(mensaje) {
    const existente = document.getElementById("toast");
    if (existente) existente.remove();

    const toast = document.createElement("div");
    toast.id = "toast";
    toast.textContent = mensaje;
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");

    toast.style.cssText = `
        position: fixed;
        bottom: 2rem;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(0,0,0,0.8);
        color: white;
        padding: 0.6rem 1.4rem;
        border-radius: 8px;
        font-size: 0.9rem;
        z-index: 999;
        opacity: 1;
        transition: opacity 0.4s ease;
        font-family: 'Poppins', sans-serif;
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        setTimeout(() => toast.remove(), 400);
    }, 1200);
}

// ── Crea una card de color ─────────────────────────────────
function crearCard(hex, bloqueada = false) {
    const card = document.createElement("div");
    card.classList.add("color-card");
    card.style.backgroundColor = hex;

    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "article");
    card.setAttribute("aria-label", `Color ${hex}`);

    card.dataset.hex = hex;
    card.dataset.bloqueada = bloqueada ? "true" : "false";

    if (bloqueada) card.classList.add("bloqueada");

    const nombre = nombreColor(hex);

    // ── Top: solo candado ──
    const cardTop = document.createElement("div");
    cardTop.classList.add("card-top");

    const btnLock = document.createElement("button");
    btnLock.classList.add("btn-lock");
    btnLock.textContent = bloqueada ? "🔒" : "🔓";
    btnLock.setAttribute("aria-label", "Bloquear color");

    btnLock.addEventListener("click", function (e) {
        e.stopPropagation();
        const estaBloqueada = card.dataset.bloqueada === "true";
        card.dataset.bloqueada = estaBloqueada ? "false" : "true";
        btnLock.textContent = estaBloqueada ? "🔓" : "🔒";
        card.classList.toggle("bloqueada");
    });

    cardTop.appendChild(btnLock);

    // ── Bottom: nombre + código + botón copiar ──
    const cardBottom = document.createElement("div");
    cardBottom.classList.add("card-bottom");

    const spanNombre = document.createElement("span");
    spanNombre.classList.add("card-nombre");
    spanNombre.textContent = nombre;

    const spanCodigo = document.createElement("span");
    spanCodigo.classList.add("card-codigo");
    spanCodigo.textContent = obtenerCodigo(hex);

    const btnCopiar = document.createElement("button");
    btnCopiar.classList.add("btn-copiar-card");
    btnCopiar.textContent = "📋 Copiar color";
    btnCopiar.setAttribute("aria-label", `Copiar color ${hex}`);

    btnCopiar.addEventListener("click", (e) => {
        e.stopPropagation();
        const codigo = obtenerCodigo(hex);
        navigator.clipboard.writeText(codigo);
        btnCopiar.textContent = "✅ ¡Copiado!";
        setTimeout(() => btnCopiar.textContent = "📋 Copiar color", 1200);
        mostrarToast(`¡Copiado! ${codigo}`);
    });

    cardBottom.appendChild(spanNombre);
    cardBottom.appendChild(spanCodigo);
    cardBottom.appendChild(btnCopiar);

    card.appendChild(cardTop);
    card.appendChild(cardBottom);

    return card;
}

// ── Genera la paleta completa ──────────────────────────────
function generarPaleta() {
    const cantidad = parseInt(selector.value);

    const bloqueadas = [];
    document.querySelectorAll(".color-card").forEach((card, index) => {
        if (card.dataset.bloqueada === "true") {
            bloqueadas[index] = card.dataset.hex;
        }
    });

    paleta.innerHTML = "";

    for (let i = 0; i < cantidad; i++) {
        const hex = bloqueadas[i] ? bloqueadas[i] : colorHex();
        const card = crearCard(hex, !!bloqueadas[i]);
        paleta.appendChild(card);
    }

    btnCopiarTodo.style.display = "block";
    actualizarVistaPrevia();

    const coloresActuales = Array.from(document.querySelectorAll(".color-card")).map(c => c.dataset.hex);
    agregarAlHistorial(coloresActuales);
}

// ── Copiar paleta completa ─────────────────────────────────
function copiarPaletaCompleta() {
    const cards = document.querySelectorAll(".color-card");
    const colores = Array.from(cards).map(card => obtenerCodigo(card.dataset.hex));
    const texto = colores.join(", ");
    navigator.clipboard.writeText(texto);
    mostrarToast("¡Paleta copiada! " + colores.length + " colores");
}

// ── Vista previa ───────────────────────────────────────────
function actualizarVistaPrevia() {
    const cards = document.querySelectorAll(".color-card");
    if (cards.length < 3) return;

    const colores = Array.from(cards).map(card => card.dataset.hex);

    previewContainer.style.backgroundColor = colores[0];
    previewCard.style.backgroundColor = colores[1];
    previewTitulo.style.color = colores[2];
    previewTexto.style.color = colores[2];
    previewBtn.style.backgroundColor = colores[3] || colores[2];
    previewBtn.style.color = colores[0];

    vistaPrevia.style.display = "block";
}

// ── Historial de paletas ───────────────────────────────────
function agregarAlHistorial(colores) {
    historialPaletas.unshift([...colores]);
    if (historialPaletas.length > MAX_HISTORIAL) {
        historialPaletas.pop();
    }
    renderizarHistorial();
}

function renderizarHistorial() {
    historialLista.innerHTML = "";

    historialPaletas.forEach((paleta, index) => {
        const fila = document.createElement("div");
        fila.classList.add("historial-fila");

        const numero = document.createElement("span");
        numero.classList.add("historial-numero");
        numero.textContent = index === 0 ? "Anterior" : `Hace ${index + 1}`;
        fila.appendChild(numero);

        paleta.forEach(hex => {
            const circulo = document.createElement("div");
            circulo.classList.add("historial-color");
            circulo.style.backgroundColor = hex;
            circulo.setAttribute("title", hex);
            circulo.setAttribute("role", "button");
            circulo.setAttribute("tabindex", "0");
            circulo.setAttribute("aria-label", `Color ${hex}. Clic para copiar.`);

            circulo.addEventListener("click", () => {
                navigator.clipboard.writeText(hex);
                mostrarToast(`¡Copiado! ${hex}`);
            });

            circulo.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigator.clipboard.writeText(hex);
                    mostrarToast(`¡Copiado! ${hex}`);
                }
            });

            fila.appendChild(circulo);
        });

        historialLista.appendChild(fila);
    });

    historial.style.display = "block";
}

// ── Toggle formato ─────────────────────────────────────────
function actualizarFormato() {
    document.querySelectorAll(".color-card").forEach(card => {
        const hex = card.dataset.hex;
        const spanCodigo = card.querySelector(".card-codigo");
        if (spanCodigo) spanCodigo.textContent = obtenerCodigo(hex);
    });
}

btnHex.addEventListener("click", () => {
    formatoActivo = "hex";
    btnHex.classList.add("activo");
    btnHsl.classList.remove("activo");
    actualizarFormato();
    mostrarToast("🎨 Cambiado a HEX");
});

btnHsl.addEventListener("click", () => {
    formatoActivo = "hsl";
    btnHsl.classList.add("activo");
    btnHex.classList.remove("activo");
    actualizarFormato();
    mostrarToast("🎨 Cambiado a HSL");
});

// ── Toast al cambiar tamaño ────────────────────────────────
selector.addEventListener("change", () => {
    mostrarToast(`📐 Seleccionaste ${selector.value} colores`);
});

// ── Eventos ────────────────────────────────────────────────
btnGenerar.addEventListener("click", generarPaleta);
btnCopiarTodo.addEventListener("click", copiarPaletaCompleta);