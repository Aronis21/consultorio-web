// =====================================================================
// bloqueos.js — Bloquear días u horas (panel/bloqueos.html)
// =====================================================================

async function cargarBloqueos() {
  await sesionLista;
  const { data } = await db.from("bloqueos")
    .select("*")
    .gte("fecha", fechaISO(new Date())) // solo de hoy en adelante
    .order("fecha").order("hora");

  document.getElementById("lista-bloqueos").innerHTML = (data || []).map((b) => `
    <tr>
      <td>${fechaLarga(b.fecha)}</td>
      <td>${b.hora ? horaBonita(b.hora) : "Todo el día"}</td>
      <td>${escaparHTML(b.motivo || "")}</td>
      <td><button class="boton peligro" data-id="${b.id}">Quitar</button></td>
    </tr>`).join("") || `<tr><td colspan="4" class="gris">No hay bloqueos.</td></tr>`;

  // Botones "Quitar"
  document.querySelectorAll("#lista-bloqueos button").forEach((boton) => {
    boton.addEventListener("click", async () => {
      await db.from("bloqueos").delete().eq("id", Number(boton.dataset.id));
      cargarBloqueos();
    });
  });
}

document.getElementById("form-bloqueo").addEventListener("submit", async (e) => {
  e.preventDefault();
  const hora = document.getElementById("hora").value; // "" si está vacío
  const { error } = await db.from("bloqueos").insert({
    fecha: document.getElementById("fecha").value,
    hora: hora ? hora.slice(0, 2) + ":00" : null, // redondear a la hora en punto
    motivo: document.getElementById("motivo").value.trim() || null,
  });
  if (!error) {
    e.target.reset();
    cargarBloqueos();
  }
});

cargarBloqueos();
