// =====================================================================
// agenda.js — Agenda semanal y ficha de cita (panel/index.html)
// =====================================================================

let lunes = lunesDe(new Date()); // primer día de la semana que se ve
let citasSemana = [];            // citas cargadas de la semana

// Devuelve el lunes de la semana de una fecha
function lunesDe(fecha) {
  const d = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  const diasDesdeLunes = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - diasDesdeLunes);
  return d;
}

function sumarDias(fecha, dias) {
  const d = new Date(fecha);
  d.setDate(d.getDate() + dias);
  return d;
}

// ---------------------------------------------------------------------
// 1) Cargar citas y bloqueos de la semana y dibujar las 7 columnas
// ---------------------------------------------------------------------
async function cargarSemana() {
  await sesionLista; // esperar a confirmar que la doctora inició sesión

  const desde = fechaISO(lunes);
  const hasta = fechaISO(sumarDias(lunes, 6));
  document.getElementById("titulo-semana").textContent =
    `Semana del ${fechaCorta(desde)} al ${fechaCorta(hasta)}`;

  // Citas con los datos del paciente: "pacientes(...)" une las dos tablas
  const { data: citas, error } = await db
    .from("citas")
    .select("*, pacientes(id, codigo, nombre, cedula, telefono, email)")
    .gte("fecha", desde)
    .lte("fecha", hasta)
    .order("hora");

  const { data: bloqueos } = await db
    .from("bloqueos")
    .select("*")
    .gte("fecha", desde)
    .lte("fecha", hasta);

  if (error) {
    document.getElementById("semana").innerHTML = `<p class="mensaje error">Error al cargar: ${escaparHTML(error.message)}</p>`;
    return;
  }
  citasSemana = citas;

  let html = "";
  for (let i = 0; i < 7; i++) {
    const iso = fechaISO(sumarDias(lunes, i));
    const delDia = citas.filter((c) => c.fecha === iso);
    const bloqueosDelDia = (bloqueos || []).filter((b) => b.fecha === iso);

    html += `<div class="columna-dia"><h3>${fechaDiaCorto(iso)}</h3>`;
    bloqueosDelDia.forEach((b) => {
      html += `<div class="bloqueo-mini">Bloqueado ${b.hora ? horaBonita(b.hora) : "todo el día"}${b.motivo ? " · " + escaparHTML(b.motivo) : ""}</div>`;
    });
    delDia.forEach((c) => {
      html += `<button class="cita-mini ${c.estado}" data-id="${c.id}">
                 <strong>${horaBonita(c.hora)}</strong><br>${escaparHTML(c.pacientes.nombre)}
               </button>`;
    });
    if (delDia.length === 0 && bloqueosDelDia.length === 0) html += `<p class="gris" style="font-size:.8rem">Sin citas</p>`;
    html += `</div>`;
  }
  document.getElementById("semana").innerHTML = html;

  document.querySelectorAll(".cita-mini").forEach((boton) => {
    boton.addEventListener("click", () => mostrarFicha(Number(boton.dataset.id)));
  });
}

// ---------------------------------------------------------------------
// 2) Ficha de la cita con los botones Aprobar / Rechazar / WhatsApp
// ---------------------------------------------------------------------
function mostrarFicha(id) {
  const c = citasSemana.find((x) => x.id === id);
  const p = c.pacientes;
  const colorEstado = { pendiente: "var(--color-pendiente)", aprobada: "var(--color-principal)", rechazada: "var(--color-rechazada)" }[c.estado];

  document.getElementById("ficha").innerHTML = `
    <h2>Ficha de la cita</h2>
    <strong style="color:${colorEstado};text-transform:capitalize">${c.estado}</strong>
    · ${fechaLarga(c.fecha)}, ${horaBonita(c.hora)}
    <dl>
      <dt>Paciente</dt><dd>${escaparHTML(p.nombre)}</dd>
      <dt>Cédula</dt><dd>${escaparHTML(p.cedula)} · <a href="paciente.html?id=${p.id}">${escaparHTML(p.codigo)}</a></dd>
      <dt>Modalidad</dt><dd>${c.modalidad === "virtual" ? "Virtual" : "Presencial"} · ${c.tipo === "primera" ? "Primera vez" : "Seguimiento"}</dd>
      <dt>Teléfono</dt><dd>${escaparHTML(c.contacto_telefono || p.telefono)}</dd>
      <dt>Correo</dt><dd>${escaparHTML(c.contacto_email || p.email || "—")}</dd>
      <dt>Motivo</dt><dd>${escaparHTML(c.motivo || "—")}</dd>
      <dt>Diagnóstico previo</dt><dd>${escaparHTML(c.diagnostico_previo || "—")}</dd>
      <dt>Referido por</dt><dd>${escaparHTML(c.referido_por || "—")}</dd>
    </dl>

    ${c.modalidad === "virtual" ? `
      <label for="enlace">Enlace de la videollamada</label>
      <input id="enlace" placeholder="https://meet.google.com/..." value="${escaparHTML(c.enlace_virtual || "")}">` : ""}

    <div class="botones">
      <button class="boton principal" id="aprobar">Aprobar</button>
      <button class="boton peligro" id="rechazar">Rechazar</button>
    </div>
    <div class="botones">
      <a class="boton aviso" target="_blank" rel="noopener" id="whatsapp">Avisar por WhatsApp</a>
    </div>
    <div id="mensaje-ficha"></div>`;

  // Mensaje de WhatsApp ya escrito según el estado de la cita
  const textoWhatsApp = mensajeWhatsApp(c);
  document.getElementById("whatsapp").href = enlaceWhatsApp(c.contacto_telefono || p.telefono, textoWhatsApp);

  document.getElementById("aprobar").addEventListener("click", () => cambiarEstado(c, "aprobada"));
  document.getElementById("rechazar").addEventListener("click", () => cambiarEstado(c, "rechazada"));
}

function mensajeWhatsApp(c) {
  const cuando = `${fechaLarga(c.fecha)}, ${aLaHora(c.hora)}`;
  if (c.estado === "aprobada") {
    const lugar = c.modalidad === "virtual"
      ? `Enlace de la videollamada: ${c.enlace_virtual || "(te lo envío pronto)"}`
      : `Dirección: ${CONFIG.DIRECCION}`;
    return `Hola ${c.pacientes.nombre}, tu cita del ${cuando} está confirmada. ${lugar}`;
  }
  if (c.estado === "rechazada") {
    return `Hola ${c.pacientes.nombre}, no puedo atenderte el ${cuando}. ¿Te parece si buscamos otro horario?`;
  }
  return `Hola ${c.pacientes.nombre}, recibí tu solicitud de cita para el ${cuando}.`;
}

// ---------------------------------------------------------------------
// 3) Guardar el nuevo estado. Al cambiar, Supabase dispara el correo
//    automático al paciente (lo configuramos en el capítulo de avisos).
// ---------------------------------------------------------------------
async function cambiarEstado(cita, nuevoEstado) {
  const cambios = { estado: nuevoEstado };
  const campoEnlace = document.getElementById("enlace");
  if (campoEnlace) cambios.enlace_virtual = campoEnlace.value.trim() || null;

  const { error } = await db.from("citas").update(cambios).eq("id", cita.id);

  const caja = document.getElementById("mensaje-ficha");
  if (error) {
    caja.innerHTML = `<p class="mensaje error">${escaparHTML(error.message)}</p>`;
    return;
  }
  await cargarSemana();
  mostrarFicha(cita.id);
  document.getElementById("mensaje-ficha").innerHTML =
    `<p class="mensaje exito">Cita ${nuevoEstado}. Se envió el correo al paciente.</p>`;
}

// ---------------------------------------------------------------------
// 4) Botones para moverse entre semanas
// ---------------------------------------------------------------------
document.getElementById("semana-anterior").addEventListener("click", () => { lunes = sumarDias(lunes, -7); cargarSemana(); });
document.getElementById("semana-siguiente").addEventListener("click", () => { lunes = sumarDias(lunes, 7); cargarSemana(); });
document.getElementById("semana-actual").addEventListener("click", () => { lunes = lunesDe(new Date()); cargarSemana(); });

cargarSemana();
