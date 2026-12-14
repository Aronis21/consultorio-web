// =====================================================================
// citas.js — Reserva de citas en citas.html
// Paso 1: modalidad · Paso 2: día y hora · Paso 3: datos del paciente
// =====================================================================

// "Estado" de la reserva: lo que la persona va eligiendo
const reserva = {
  modalidad: "presencial",
  fecha: null, // "2026-12-09"
  hora: null,  // "11:00:00"
};

// Mes que se está mostrando en el calendario (día 1 de ese mes)
const hoy = new Date();
let mesVisible = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

// Elementos de la página que usaremos varias veces
const calendario = document.getElementById("calendario");
const cajaHoras = document.getElementById("horas");
const botonContinuar = document.getElementById("continuar");
const dialogo = document.getElementById("dialogo");

// ---------------------------------------------------------------------
// PASO 1: elegir modalidad
// ---------------------------------------------------------------------
document.querySelectorAll("#modalidades button").forEach((boton) => {
  boton.addEventListener("click", () => {
    document.querySelectorAll("#modalidades button").forEach((b) => b.classList.remove("principal"));
    boton.classList.add("principal");
    reserva.modalidad = boton.dataset.modalidad;
  });
});

// ---------------------------------------------------------------------
// PASO 2: calendario
// ---------------------------------------------------------------------
async function pintarCalendario() {
  const anio = mesVisible.getFullYear();
  const mes = mesVisible.getMonth();
  const primerDia = new Date(anio, mes, 1);
  const ultimoDia = new Date(anio, mes + 1, 0); // día 0 del mes siguiente = último de este

  const nombreMes = primerDia.toLocaleDateString("es-PY", { month: "long", year: "numeric" });
  document.getElementById("titulo-mes").textContent =
    "2. " + nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1); // "Diciembre de 2026"

  // No dejamos ir a meses anteriores al actual
  document.getElementById("mes-anterior").disabled =
    anio === hoy.getFullYear() && mes === hoy.getMonth();

  calendario.innerHTML = `<p class="gris" style="grid-column:1/-1">Cargando…</p>`;

  // Preguntar a Supabase cuántas horas libres tiene cada día del mes
  const { data, error } = await db.rpc("dias_disponibles", {
    p_desde: fechaISO(primerDia),
    p_hasta: fechaISO(ultimoDia),
  });
  if (error) {
    calendario.innerHTML = `<p class="mensaje error" style="grid-column:1/-1">No se pudo cargar el calendario.</p>`;
    console.error(error);
    return;
  }

  // Convertimos la lista en un "diccionario": { "2026-12-09": {libres: 5, laborable: true}, ... }
  const infoPorDia = {};
  data.forEach((fila) => { infoPorDia[fila.fecha] = fila; });

  // Encabezados L M M J V S D
  let html = ["L", "M", "M", "J", "V", "S", "D"]
    .map((d) => `<div class="nombre-dia">${d}</div>`).join("");

  // Espacios vacíos antes del día 1 (la semana empieza en lunes)
  const huecos = (primerDia.getDay() + 6) % 7;
  for (let i = 0; i < huecos; i++) html += `<span class="dia vacio"></span>`;

  // Un botón por cada día del mes
  for (let d = 1; d <= ultimoDia.getDate(); d++) {
    const iso = fechaISO(new Date(anio, mes, d));
    const info = infoPorDia[iso] || { libres: 0, laborable: false };
    const libres = info.libres;

    let clase = "dia";
    if (!info.laborable) clase += " no-laborable";   // gris
    else if (libres === 0) clase += " lleno";         // rojo
    if (iso === reserva.fecha) clase += " elegido";

    const desactivado = libres === 0 ? "disabled" : "";
    html += `<button class="${clase}" data-fecha="${iso}" ${desactivado}>${d}</button>`;
  }
  calendario.innerHTML = html;

  // Al hacer clic en un día disponible, mostrar sus horas
  calendario.querySelectorAll(".dia[data-fecha]:not([disabled])").forEach((boton) => {
    boton.addEventListener("click", () => elegirDia(boton.dataset.fecha));
  });
}

async function elegirDia(iso) {
  reserva.fecha = iso;
  reserva.hora = null;
  botonContinuar.disabled = true;

  // Marcar el día elegido
  calendario.querySelectorAll(".dia").forEach((b) => b.classList.toggle("elegido", b.dataset.fecha === iso));

  document.getElementById("titulo-horas").textContent = "Horarios del " + fechaLarga(iso);
  document.getElementById("ayuda-horas").textContent = "Cargando horas…";
  cajaHoras.innerHTML = "";

  const { data, error } = await db.rpc("horas_disponibles", { p_fecha: iso });
  if (error || data.length === 0) {
    document.getElementById("ayuda-horas").textContent = "No quedan horas libres este día.";
    return;
  }

  document.getElementById("ayuda-horas").textContent = "Toca una hora:";
  // La función devuelve una lista de horas: ["09:00:00", "10:00:00", ...]
  cajaHoras.innerHTML = data.map((fila) => {
    const hora = typeof fila === "string" ? fila : fila.horas_disponibles;
    return `<button class="boton" data-hora="${hora}">${horaBonita(hora)}</button>`;
  }).join("");

  cajaHoras.querySelectorAll("button").forEach((boton) => {
    boton.addEventListener("click", () => {
      cajaHoras.querySelectorAll("button").forEach((b) => b.classList.remove("elegida"));
      boton.classList.add("elegida");
      reserva.hora = boton.dataset.hora;
      botonContinuar.disabled = false;
    });
  });
}

document.getElementById("mes-anterior").addEventListener("click", () => {
  mesVisible = new Date(mesVisible.getFullYear(), mesVisible.getMonth() - 1, 1);
  pintarCalendario();
});
document.getElementById("mes-siguiente").addEventListener("click", () => {
  mesVisible = new Date(mesVisible.getFullYear(), mesVisible.getMonth() + 1, 1);
  pintarCalendario();
});

// ---------------------------------------------------------------------
// PASO 3: cuadro de diálogo con los datos
// ---------------------------------------------------------------------
botonContinuar.addEventListener("click", () => {
  document.getElementById("resumen-cita").textContent =
    `${reserva.modalidad === "virtual" ? "Virtual" : "Presencial"} · ${fechaLarga(reserva.fecha)} · ${horaBonita(reserva.hora)}`;
  document.getElementById("error-formulario").classList.add("oculto");
  dialogo.showModal(); // abre el cuadro de diálogo
});

document.getElementById("volver").addEventListener("click", () => dialogo.close());

document.getElementById("formulario").addEventListener("submit", async (evento) => {
  evento.preventDefault(); // que no recargue la página
  const valor = (id) => document.getElementById(id).value.trim();
  const botonConfirmar = document.getElementById("confirmar");
  const cajaError = document.getElementById("error-formulario");

  botonConfirmar.disabled = true;
  botonConfirmar.textContent = "Enviando…";

  // Llamar a la función reservar_cita que creamos en Supabase
  const { error } = await db.rpc("reservar_cita", {
    p_fecha: reserva.fecha,
    p_hora: reserva.hora,
    p_modalidad: reserva.modalidad,
    p_tipo: valor("tipo"),
    p_nombre: valor("nombre"),
    p_cedula: valor("cedula"),
    p_telefono: valor("telefono"),
    p_email: valor("email"),
    p_fecha_nacimiento: valor("nacimiento") || null,
    p_sexo: valor("sexo") || null,
    p_diagnostico_previo: valor("diagnostico"),
    p_referido_por: valor("referido"),
    p_motivo: valor("motivo"),
  });

  botonConfirmar.disabled = false;
  botonConfirmar.textContent = "Confirmar cita";

  if (error) {
    // El mensaje viene de la función SQL (por ejemplo, "Ese horario ya no está disponible")
    cajaError.textContent = error.message;
    cajaError.classList.remove("oculto");
    return;
  }

  // Todo bien: cerrar el diálogo y mostrar el mensaje de éxito
  dialogo.close();
  document.querySelectorAll(".paso, .citas").forEach((el) => el.classList.add("oculto"));
  document.getElementById("texto-exito").textContent =
    `Pediste una cita ${reserva.modalidad} para el ${fechaLarga(reserva.fecha)}, ${aLaHora(reserva.hora)}`;
  document.getElementById("exito").classList.remove("oculto");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// ---------------------------------------------------------------------
// Arrancar
// ---------------------------------------------------------------------
pintarCalendario();
