// =====================================================================
// pacientes.js — Lista y buscador de pacientes (panel/pacientes.html)
// =====================================================================

async function buscarPacientes(texto) {
  await sesionLista;

  let consulta = db
    .from("pacientes")
    .select("id, codigo, nombre, cedula, telefono")
    .order("nombre")
    .limit(100);

  // Si escribió algo, filtrar por nombre, cédula o código.
  // ilike = "contiene", sin importar mayúsculas; % significa "cualquier texto".
  if (texto) {
    const t = texto.replaceAll(",", " "); // la coma tiene un significado especial en .or()
    consulta = consulta.or(`nombre.ilike.%${t}%,cedula.ilike.%${t}%,codigo.ilike.%${t}%`);
  }

  const { data, error } = await consulta;
  const tbody = document.getElementById("lista-pacientes");

  if (error) {
    tbody.innerHTML = `<tr><td colspan="5" class="mensaje error">${escaparHTML(error.message)}</td></tr>`;
    return;
  }
  if (data.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="gris">No hay pacientes que coincidan.</td></tr>`;
    return;
  }

  tbody.innerHTML = data.map((p) => `
    <tr>
      <td><strong>${escaparHTML(p.codigo)}</strong></td>
      <td>${escaparHTML(p.nombre)}</td>
      <td>${escaparHTML(p.cedula)}</td>
      <td>${escaparHTML(p.telefono)}</td>
      <td><a href="paciente.html?id=${p.id}">Ver historia</a></td>
    </tr>`).join("");
}

// Buscar mientras escribe, esperando 300 ms desde la última tecla
let temporizador;
document.getElementById("buscar").addEventListener("input", (e) => {
  clearTimeout(temporizador);
  temporizador = setTimeout(() => buscarPacientes(e.target.value.trim()), 300);
});

buscarPacientes("");
