// =====================================================================
// publicaciones.js — Muestra el blog en psicologia.html
// =====================================================================

let todas = [];             // todas las publicaciones que llegan de Supabase
let filtroTipo = "todo";    // "todo", "articulo" o "frase"
let filtroCategoria = null; // null = todas las categorías

// 1) Pedir las publicaciones a Supabase (solo llegan las publicadas,
//    porque así lo dice la regla de seguridad que escribimos en SQL).
async function cargarPublicaciones() {
  const { data, error } = await db
    .from("publicaciones")
    .select("slug, titulo, tipo, categoria, resumen, imagen_url, destacado, fecha")
    .order("fecha", { ascending: false });

  if (error) {
    document.getElementById("lista").innerHTML =
      `<p class="mensaje error">No se pudieron cargar las publicaciones.</p>`;
    console.error(error);
    return;
  }

  todas = data;
  pintarDestacado();
  pintarCategorias();
  pintarFraseDelDia();
  pintarLista();
}

// 2) La publicación destacada (la primera marcada como destacada,
//    o si no hay ninguna, el artículo más reciente).
function pintarDestacado() {
  const caja = document.getElementById("destacado");
  const pub = todas.find((p) => p.destacado) || todas.find((p) => p.tipo === "articulo");
  if (!pub) { caja.innerHTML = ""; return; }

  caja.innerHTML = `
    <article class="tarjeta destacado">
      ${imagen(pub)}
      <div>
        <span class="etiqueta">Destacado · ${pub.tipo === "frase" ? "Frase" : "Artículo"}</span>
        <h2 style="margin-top:8px">${escaparHTML(pub.titulo)}</h2>
        <p class="gris">${escaparHTML(pub.resumen)}</p>
        <a class="boton" href="articulo.html?slug=${encodeURIComponent(pub.slug)}">Leer más</a>
      </div>
    </article>`;
}

// 3) La lista de entradas, aplicando los filtros elegidos.
function pintarLista() {
  const lista = document.getElementById("lista");
  const visibles = todas.filter((p) =>
    (filtroTipo === "todo" || p.tipo === filtroTipo) &&
    (filtroCategoria === null || p.categoria === filtroCategoria)
  );

  if (visibles.length === 0) {
    lista.innerHTML = `<p class="gris">No hay publicaciones con ese filtro.</p>`;
    return;
  }

  // .map() convierte cada publicación en un bloque de HTML; .join("") los une
  lista.innerHTML = visibles.map((p) => `
    <article class="tarjeta entrada">
      ${imagen(p)}
      <div>
        <h3>${escaparHTML(p.titulo)}</h3>
        <div class="meta">${fechaCorta(p.fecha)} · ${p.tipo === "frase" ? "Frase" : "Artículo"}
          ${p.categoria ? "· " + escaparHTML(p.categoria) : ""}</div>
        <div class="gris">${escaparHTML(p.resumen)}</div>
      </div>
      <a class="leer" href="articulo.html?slug=${encodeURIComponent(p.slug)}">Leer más</a>
    </article>`).join("");
}

// 4) Categorías de la barra lateral (sin repetir).
function pintarCategorias() {
  const nombres = [...new Set(todas.map((p) => p.categoria).filter(Boolean))];
  const ul = document.getElementById("categorias");
  ul.innerHTML = `<li><button data-categoria="">Todas</button></li>` +
    nombres.map((c) => `<li><button data-categoria="${escaparHTML(c)}">${escaparHTML(c)}</button></li>`).join("");

  ul.querySelectorAll("button").forEach((boton) => {
    boton.addEventListener("click", () => {
      filtroCategoria = boton.dataset.categoria || null;
      pintarLista();
    });
  });
}

// 5) Frase del día: la frase más reciente.
function pintarFraseDelDia() {
  const frase = todas.find((p) => p.tipo === "frase");
  document.getElementById("frase-del-dia").textContent = frase ? `“${frase.titulo}”` : "—";
}

// Ayuda: imagen de la publicación, o un recuadro de color si no tiene.
function imagen(pub) {
  // Las frases no llevan foto: mostramos unas comillas grandes
  if (!pub.imagen_url && pub.tipo === "frase") return `<div class="imagen-entrada comillas">“</div>`;
  return pub.imagen_url
    ? `<img class="imagen-entrada" src="${escaparHTML(pub.imagen_url)}" alt="">`
    : `<div class="imagen-entrada"></div>`;
}

// 6) Botones de filtro por tipo.
document.querySelectorAll(".filtro").forEach((boton) => {
  boton.addEventListener("click", () => {
    document.querySelectorAll(".filtro").forEach((b) => b.classList.remove("activo"));
    boton.classList.add("activo");
    filtroTipo = boton.dataset.tipo;
    pintarLista();
  });
});

// Arrancar
cargarPublicaciones();
