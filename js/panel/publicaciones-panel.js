// =====================================================================
// publicaciones-panel.js — Crear, editar y borrar publicaciones
// (panel/publicaciones.html)
// =====================================================================

let publicaciones = [];
let editandoId = null; // null = creando una nueva

// Convierte un título en "slug" para la dirección:
// "Cómo dormir mejor" -> "como-dormir-mejor"
function crearSlug(texto) {
  return texto.toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "") // quitar tildes
    .replace(/[^a-z0-9]+/g, "-")                        // espacios y signos -> guion
    .replace(/(^-|-$)/g, "");                           // sin guiones al inicio/fin
}

async function cargarLista() {
  await sesionLista;
  const { data } = await db.from("publicaciones").select("*").order("fecha", { ascending: false });
  publicaciones = data || [];

  document.getElementById("lista-publicaciones").innerHTML = publicaciones.map((p) => `
    <tr>
      <td>${fechaCorta(p.fecha)}</td>
      <td>${escaparHTML(p.titulo)} ${p.destacado ? '<span class="etiqueta">Destacada</span>' : ""}</td>
      <td>${p.tipo === "frase" ? "Frase" : "Artículo"}</td>
      <td>${p.publicada ? "Publicada" : '<span class="gris">Borrador</span>'}</td>
      <td><button class="boton" data-id="${p.id}">Editar</button></td>
    </tr>`).join("") || `<tr><td colspan="5" class="gris">Aún no hay publicaciones.</td></tr>`;

  document.querySelectorAll("#lista-publicaciones button").forEach((b) =>
    b.addEventListener("click", () => editar(Number(b.dataset.id))));
}

// Llenar el formulario con una publicación para editarla
function editar(id) {
  const p = publicaciones.find((x) => x.id === id);
  editandoId = id;
  document.getElementById("titulo-form").textContent = "Editar publicación";
  document.getElementById("titulo").value = p.titulo;
  document.getElementById("tipo").value = p.tipo;
  document.getElementById("categoria").value = p.categoria || "";
  document.getElementById("resumen").value = p.resumen || "";
  document.getElementById("contenido").value = p.contenido || "";
  document.getElementById("destacado").checked = p.destacado;
  document.getElementById("publicada").checked = p.publicada;
  document.getElementById("borrar").classList.remove("oculto");
  document.getElementById("mensaje-publicacion").innerHTML = "";
}

function limpiar() {
  editandoId = null;
  document.getElementById("form-publicacion").reset();
  document.getElementById("titulo-form").textContent = "Nueva publicación";
  document.getElementById("borrar").classList.add("oculto");
}

// Subir la imagen a Supabase Storage y devolver su dirección pública
async function subirImagen(archivo) {
  const nombre = `${Date.now()}-${crearSlug(archivo.name)}`;
  const { error } = await db.storage.from("imagenes").upload(nombre, archivo);
  if (error) throw error;
  return db.storage.from("imagenes").getPublicUrl(nombre).data.publicUrl;
}

document.getElementById("form-publicacion").addEventListener("submit", async (e) => {
  e.preventDefault();
  const caja = document.getElementById("mensaje-publicacion");
  const titulo = document.getElementById("titulo").value.trim();

  const datos = {
    titulo,
    slug: crearSlug(titulo),
    tipo: document.getElementById("tipo").value,
    categoria: document.getElementById("categoria").value.trim() || null,
    resumen: document.getElementById("resumen").value.trim() || null,
    contenido: document.getElementById("contenido").value.trim() || null,
    destacado: document.getElementById("destacado").checked,
    publicada: document.getElementById("publicada").checked,
  };

  try {
    const archivo = document.getElementById("imagen").files[0];
    if (archivo) datos.imagen_url = await subirImagen(archivo);

    // Solo puede haber una destacada: si esta lo es, quitar la marca a las demás
    if (datos.destacado) {
      await db.from("publicaciones").update({ destacado: false }).neq("id", editandoId ?? 0);
    }

    const { error } = editandoId
      ? await db.from("publicaciones").update(datos).eq("id", editandoId)
      : await db.from("publicaciones").insert(datos);
    if (error) throw error;

    caja.innerHTML = `<p class="mensaje exito">Guardado.</p>`;
    limpiar();
    cargarLista();
  } catch (error) {
    // El error más común: ya existe otra publicación con el mismo título
    caja.innerHTML = `<p class="mensaje error">${escaparHTML(error.message)}</p>`;
  }
});

document.getElementById("borrar").addEventListener("click", async () => {
  if (!editandoId) return;
  await db.from("publicaciones").delete().eq("id", editandoId);
  limpiar();
  cargarLista();
});

document.getElementById("nueva").addEventListener("click", limpiar);

cargarLista();
