// =====================================================
//  CONFIGURACIÓN Y LISTA DE PRODUCTOS DE VALE JOYAS
//  Para agregar, quitar o cambiar productos, editá SOLO este archivo.
// =====================================================

// Número de WhatsApp de la vendedora.
// Formato: código de país + código de área + número, sin espacios, sin "+" y sin el 15.
// Ejemplo Argentina (CABA): 5491112345678
const WHATSAPP_NUMERO = "5491166378342";

// Categorías que aparecen como pestañas del catálogo
const CATEGORIAS = [
  { id: "anillos",   nombre: "Anillos" },
  { id: "collares",  nombre: "Collares" },
  { id: "aros",      nombre: "Aros" },
  { id: "pulseras",  nombre: "Pulseras" }
];

// Productos
//  - id: código único (no repetir)
//  - categoria: tiene que coincidir con un id de CATEGORIAS
//  - precio: número sin puntos ni signo $ (ej: 25000)
//  - imagen: ruta de la foto, ej: "img/anillo-luna.jpg". Si la dejás vacía ("") se muestra un ícono.
const PRODUCTOS = [
  // ---------- ANILLOS ----------
  { id: "AN01", categoria: "anillos", nombre: "Anillo Luna",     descripcion: "Plata 925 con aplique de oro en forma de luna.", precio: 18000, imagen: "" },
  { id: "AN02", categoria: "anillos", nombre: "Anillo Infinito", descripcion: "Plata 925 con detalle de oro.",                  precio: 16500, imagen: "" },
  { id: "AN03", categoria: "anillos", nombre: "Anillo Corazón",  descripcion: "Plata 925 con corazón bañado en oro.",           precio: 17000, imagen: "" },

  // ---------- COLLARES ----------
  { id: "CO01", categoria: "collares", nombre: "Collar Estrella", descripcion: "Cadena de plata 925 con dije de estrella en oro.", precio: 24000, imagen: "" },
  { id: "CO02", categoria: "collares", nombre: "Collar Inicial",  descripcion: "Plata 925 con inicial con aplique de oro.",        precio: 26000, imagen: "" },
  { id: "CO03", categoria: "collares", nombre: "Collar Perla",    descripcion: "Plata 925 con perla y detalle de oro.",            precio: 22500, imagen: "" },

  // ---------- AROS ----------
  { id: "AR01", categoria: "aros", nombre: "Aros Gota",     descripcion: "Plata 925 con gota de oro.",               precio: 14000, imagen: "" },
  { id: "AR02", categoria: "aros", nombre: "Argollas Mini", descripcion: "Argollitas de plata 925 con borde de oro.", precio: 12500, imagen: "" },
  { id: "AR03", categoria: "aros", nombre: "Aros Flor",     descripcion: "Plata 925 con centro de oro.",             precio: 13500, imagen: "" },

  // ---------- PULSERAS ----------
  { id: "PU01", categoria: "pulseras", nombre: "Pulsera Eslabón", descripcion: "Plata 925 con eslabones con apliques de oro.", precio: 28000, imagen: "" },
  { id: "PU02", categoria: "pulseras", nombre: "Pulsera Trébol",  descripcion: "Plata 925 con dije de trébol en oro.",         precio: 21000, imagen: "" },
  { id: "PU03", categoria: "pulseras", nombre: "Esclava Fina",    descripcion: "Esclava de plata 925 con detalle de oro.",     precio: 19500, imagen: "" }
];
