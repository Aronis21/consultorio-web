// =====================================================================
// sesion.js — Protege TODAS las páginas del panel.
// Se carga en cada página del panel, antes que su propio script.
// =====================================================================

// 1) Ocultar la página hasta confirmar que hay sesión (evita que se vea un instante).
document.documentElement.style.visibility = "hidden";

// 2) Promesa que las demás páginas esperan antes de pedir datos:
//    await sesionLista;
const sesionLista = db.auth.getSession().then(({ data }) => {
  if (!data.session) {
    location.href = "login.html"; // sin sesión: al login
    return null;
  }
  document.documentElement.style.visibility = "visible";
  return data.session;
});

// 3) Botón "Salir" del menú del panel
document.addEventListener("DOMContentLoaded", () => {
  const salir = document.getElementById("salir");
  if (salir) {
    salir.addEventListener("click", async () => {
      await db.auth.signOut();
      location.href = "login.html";
    });
  }
});

// 4) Si la sesión se cierra en otra pestaña, volver al login
db.auth.onAuthStateChange((evento) => {
  if (evento === "SIGNED_OUT") location.href = "login.html";
});
