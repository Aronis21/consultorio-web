// =====================================================================
// comun.js — Herramientas que usan TODAS las páginas.
// Se carga después de config.js y de la librería de Supabase.
// =====================================================================

// 1) Conexión con Supabase. "db" es la variable que usaremos en todos
//    los demás archivos para leer y guardar datos.
//    En modo demostración usamos la base falsa de demo.js.
const db = CONFIG.MODO_DEMO
  ? crearBaseDemo()
  : supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);

// 2) Convierte un texto a "seguro" antes de meterlo en el HTML.
//    Evita que alguien escriba código malicioso en un formulario.
function escaparHTML(texto) {
  return String(texto ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// 3) Fechas. Supabase guarda las fechas como "2026-12-09".
//    fechaISO(objetoDate) -> "2026-12-09" (sin problemas de zona horaria)
function fechaISO(fecha) {
  const a = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, "0");
  const d = String(fecha.getDate()).padStart(2, "0");
  return `${a}-${m}-${d}`;
}

// "2026-12-09" -> objeto Date a las 00:00 hora local
function crearFecha(textoISO) {
  const [a, m, d] = textoISO.split("-").map(Number);
  return new Date(a, m - 1, d);
}

// "2026-12-09" -> "martes 9 de diciembre"
function fechaLarga(textoISO) {
  return crearFecha(textoISO).toLocaleDateString("es-PY", {
    weekday: "long", day: "numeric", month: "long",
  });
}

// "2026-12-09" -> "Mar 9"  (para las columnas de la agenda)
function fechaDiaCorto(textoISO) {
  const t = crearFecha(textoISO).toLocaleDateString("es-PY", { weekday: "short", day: "numeric" });
  return t.charAt(0).toUpperCase() + t.slice(1);
}

// "2026-12-09" -> "9 dic 2026"
function fechaCorta(textoISO) {
  return crearFecha(textoISO).toLocaleDateString("es-PY", {
    day: "numeric", month: "short", year: "numeric",
  });
}

// "14:00:00" -> "2:00 p. m."
function horaBonita(textoHora) {
  const [h, m] = textoHora.split(":").map(Number);
  const sufijo = h < 12 ? "a. m." : "p. m.";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${sufijo}`;
}

// "13:00:00" -> "a la 1:00 p. m."   ·   "10:00:00" -> "a las 10:00 a. m."
function aLaHora(textoHora) {
  const h = Number(textoHora.split(":")[0]);
  return (h % 12 === 1 ? "a la " : "a las ") + horaBonita(textoHora);
}

// 4) Enlace de WhatsApp con un mensaje ya escrito.
//    Si el número es local de Paraguay (0981...), le agrega el código 595.
function enlaceWhatsApp(numero, mensaje) {
  let soloNumeros = String(numero).replace(/\D/g, "");
  if (soloNumeros.startsWith("0")) soloNumeros = "595" + soloNumeros.slice(1);
  return `https://wa.me/${soloNumeros}?text=${encodeURIComponent(mensaje)}`;
}

// 5) Al cargar cualquier página: rellenar los datos de contacto del pie.
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-whatsapp]").forEach((enlace) => {
    enlace.href = enlaceWhatsApp(CONFIG.WHATSAPP, "Hola, quisiera información sobre una consulta.");
  });
  document.querySelectorAll("[data-direccion]").forEach((el) => {
    el.textContent = CONFIG.DIRECCION;
  });
  document.querySelectorAll("[data-nombre-doctora]").forEach((el) => {
    el.textContent = CONFIG.NOMBRE_DOCTORA;
  });
  document.querySelectorAll("[data-anio]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
});
