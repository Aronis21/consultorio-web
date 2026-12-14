// =====================================================================
// paciente.js — Historia clínica de un paciente (panel/paciente.html?id=5)
// =====================================================================

const idPaciente = Number(new URLSearchParams(location.search).get("id"));

// ---------------------------------------------------------------------
// 1) Cargar todo: datos, notas e historial de citas
// ---------------------------------------------------------------------
async function cargarHistoria() {
  await sesionLista;

  const { data: p, error } = await db.from("pacientes").select("*").eq("id", idPaciente).maybeSingle();
  if (error || !p) {
    document.getElementById("datos-paciente").innerHTML = `<p class="mensaje error">No se encontró el paciente.</p>`;
    return;
  }

  document.getElementById("titulo-historia").textContent = `Historia clínica · ${p.codigo}`;
  document.getElementById("datos-paciente").innerHTML = `
    <h2>${escaparHTML(p.nombre)}</h2>
    <dl>
      <dt>Código</dt><dd><strong>${escaparHTML(p.codigo)}</strong></dd>
      <dt>Cédula</dt><dd>${escaparHTML(p.cedula)}</dd>
      <dt>Nacimiento</dt><dd>${p.fecha_nacimiento ? fechaCorta(p.fecha_nacimiento) : "—"}</dd>
      <dt>Sexo</dt><dd>${escaparHTML(p.sexo || "—")}</dd>
      <dt>Teléfono</dt><dd>${escaparHTML(p.telefono)}</dd>
      <dt>Correo</dt><dd>${escaparHTML(p.email || "—")}</dd>
    </dl>
    <a class="boton" target="_blank" rel="noopener"
       href="${enlaceWhatsApp(p.telefono, "Hola " + p.nombre + ", ")}">WhatsApp</a>`;

  document.getElementById("diagnostico").value = p.diagnostico_actual || "";
  document.getElementById("plan").value = p.plan || "";

  cargarNotas();
  cargarHistorial();
}

async function cargarNotas() {
  const { data } = await db.from("notas").select("*").eq("paciente_id", idPaciente).order("fecha", { ascending: false }).order("id", { ascending: false });
  document.getElementById("notas").innerHTML = (data || []).length
    ? data.map((n) => `<div class="nota"><strong>${fechaCorta(n.fecha)}</strong><br>${escaparHTML(n.texto)}</div>`).join("")
    : `<p class="gris">Todavía no hay notas.</p>`;
}

async function cargarHistorial() {
  const { data } = await db.from("citas").select("fecha, hora, tipo, modalidad, estado, motivo")
    .eq("paciente_id", idPaciente).order("fecha", { ascending: false });
  document.getElementById("historial").innerHTML = (data || []).map((c) => `
    <tr>
      <td>${fechaCorta(c.fecha)} ${horaBonita(c.hora)}</td>
      <td>${c.tipo === "primera" ? "Primera vez" : "Seguimiento"} · ${c.modalidad}</td>
      <td style="text-transform:capitalize">${c.estado}</td>
      <td class="gris">${escaparHTML(c.motivo || "")}</td>
    </tr>`).join("") || `<tr><td class="gris">Sin citas.</td></tr>`;
}

// ---------------------------------------------------------------------
// 2) Guardar diagnóstico y plan
// ---------------------------------------------------------------------
document.getElementById("form-diagnostico").addEventListener("submit", async (e) => {
  e.preventDefault();
  const { error } = await db.from("pacientes").update({
    diagnostico_actual: document.getElementById("diagnostico").value.trim() || null,
    plan: document.getElementById("plan").value.trim() || null,
  }).eq("id", idPaciente);
  document.getElementById("guardado").textContent = error ? " Error al guardar." : " Guardado ✓";
});

// ---------------------------------------------------------------------
// 3) Agregar una nota de sesión
// ---------------------------------------------------------------------
document.getElementById("form-nota").addEventListener("submit", async (e) => {
  e.preventDefault();
  const campo = document.getElementById("texto-nota");
  const { error } = await db.from("notas").insert({ paciente_id: idPaciente, texto: campo.value.trim() });
  if (!error) {
    campo.value = "";
    cargarNotas();
  }
});

cargarHistoria();
