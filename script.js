// =====================================================
//  LÓGICA DE LA PÁGINA: catálogo por categorías, carrito y WhatsApp
//  (los productos y el número se cambian en productos.js)
// =====================================================

// ---------- Utilidades ----------
const formatoPrecio = (n) => "$ " + n.toLocaleString("es-AR");

const linkWhatsapp = (mensaje) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;

const buscarProducto = (id) => PRODUCTOS.find((p) => p.id === id);

function mostrarAviso(texto) {
  const aviso = document.getElementById("aviso");
  aviso.textContent = texto;
  aviso.classList.add("visible");
  clearTimeout(mostrarAviso.timer);
  mostrarAviso.timer = setTimeout(() => aviso.classList.remove("visible"), 2000);
}

// ---------- Catálogo ----------
let categoriaActual = CATEGORIAS[0].id;

function dibujarCategorias() {
  const contenedor = document.getElementById("categorias");
  contenedor.innerHTML = CATEGORIAS.map(
    (c) => `<button class="categoria-btn ${c.id === categoriaActual ? "activa" : ""}"
                    data-categoria="${c.id}">${c.nombre}</button>`
  ).join("");

  contenedor.querySelectorAll(".categoria-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      categoriaActual = btn.dataset.categoria;
      dibujarCategorias();
      dibujarProductos();
    });
  });
}

const ICONOS = { anillos: "💍", collares: "📿", aros: "✨", pulseras: "💫" };

function dibujarProductos() {
  const contenedor = document.getElementById("productos");
  const lista = PRODUCTOS.filter((p) => p.categoria === categoriaActual);

  if (lista.length === 0) {
    contenedor.innerHTML = `<p class="vacio">Pronto vas a encontrar productos acá.</p>`;
    return;
  }

  contenedor.innerHTML = lista.map((p) => `
    <article class="producto">
      <div class="producto-img">
        ${p.imagen
          ? `<img src="${p.imagen}" alt="${p.nombre}" loading="lazy">`
          : `<span>${ICONOS[p.categoria] || "💎"}</span>`}
      </div>
      <div class="producto-info">
        <h3>${p.nombre}</h3>
        <p>${p.descripcion}</p>
        <span class="precio">${formatoPrecio(p.precio)}</span>
        <div class="producto-botones">
          <a class="btn btn-whatsapp btn-chico" href="${linkWhatsapp(mensajeProducto(p))}" target="_blank" rel="noopener">
            💬 Consultar
          </a>
          <button class="btn btn-borde btn-chico" data-agregar="${p.id}">+ Carrito</button>
        </div>
      </div>
    </article>
  `).join("");

  contenedor.querySelectorAll("[data-agregar]").forEach((btn) => {
    btn.addEventListener("click", () => agregarAlCarrito(btn.dataset.agregar));
  });
}

// Mensaje para consultar UN producto
function mensajeProducto(p) {
  return `¡Hola Vale! 👋 Me interesa este producto:\n\n` +
         `💎 *${p.nombre}* (cód. ${p.id})\n` +
         `${p.descripcion}\n` +
         `Precio: ${formatoPrecio(p.precio)}\n\n` +
         `¿Está disponible?`;
}

// ---------- Carrito ----------
// Se guarda en el navegador para que no se pierda al recargar la página
let carrito = [];
try {
  carrito = JSON.parse(localStorage.getItem("carritoValeJoyas")) || [];
} catch (e) {
  carrito = [];
}

function guardarCarrito() {
  try {
    localStorage.setItem("carritoValeJoyas", JSON.stringify(carrito));
  } catch (e) { /* si el navegador no deja guardar, sigue funcionando igual */ }
}

function agregarAlCarrito(id) {
  const item = carrito.find((i) => i.id === id);
  if (item) item.cantidad++;
  else carrito.push({ id, cantidad: 1 });
  guardarCarrito();
  dibujarCarrito();
  mostrarAviso(`${buscarProducto(id).nombre} agregado al carrito 🛍️`);
}

function cambiarCantidad(id, cambio) {
  const item = carrito.find((i) => i.id === id);
  if (!item) return;
  item.cantidad += cambio;
  if (item.cantidad <= 0) carrito = carrito.filter((i) => i.id !== id);
  guardarCarrito();
  dibujarCarrito();
}

function totalCarrito() {
  return carrito.reduce((suma, i) => {
    const p = buscarProducto(i.id);
    return p ? suma + p.precio * i.cantidad : suma;
  }, 0);
}

function dibujarCarrito() {
  // Quita productos que ya no existan en productos.js
  carrito = carrito.filter((i) => buscarProducto(i.id));

  const contenedor = document.getElementById("carritoItems");
  const cantidadTotal = carrito.reduce((s, i) => s + i.cantidad, 0);
  document.getElementById("carritoContador").textContent = cantidadTotal;
  document.getElementById("carritoTotal").textContent = formatoPrecio(totalCarrito());
  document.getElementById("enviarCarrito").disabled = carrito.length === 0;

  if (carrito.length === 0) {
    contenedor.innerHTML = `<p class="vacio">Todavía no agregaste productos.</p>`;
    return;
  }

  contenedor.innerHTML = carrito.map((i) => {
    const p = buscarProducto(i.id);
    return `
      <div class="carrito-item">
        <div>
          <h4>${p.nombre}</h4>
          <small>${formatoPrecio(p.precio)} c/u</small>
        </div>
        <div class="cantidad">
          <button data-menos="${p.id}" aria-label="Quitar uno">−</button>
          <span>${i.cantidad}</span>
          <button data-mas="${p.id}" aria-label="Agregar uno">+</button>
        </div>
        <strong>${formatoPrecio(p.precio * i.cantidad)}</strong>
      </div>`;
  }).join("");

  contenedor.querySelectorAll("[data-menos]").forEach((b) =>
    b.addEventListener("click", () => cambiarCantidad(b.dataset.menos, -1)));
  contenedor.querySelectorAll("[data-mas]").forEach((b) =>
    b.addEventListener("click", () => cambiarCantidad(b.dataset.mas, 1)));
}

// Mensaje con TODO el carrito
function mensajeCarrito() {
  const lineas = carrito.map((i) => {
    const p = buscarProducto(i.id);
    return `• ${i.cantidad} x *${p.nombre}* (cód. ${p.id}) — ${formatoPrecio(p.precio * i.cantidad)}`;
  });
  return `¡Hola Vale! 👋 Me interesan estos productos:\n\n` +
         lineas.join("\n") +
         `\n\n*Total: ${formatoPrecio(totalCarrito())}*\n\n¿Están disponibles?`;
}

// ---------- Abrir / cerrar carrito ----------
const panelCarrito = document.getElementById("carrito");
const fondoCarrito = document.getElementById("carritoFondo");

function abrirCarrito() {
  panelCarrito.classList.add("abierto");
  fondoCarrito.classList.add("visible");
}
function cerrarCarrito() {
  panelCarrito.classList.remove("abierto");
  fondoCarrito.classList.remove("visible");
}

document.getElementById("abrirCarrito").addEventListener("click", abrirCarrito);
document.getElementById("cerrarCarrito").addEventListener("click", cerrarCarrito);
fondoCarrito.addEventListener("click", cerrarCarrito);

document.getElementById("enviarCarrito").addEventListener("click", () => {
  if (carrito.length === 0) return;
  window.open(linkWhatsapp(mensajeCarrito()), "_blank");
});

document.getElementById("vaciarCarrito").addEventListener("click", () => {
  carrito = [];
  guardarCarrito();
  dibujarCarrito();
});

// ---------- Menú en celulares ----------
const navLinks = document.getElementById("navLinks");
document.getElementById("menuBtn").addEventListener("click", () => navLinks.classList.toggle("abierto"));
navLinks.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => navLinks.classList.remove("abierto")));

// ---------- Botón de contacto general ----------
document.getElementById("contactoWhatsapp").href =
  linkWhatsapp("¡Hola Vale! 👋 Vi tu página y quería hacerte una consulta.");
document.getElementById("contactoWhatsapp").target = "_blank";

// ---------- Arranque ----------
dibujarCategorias();
dibujarProductos();
dibujarCarrito();
