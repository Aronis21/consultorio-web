// =====================================================================
// login.js — Inicio de sesión de la doctora (panel/login.html)
// =====================================================================

// Si ya tiene la sesión abierta, la mandamos directo a la agenda.
db.auth.getSession().then(({ data }) => {
  if (data.session) location.href = "index.html";
});

document.getElementById("formulario-login").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const cajaError = document.getElementById("error-login");
  const boton = document.getElementById("entrar");
  cajaError.classList.add("oculto");
  boton.disabled = true;

  // Supabase revisa el correo y la contraseña
  const { error } = await db.auth.signInWithPassword({
    email: document.getElementById("correo").value.trim(),
    password: document.getElementById("clave").value,
  });

  boton.disabled = false;
  if (error) {
    cajaError.textContent = "Correo o contraseña incorrectos.";
    cajaError.classList.remove("oculto");
    return;
  }
  location.href = "index.html"; // entró bien: ir a la agenda
});
