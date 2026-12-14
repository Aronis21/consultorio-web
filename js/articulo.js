// =====================================================================
// articulo.js — Muestra UNA publicación completa en articulo.html
// La dirección trae el nombre del artículo: articulo.html?slug=dormir-mejor
// =====================================================================

async function cargarArticulo() {
  const caja = document.getElementById("articulo");

  // 1) Leer el "slug" de la dirección de la página
  const slug = new URLSearchParams(location.search).get("slug");
  if (!slug) {
    caja.innerHTML = `<p>No se indicó qué publicación mostrar. <a href="psicologia.html">Volver</a></p>`;
    return;
  }

  // 2) Pedir esa publicación a Supabase. maybeSingle() devuelve una sola fila o null.
  const { data: pub, error } = await db
    .from("publicaciones")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !pub) {
    caja.innerHTML = `<p>No encontramos esta publicación. <a href="psicologia.html">Ver todas</a></p>`;
    return;
  }

  // 3) Convertir el texto en párrafos: cada línea en blanco separa un párrafo.
  const parrafos = (pub.contenido || pub.resumen || "")
    .split(/\n\s*\n/)
    .map((p) => `<p>${escaparHTML(p.trim())}</p>`)
    .join("");

  document.title = pub.titulo;
  caja.innerHTML = `
    <a href="psicologia.html">← Todas las publicaciones</a>
    <h1 style="margin-top:16px">${escaparHTML(pub.titulo)}</h1>
    <div class="gris">${fechaCorta(pub.fecha)} ${pub.categoria ? "· " + escaparHTML(pub.categoria) : ""}</div>
    ${pub.imagen_url ? `<img class="imagen-entrada" src="${escaparHTML(pub.imagen_url)}" alt="">` : ""}
    ${parrafos}
    <div class="tarjeta resaltada" style="margin-top:32px">
      <strong>¿Te identificas con lo que leíste?</strong>
      <p class="gris">Puedes agendar una consulta presencial o virtual.</p>
      <a class="boton principal" href="citas.html">Agendar cita</a>
    </div>`;
}

cargarArticulo();
