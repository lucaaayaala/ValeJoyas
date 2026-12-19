// =====================================================
//  LÓGICA DE LA PÁGINA: catálogo desde Supabase, carrito, WhatsApp y visor de fotos
//  (las credenciales y el WhatsApp están en supabase-config.js)
// =====================================================

// ---------- Configuración ----------
const CATEGORIAS = [
  { id: "todos", nombre: "Todos" },
  { id: "anillos", nombre: "Anillos" },
  { id: "collares", nombre: "Collares" },
  { id: "aros", nombre: "Aros" },
  { id: "pulseras", nombre: "Pulseras" }
];

const WHATSAPP_NUMERO =
  typeof TELEFONO_WHATSAPP !== "undefined" ? TELEFONO_WHATSAPP : "";

let PRODUCTOS = [];
let cargando = true;

// ---------- Utilidades ----------
const escaparHTML = (texto) =>
  String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatoPrecio = (n) => "$ " + Number(n || 0).toLocaleString("es-AR");

const linkWhatsapp = (mensaje) =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;

const descripcionProducto = (p) => p.descripcion || p.material || "";

const buscarProducto = (id) =>
  PRODUCTOS.find((p) => String(p.id) === String(id));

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

  if (cargando) {
    contenedor.innerHTML = `<p class="vacio">Cargando catálogo...</p>`;
    return;
  }

  const lista =
    categoriaActual === "todos"
      ? PRODUCTOS
      : PRODUCTOS.filter((p) => (p.categoria || "").toLowerCase() === categoriaActual);

  if (lista.length === 0) {
    contenedor.innerHTML = `<p class="vacio">Pronto vas a encontrar productos acá.</p>`;
    return;
  }

  contenedor.innerHTML = lista.map((p) => {
    const idSeguro = escaparHTML(p.id);
    const nombreSeguro = escaparHTML(p.nombre);
    const descSegura = escaparHTML(descripcionProducto(p));

    return `
      <article class="producto">
        <div class="producto-img">
          ${p.imagen
            ? `<img src="${escaparHTML(p.imagen)}"
                    alt="${nombreSeguro}"
                    data-ver-foto="${idSeguro}"
                    loading="lazy">`
            : `<span>${ICONOS[(p.categoria || "").toLowerCase()] || "💎"}</span>`}
        </div>
        <div class="producto-info">
          <h3>${nombreSeguro}</h3>
          <p>${descSegura}</p>
          <span class="precio">${formatoPrecio(p.precio)}</span>
          <div class="producto-botones">
            <a class="btn btn-whatsapp btn-chico" href="${linkWhatsapp(mensajeProducto(p))}" target="_blank" rel="noopener">
              💬 Consultar
            </a>
            <button class="btn btn-borde btn-chico" data-agregar="${idSeguro}">+ Carrito</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  contenedor.querySelectorAll("[data-agregar]").forEach((btn) => {
    btn.addEventListener("click", () => agregarAlCarrito(btn.dataset.agregar));
  });
}

// Cargar productos desde Supabase
async function cargarProductos() {
  const contenedor = document.getElementById("productos");
  cargando = true;
  contenedor.innerHTML = `<p class="vacio">Cargando catálogo...</p>`;

  try {
    if (typeof supabaseClient === "undefined") {
      throw new Error("No se cargó supabase-config.js");
    }

    const { data, error } = await supabaseClient
      .from("productos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    PRODUCTOS = data || [];
    cargando = false;
    dibujarProductos();
    dibujarCarrito();
  } catch (err) {
    console.error("Error al cargar productos:", err);
    cargando = false;
    contenedor.innerHTML = `<p class="vacio">No se pudo cargar el catálogo. Revisá la conexión a Supabase.</p>`;
  }
}

// Mensaje para consultar UN producto
function mensajeProducto(p) {
  return `¡Hola Vale! 👋 Me interesa este producto:\n\n` +
         `💎 *${p.nombre}* (cód. ${p.id})\n` +
         `${descripcionProducto(p)}\n` +
         `Precio: ${formatoPrecio(p.precio)}\n\n` +
         `¿Está disponible?`;
}

// ---------- Visor de fotos (Lightbox) ----------
function iniciarLightbox() {
  if (document.querySelector(".vj-lightbox")) return;

  const modal = document.createElement("div");
  modal.className = "vj-lightbox";
  modal.innerHTML = `
    <button class="vj-lightbox-cerrar" type="button" aria-label="Cerrar foto">&times;</button>
    <img src="" alt="Foto ampliada">
    <div class="vj-lightbox-titulo"></div>
  `;
  document.body.appendChild(modal);

  const modalImg = modal.querySelector("img");
  const modalTitulo = modal.querySelector(".vj-lightbox-titulo");
  const btnCerrar = modal.querySelector(".vj-lightbox-cerrar");

  function abrirLightbox(src, alt, titulo) {
    if (!src) return;
    modalImg.src = src;
    modalImg.alt = alt || "Joya";
    modalTitulo.textContent = titulo || "";
    modal.classList.add("abierto");
    document.body.style.overflow = "hidden";
  }

  function cerrarLightbox() {
    modal.classList.remove("abierto");
    modalImg.src = "";
    document.body.style.overflow = "";
  }

  btnCerrar.addEventListener("click", cerrarLightbox);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) cerrarLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("abierto")) cerrarLightbox();
  });

  const gridProductos = document.getElementById("productos");
  if (gridProductos) {
    gridProductos.addEventListener("click", (e) => {
      const img = e.target.closest("img[data-ver-foto]");
      if (!img) return;
      const p = buscarProducto(img.dataset.verFoto);
      const src = (p && p.imagen) || img.currentSrc || img.src;
      const alt = p ? p.nombre : (img.alt || "Joya");
      const titulo = p ? `${p.nombre} — ${formatoPrecio(p.precio)}` : (img.alt || "");
      abrirLightbox(src, alt, titulo);
    });
  }
}

// ---------- Carrito ----------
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
  const p = buscarProducto(id);
  if (!p) return;

  const item = carrito.find((i) => String(i.id) === String(id));
  if (item) item.cantidad++;
  else carrito.push({ id: p.id, cantidad: 1 });
  guardarCarrito();
  dibujarCarrito();
  mostrarAviso(`${p.nombre} agregado al carrito 🛍️`);
}

function cambiarCantidad(id, cambio) {
  const item = carrito.find((i) => String(i.id) === String(id));
  if (!item) return;
  item.cantidad += cambio;
  if (item.cantidad <= 0) carrito = carrito.filter((i) => String(i.id) !== String(id));
  guardarCarrito();
  dibujarCarrito();
}

function totalCarrito() {
  return carrito.reduce((suma, i) => {
    const p = buscarProducto(i.id);
    return p ? suma + Number(p.precio) * i.cantidad : suma;
  }, 0);
}

function dibujarCarrito() {
  // Quita productos que ya no existan en Supabase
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
    const idSeguro = escaparHTML(p.id);
    return `
      <div class="carrito-item">
        <div>
          <h4>${escaparHTML(p.nombre)}</h4>
          <small>${formatoPrecio(p.precio)} c/u</small>
        </div>
        <div class="cantidad">
          <button data-menos="${idSeguro}" aria-label="Quitar uno">−</button>
          <span>${i.cantidad}</span>
          <button data-mas="${idSeguro}" aria-label="Agregar uno">+</button>
        </div>
        <strong>${formatoPrecio(Number(p.precio) * i.cantidad)}</strong>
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
    return `• ${i.cantidad} x *${p.nombre}* (cód. ${p.id}) — ${formatoPrecio(Number(p.precio) * i.cantidad)}`;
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
  window.open(linkWhatsapp(mensajeCarrito()), "_blank", "noopener");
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
iniciarLightbox();
dibujarCategorias();
cargarProductos();