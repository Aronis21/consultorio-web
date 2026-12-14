// =====================================================================
// horario.js — Horario semanal fijo (panel/horario.html)
// =====================================================================

const NOMBRES_DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const ORDEN = [1, 2, 3, 4, 5, 6, 0]; // mostrar de lunes a domingo

async function cargarHorario() {
  await sesionLista;
  const { data, error } = await db.from("horario").select("*");
  if (error) return;

  // Una fila de la tabla por cada día
  document.getElementById("filas-horario").innerHTML = ORDEN.map((dia) => {
    // Si falta la fila de ese día, usamos valores por defecto
    const h = data.find((x) => x.dia === dia) || { activo: false, hora_inicio: "09:00", hora_fin: "17:00" };
    return `
      <tr data-dia="${dia}">
        <td>${NOMBRES_DIAS[dia]}</td>
        <td><input type="checkbox" class="activo" ${h.activo ? "checked" : ""} style="width:auto"></td>
        <td><input type="time" class="inicio" step="3600" value="${h.hora_inicio.slice(0, 5)}"></td>
        <td><input type="time" class="fin" step="3600" value="${h.hora_fin.slice(0, 5)}"></td>
      </tr>`;
  }).join("");
}

document.getElementById("form-horario").addEventListener("submit", async (e) => {
  e.preventDefault();

  // Leer cada fila y armar la lista para guardar
  const filas = [...document.querySelectorAll("#filas-horario tr")].map((tr) => ({
    dia: Number(tr.dataset.dia),
    activo: tr.querySelector(".activo").checked,
    hora_inicio: tr.querySelector(".inicio").value,
    hora_fin: tr.querySelector(".fin").value,
  }));

  // Revisar que "hasta" sea después de "desde"
  const mal = filas.find((f) => f.activo && f.hora_fin <= f.hora_inicio);
  const caja = document.getElementById("mensaje-horario");
  if (mal) {
    caja.innerHTML = `<p class="mensaje error">En ${NOMBRES_DIAS[mal.dia]} la hora de fin debe ser después de la de inicio.</p>`;
    return;
  }

  // upsert = actualiza si existe, inserta si no existe
  const { error } = await db.from("horario").upsert(filas);
  caja.innerHTML = error
    ? `<p class="mensaje error">${escaparHTML(error.message)}</p>`
    : `<p class="mensaje exito">Horario guardado. Los pacientes ya ven las horas nuevas.</p>`;
});

cargarHorario();
