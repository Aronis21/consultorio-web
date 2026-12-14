// =====================================================================
// demo.js — MODO DEMOSTRACIÓN
//
// Sirve para enseñar la web a la clienta ANTES de conectar Supabase.
// Imita a Supabase con datos ficticios que se guardan solo en el
// navegador de quien la mira (localStorage). Nada sale de su computadora.
//
// Se activa con MODO_DEMO: true en config.js.
// Cuando conectes Supabase de verdad, pon MODO_DEMO: false.
// No hace falta borrar este archivo: si el modo está apagado, no hace nada.
//
// Se carga DESPUÉS de config.js y ANTES de comun.js.
// =====================================================================

const CLAVE_DEMO = "consultorio-demo-v1"; // nombre del "cajón" en localStorage

// ---------------------------------------------------------------------
// 1) Ayudas para fechas (comun.js todavía no se cargó)
// ---------------------------------------------------------------------
function demoFecha(diasDesdeHoy) {
  const d = new Date();
  d.setDate(d.getDate() + diasDesdeHoy);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${dia}`;
}

// Próximo día hábil (lunes a viernes) a partir de "n" días desde hoy
function demoDiaHabil(n) {
  let i = n;
  while ([0, 6].includes(new Date(Date.now() + i * 864e5).getDay())) i++;
  return demoFecha(i);
}

// ---------------------------------------------------------------------
// 2) Datos ficticios iniciales. Todos los nombres son inventados.
// ---------------------------------------------------------------------
function datosInicialesDemo() {
  return {
    horario: [
      { dia: 0, activo: false, hora_inicio: "09:00:00", hora_fin: "17:00:00" },
      { dia: 1, activo: true,  hora_inicio: "09:00:00", hora_fin: "17:00:00" },
      { dia: 2, activo: true,  hora_inicio: "09:00:00", hora_fin: "17:00:00" },
      { dia: 3, activo: true,  hora_inicio: "13:00:00", hora_fin: "19:00:00" },
      { dia: 4, activo: true,  hora_inicio: "09:00:00", hora_fin: "17:00:00" },
      { dia: 5, activo: true,  hora_inicio: "09:00:00", hora_fin: "13:00:00" },
      { dia: 6, activo: false, hora_inicio: "09:00:00", hora_fin: "12:00:00" },
    ],
    bloqueos: [
      { id: 1, fecha: demoDiaHabil(9), hora: null, motivo: "Congreso", creado: demoFecha(0) },
      { id: 2, fecha: demoDiaHabil(2), hora: "12:00:00", motivo: "Almuerzo", creado: demoFecha(0) },
    ],
    pacientes: [
      { id: 1, codigo: "PSI-0001", cedula: "4567890", nombre: "Laura Giménez", telefono: "0981 111 222", email: "laura@ejemplo.com",
        fecha_nacimiento: "1994-03-12", sexo: "Femenino", diagnostico_actual: "Ansiedad generalizada", plan: "Terapia semanal, técnicas de respiración", creado: demoFecha(-40) },
      { id: 2, codigo: "PSI-0002", cedula: "3456789", nombre: "Carlos Benítez", telefono: "0982 333 444", email: "carlos@ejemplo.com",
        fecha_nacimiento: "1988-07-25", sexo: "Masculino", diagnostico_actual: "Duelo", plan: "Sesiones quincenales", creado: demoFecha(-20) },
      { id: 3, codigo: "PSI-0003", cedula: "5678901", nombre: "Sofía Martínez", telefono: "0971 555 666", email: "sofia@ejemplo.com",
        fecha_nacimiento: "2008-11-02", sexo: "Femenino", diagnostico_actual: null, plan: null, creado: demoFecha(-2) },
      { id: 4, codigo: "PSI-0004", cedula: "2345678", nombre: "Miguel Ortiz", telefono: "0991 777 888", email: "miguel@ejemplo.com",
        fecha_nacimiento: "1979-01-30", sexo: "Masculino", diagnostico_actual: null, plan: null, creado: demoFecha(-1) },
      { id: 5, codigo: "PSI-0005", cedula: "1234567", nombre: "Patricia Duarte", telefono: "0983 222 111", email: "patricia@ejemplo.com",
        fecha_nacimiento: "1991-05-18", sexo: "Femenino", diagnostico_actual: "Estrés laboral", plan: "Sesiones semanales", creado: demoFecha(-30) },
      { id: 6, codigo: "PSI-0006", cedula: "6789012", nombre: "Diego Fernández", telefono: "0985 444 999", email: "diego@ejemplo.com",
        fecha_nacimiento: "2006-09-09", sexo: "Masculino", diagnostico_actual: null, plan: null, creado: demoFecha(-3) },
    ],
    citas: [
      { id: 1, paciente_id: 1, fecha: demoDiaHabil(1), hora: "10:00:00", modalidad: "presencial", tipo: "seguimiento",
        motivo: "Control semanal", diagnostico_previo: null, referido_por: null, contacto_telefono: "0981 111 222", contacto_email: "laura@ejemplo.com",
        estado: "aprobada", enlace_virtual: null, recordatorio_enviado: false, creado: demoFecha(-6) },
      { id: 2, paciente_id: 2, fecha: demoDiaHabil(1), hora: "15:00:00", modalidad: "virtual", tipo: "seguimiento",
        motivo: "Seguimiento", diagnostico_previo: null, referido_por: null, contacto_telefono: "0982 333 444", contacto_email: "carlos@ejemplo.com",
        estado: "aprobada", enlace_virtual: "https://meet.google.com/abc-defg-hij", recordatorio_enviado: false, creado: demoFecha(-5) },
      { id: 3, paciente_id: 3, fecha: demoDiaHabil(2), hora: "09:00:00", modalidad: "presencial", tipo: "primera",
        motivo: "Me cuesta concentrarme en el colegio y me siento muy nerviosa antes de los exámenes.", diagnostico_previo: null,
        referido_por: "Orientadora del colegio", contacto_telefono: "0971 555 666", contacto_email: "sofia@ejemplo.com",
        estado: "pendiente", enlace_virtual: null, recordatorio_enviado: false, creado: demoFecha(-2) },
      { id: 4, paciente_id: 4, fecha: demoDiaHabil(3), hora: "11:00:00", modalidad: "virtual", tipo: "primera",
        motivo: "Problemas para dormir desde hace meses.", diagnostico_previo: "Insomnio (médico clínico)", referido_por: null,
        contacto_telefono: "0991 777 888", contacto_email: "miguel@ejemplo.com",
        estado: "pendiente", enlace_virtual: null, recordatorio_enviado: false, creado: demoFecha(-1) },
      { id: 5, paciente_id: 1, fecha: demoFecha(-7), hora: "10:00:00", modalidad: "presencial", tipo: "seguimiento",
        motivo: "Control semanal", diagnostico_previo: null, referido_por: null, contacto_telefono: "0981 111 222", contacto_email: "laura@ejemplo.com",
        estado: "aprobada", enlace_virtual: null, recordatorio_enviado: true, creado: demoFecha(-14) },
      { id: 6, paciente_id: 5, fecha: demoDiaHabil(0), hora: "16:00:00", modalidad: "presencial", tipo: "seguimiento",
        motivo: "Seguimiento", diagnostico_previo: null, referido_por: null, contacto_telefono: "0983 222 111", contacto_email: "patricia@ejemplo.com",
        estado: "aprobada", enlace_virtual: null, recordatorio_enviado: true, creado: demoFecha(-7) },
      { id: 7, paciente_id: 6, fecha: demoDiaHabil(3), hora: "16:00:00", modalidad: "presencial", tipo: "primera",
        motivo: "Mis padres se separaron y me cuesta hablar del tema.", diagnostico_previo: null, referido_por: "Su madre",
        contacto_telefono: "0985 444 999", contacto_email: "diego@ejemplo.com",
        estado: "rechazada", enlace_virtual: null, recordatorio_enviado: false, creado: demoFecha(-3) },
      { id: 8, paciente_id: 6, fecha: demoDiaHabil(4), hora: "10:00:00", modalidad: "presencial", tipo: "primera",
        motivo: "Mis padres se separaron y me cuesta hablar del tema.", diagnostico_previo: null, referido_por: "Su madre",
        contacto_telefono: "0985 444 999", contacto_email: "diego@ejemplo.com",
        estado: "aprobada", enlace_virtual: null, recordatorio_enviado: false, creado: demoFecha(-3) },
      { id: 9, paciente_id: 5, fecha: demoDiaHabil(5), hora: "09:00:00", modalidad: "virtual", tipo: "seguimiento",
        motivo: "Seguimiento", diagnostico_previo: null, referido_por: null, contacto_telefono: "0983 222 111", contacto_email: "patricia@ejemplo.com",
        estado: "pendiente", enlace_virtual: null, recordatorio_enviado: false, creado: demoFecha(-1) },
      { id: 10, paciente_id: 2, fecha: demoDiaHabil(6), hora: "15:00:00", modalidad: "virtual", tipo: "seguimiento",
        motivo: "Seguimiento", diagnostico_previo: null, referido_por: null, contacto_telefono: "0982 333 444", contacto_email: "carlos@ejemplo.com",
        estado: "aprobada", enlace_virtual: "https://meet.google.com/abc-defg-hij", recordatorio_enviado: false, creado: demoFecha(-2) },
    ],
    notas: [
      { id: 1, paciente_id: 1, fecha: demoFecha(-7), texto: "Refiere menos crisis esta semana. Practicó la respiración diafragmática a diario.\nTarea: registro de pensamientos.", creado: demoFecha(-7) },
      { id: 2, paciente_id: 1, fecha: demoFecha(-14), texto: "Primera sesión. Ansiedad en el trabajo, dificultad para dormir. Se acuerda frecuencia semanal.", creado: demoFecha(-14) },
      { id: 3, paciente_id: 2, fecha: demoFecha(-10), texto: "Habla de su padre con más calma. Se trabaja en rutinas.", creado: demoFecha(-10) },
    ],
    publicaciones: [
      { id: 1, slug: "cinco-senales-ansiedad", titulo: "Cinco señales de que la ansiedad necesita atención", tipo: "articulo", categoria: "Ansiedad",
        resumen: "Sentir nervios es normal. Cuando la preocupación no se va y afecta tu día, conviene pedir ayuda.",
        contenido: "La ansiedad es una reacción natural del cuerpo ante un peligro o un reto.\n\nSin embargo, cuando aparece casi todos los días, sin un motivo claro, y te impide dormir, concentrarte o disfrutar, es momento de prestarle atención.\n\nEstas son cinco señales frecuentes: preocupación constante, problemas de sueño, tensión muscular, evitar lugares o personas, y sensación de que algo malo va a pasar.\n\nSi te identificas con varias, una consulta puede ayudarte a entender qué te pasa y a aprender herramientas para manejarlo.",
        imagen_url: "img/demo/ansiedad.svg", destacado: true, publicada: true, fecha: demoFecha(-2) },
      { id: 2, slug: "frase-paso-a-paso", titulo: "Un paso a la vez también es avanzar", tipo: "frase", categoria: "Autoestima",
        resumen: "Un paso a la vez también es avanzar.", contenido: null, imagen_url: null, destacado: false, publicada: true, fecha: demoFecha(-1) },
      { id: 3, slug: "dormir-mejor", titulo: "Seis hábitos para dormir mejor", tipo: "articulo", categoria: "Bienestar",
        resumen: "Pequeños cambios en la rutina de la noche que ayudan a descansar.",
        contenido: "Dormir bien es tan importante como comer bien.\n\nAcuéstate y levántate a la misma hora, incluso el fin de semana. Evita las pantallas una hora antes de dormir. Deja el café después del mediodía.\n\nSi en 20 minutos no te dormiste, levántate y haz algo tranquilo con poca luz hasta tener sueño.\n\nSi el insomnio dura más de un mes, consulta.",
        imagen_url: "img/demo/dormir.svg", destacado: false, publicada: true, fecha: demoFecha(-6) },
      { id: 4, slug: "hablar-emociones-familia", titulo: "Cómo hablar de emociones en familia", tipo: "articulo", categoria: "Familia",
        resumen: "Ideas sencillas para que en casa se pueda hablar de lo que sentimos sin miedo.",
        contenido: "Nombrar las emociones es el primer paso.\n\nUsa frases como \"me siento triste porque...\" en lugar de reproches. Escucha sin interrumpir y sin juzgar.\n\nBusca momentos tranquilos para conversar, no en medio de una discusión.",
        imagen_url: "img/demo/familia.svg", destacado: false, publicada: true, fecha: demoFecha(-10) },
      { id: 5, slug: "frase-pedir-ayuda", titulo: "Pedir ayuda es un acto de valentía", tipo: "frase", categoria: "Autoestima",
        resumen: "Pedir ayuda es un acto de valentía.", contenido: null, imagen_url: null, destacado: false, publicada: true, fecha: demoFecha(-15) },
      { id: 6, slug: "adolescentes-redes", titulo: "Adolescentes y redes sociales: cómo acompañar", tipo: "articulo", categoria: "Adolescencia",
        resumen: "Prohibir no suele funcionar. Conversar y poner acuerdos, sí.",
        contenido: "Las redes son parte de la vida de los adolescentes.\n\nEn lugar de prohibir, interésate por lo que ven y comparten. Pongan acuerdos juntos: horarios sin celular, nada de pantallas en la mesa.\n\nPresta atención a cambios de ánimo, aislamiento o problemas de sueño.",
        imagen_url: "img/demo/redes.svg", destacado: false, publicada: true, fecha: demoFecha(-21) },
      { id: 7, slug: "borrador-autocuidado", titulo: "Autocuidado sin culpa (borrador)", tipo: "articulo", categoria: "Bienestar",
        resumen: "Este es un borrador: no se ve en la web pública.", contenido: "Texto en preparación.",
        imagen_url: null, destacado: false, publicada: false, fecha: demoFecha(0) },
    ],
    sesion: false, // ¿la doctora "entró" al panel?
  };
}

// ---------------------------------------------------------------------
// 3) Leer y guardar los datos en localStorage
// ---------------------------------------------------------------------
function leerDemo() {
  try {
    const texto = localStorage.getItem(CLAVE_DEMO);
    if (texto) return JSON.parse(texto);
  } catch (e) { /* si el navegador no deja, seguimos con datos nuevos */ }
  return datosInicialesDemo();
}

function guardarDemo(datos) {
  try { localStorage.setItem(CLAVE_DEMO, JSON.stringify(datos)); } catch (e) { /* sin espacio: no pasa nada */ }
}

function reiniciarDemo() {
  try { localStorage.removeItem(CLAVE_DEMO); } catch (e) {}
  location.reload();
}

// Copia profunda: así nadie cambia los datos "por accidente"
const copiar = (x) => JSON.parse(JSON.stringify(x));

// ---------------------------------------------------------------------
// 4) Una "consulta" que se comporta como las de supabase-js:
//    db.from("tabla").select(...).eq(...).order(...)
//    Cada método agrega algo y devuelve la misma consulta.
//    Al final, "await" la ejecuta (gracias al método then).
// ---------------------------------------------------------------------
class ConsultaDemo {
  constructor(tabla) {
    this.tabla = tabla;
    this.accion = "select";
    this.columnas = "*";
    this.filtros = [];
    this.ordenes = [];
    this.limite = null;
    this.unaFila = false;
    this.valores = null;
  }

  select(columnas = "*") { this.columnas = columnas; return this; }
  insert(filas) { this.accion = "insert"; this.valores = filas; return this; }
  update(cambios) { this.accion = "update"; this.valores = cambios; return this; }
  upsert(filas) { this.accion = "upsert"; this.valores = filas; return this; }
  delete() { this.accion = "delete"; return this; }

  eq(col, v)  { this.filtros.push((f) => f[col] == v); return this; }
  neq(col, v) { this.filtros.push((f) => f[col] != v); return this; }
  gte(col, v) { this.filtros.push((f) => f[col] >= v); return this; }
  lte(col, v) { this.filtros.push((f) => f[col] <= v); return this; }

  // "nombre.ilike.%ana%,cedula.ilike.%ana%" -> alguna columna contiene "ana"
  or(texto) {
    const partes = texto.split(",").map((p) => {
      const [col, , patron] = p.split(".");
      return { col, buscado: patron.replaceAll("%", "").toLowerCase() };
    });
    this.filtros.push((f) => partes.some(({ col, buscado }) =>
      String(f[col] ?? "").toLowerCase().includes(buscado)));
    return this;
  }

  order(col, { ascending = true } = {}) { this.ordenes.push([col, ascending]); return this; }
  limit(n) { this.limite = n; return this; }
  maybeSingle() { this.unaFila = true; return this; }
  single() { this.unaFila = true; return this; }

  // "await consulta" llama a then(): ahí se hace el trabajo de verdad
  then(alTerminar, alFallar) {
    const espera = new Promise((r) => setTimeout(r, 150)); // simula internet
    return espera.then(() => this.ejecutar()).then(alTerminar, alFallar);
  }

  ejecutar() {
    const datos = leerDemo();
    const filas = datos[this.tabla];
    if (!filas) return { data: null, error: { message: `La tabla ${this.tabla} no existe en la demostración` } };

    if (this.accion === "insert") {
      const nuevas = [].concat(this.valores).map((v) => this.completar(datos, v));
      filas.push(...nuevas);
      guardarDemo(datos);
      return { data: copiar(nuevas), error: null };
    }

    if (this.accion === "upsert") {
      const clave = this.tabla === "horario" ? "dia" : "id";
      [].concat(this.valores).forEach((v) => {
        const i = filas.findIndex((f) => f[clave] === v[clave]);
        if (i >= 0) filas[i] = { ...filas[i], ...v };
        else filas.push(this.completar(datos, v));
      });
      guardarDemo(datos);
      return { data: null, error: null };
    }

    const cumple = (f) => this.filtros.every((filtro) => filtro(f));

    if (this.accion === "update") {
      filas.filter(cumple).forEach((f) => Object.assign(f, this.valores));
      guardarDemo(datos);
      return { data: null, error: null };
    }

    if (this.accion === "delete") {
      datos[this.tabla] = filas.filter((f) => !cumple(f));
      guardarDemo(datos);
      return { data: null, error: null };
    }

    // SELECT
    let resultado = filas.filter(cumple);

    // Igual que la seguridad (RLS) real: sin sesión, solo lo publicado
    if (this.tabla === "publicaciones" && !datos.sesion) {
      resultado = resultado.filter((p) => p.publicada);
    }

    // "pacientes(...)" dentro del select: unir con la tabla pacientes
    if (this.columnas.includes("pacientes(")) {
      resultado = resultado.map((c) => ({ ...c, pacientes: datos.pacientes.find((p) => p.id === c.paciente_id) || null }));
    }

    resultado.sort((a, b) => {
      for (const [col, asc] of this.ordenes) {
        if (a[col] === b[col]) continue;
        const menor = a[col] == null ? 1 : b[col] == null ? -1 : a[col] < b[col] ? -1 : 1;
        return asc ? menor : -menor;
      }
      return 0;
    });

    if (this.limite) resultado = resultado.slice(0, this.limite);
    if (this.unaFila) return { data: resultado[0] ? copiar(resultado[0]) : null, error: null };
    return { data: copiar(resultado), error: null };
  }

  // Valores por defecto, como los "default" de 01_tablas.sql
  completar(datos, fila) {
    const filas = datos[this.tabla];
    const nueva = { ...fila };
    if (this.tabla !== "horario") nueva.id = Math.max(0, ...filas.map((f) => f.id)) + 1;
    nueva.creado = nueva.creado || new Date().toISOString();
    if (this.tabla === "notas" || this.tabla === "publicaciones") nueva.fecha = nueva.fecha || demoFecha(0);
    if (this.tabla === "publicaciones") {
      nueva.destacado = nueva.destacado ?? false;
      nueva.publicada = nueva.publicada ?? false;
    }
    if (this.tabla === "pacientes") nueva.codigo = "PSI-" + String(nueva.id).padStart(4, "0");
    if (this.tabla === "citas") nueva.estado = nueva.estado || "pendiente";
    return nueva;
  }
}

// ---------------------------------------------------------------------
// 5) Las funciones de 03_funciones.sql, escritas en JavaScript
// ---------------------------------------------------------------------
function demoHorasDisponibles(datos, fecha) {
  const [a, m, d] = fecha.split("-").map(Number);
  const dia = new Date(a, m - 1, d);
  const hr = datos.horario.find((h) => h.dia === dia.getDay());
  if (!hr || !hr.activo) return [];

  const limite = new Date(Date.now() + 2 * 3600e3); // no se reserva con menos de 2 horas
  const inicio = Number(hr.hora_inicio.slice(0, 2));
  const fin = Number(hr.hora_fin.slice(0, 2));
  const horas = [];
  for (let h = inicio; h < fin; h++) {
    const hora = String(h).padStart(2, "0") + ":00:00";
    const momento = new Date(a, m - 1, d, h);
    const bloqueada = datos.bloqueos.some((b) => b.fecha === fecha && (b.hora === null || b.hora === hora));
    const ocupada = datos.citas.some((c) => c.fecha === fecha && c.hora === hora && c.estado !== "rechazada");
    if (momento > limite && !bloqueada && !ocupada) horas.push(hora);
  }
  return horas;
}

function demoRPC(nombre, p) {
  const datos = leerDemo();

  if (nombre === "horas_disponibles") {
    return { data: demoHorasDisponibles(datos, p.p_fecha), error: null };
  }

  if (nombre === "dias_disponibles") {
    const lista = [];
    const [a, m, d] = p.p_desde.split("-").map(Number);
    const hoy = demoFecha(0);
    for (let x = new Date(a, m - 1, d); ; x.setDate(x.getDate() + 1)) {
      const iso = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
      if (iso > p.p_hasta) break;
      const hr = datos.horario.find((h) => h.dia === x.getDay());
      const laborable = !!(hr && hr.activo) && iso >= hoy &&
        !datos.bloqueos.some((b) => b.fecha === iso && b.hora === null);
      lista.push({ fecha: iso, libres: demoHorasDisponibles(datos, iso).length, laborable });
    }
    return { data: lista, error: null };
  }

  if (nombre === "reservar_cita") {
    if (!p.p_nombre || !p.p_cedula || !p.p_telefono) {
      return { data: null, error: { message: "Faltan datos obligatorios (nombre, cédula o teléfono)." } };
    }
    if (!demoHorasDisponibles(datos, p.p_fecha).includes(p.p_hora)) {
      return { data: null, error: { message: "Ese horario ya no está disponible. Por favor elige otro." } };
    }
    let paciente = datos.pacientes.find((x) => x.cedula === p.p_cedula);
    if (!paciente) {
      const id = Math.max(0, ...datos.pacientes.map((x) => x.id)) + 1;
      paciente = {
        id, codigo: "PSI-" + String(id).padStart(4, "0"), cedula: p.p_cedula, nombre: p.p_nombre,
        telefono: p.p_telefono, email: p.p_email || null, fecha_nacimiento: p.p_fecha_nacimiento,
        sexo: p.p_sexo, diagnostico_actual: null, plan: null, creado: new Date().toISOString(),
      };
      datos.pacientes.push(paciente);
    }
    datos.citas.push({
      id: Math.max(0, ...datos.citas.map((x) => x.id)) + 1,
      paciente_id: paciente.id, fecha: p.p_fecha, hora: p.p_hora, modalidad: p.p_modalidad, tipo: p.p_tipo,
      motivo: p.p_motivo, diagnostico_previo: p.p_diagnostico_previo || null, referido_por: p.p_referido_por || null,
      contacto_telefono: p.p_telefono, contacto_email: p.p_email || null, estado: "pendiente",
      enlace_virtual: null, recordatorio_enviado: false, creado: new Date().toISOString(),
    });
    guardarDemo(datos);
    return { data: "ok", error: null };
  }

  return { data: null, error: { message: `La función ${nombre} no existe en la demostración` } };
}

// ---------------------------------------------------------------------
// 6) El objeto "db" de la demostración: mismas funciones que Supabase
// ---------------------------------------------------------------------
const imagenesDemo = {}; // imágenes subidas en esta visita

function crearBaseDemo() {
  const sesionFalsa = () => (leerDemo().sesion ? { user: { email: "doctora@demo" } } : null);
  const esperar = (valor) => new Promise((r) => setTimeout(() => r(valor), 150));

  return {
    from: (tabla) => new ConsultaDemo(tabla),
    rpc: (nombre, parametros) => esperar(demoRPC(nombre, parametros)),

    auth: {
      getSession: () => esperar({ data: { session: sesionFalsa() } }),
      // En la demostración sirve cualquier correo y contraseña
      signInWithPassword: () => {
        const datos = leerDemo();
        datos.sesion = true;
        guardarDemo(datos);
        return esperar({ data: {}, error: null });
      },
      signOut: () => {
        const datos = leerDemo();
        datos.sesion = false;
        guardarDemo(datos);
        return esperar({ error: null });
      },
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },

    // Imágenes del blog: se guardan como texto (data URL) dentro de los datos
    storage: {
      from: () => ({
        upload: (nombre, archivo) => new Promise((r) => {
          const lector = new FileReader();
          lector.onload = () => { imagenesDemo[nombre] = lector.result; r({ data: {}, error: null }); };
          lector.readAsDataURL(archivo);
        }),
        getPublicUrl: (nombre) => ({ data: { publicUrl: imagenesDemo[nombre] || "" } }),
      }),
    },
  };
}

// ---------------------------------------------------------------------
// 7) Franja de aviso arriba de cada página
// ---------------------------------------------------------------------
if (CONFIG.MODO_DEMO) {
  document.addEventListener("DOMContentLoaded", () => {
    const franja = document.createElement("div");
    franja.className = "franja-demo";
    const enLogin = location.pathname.endsWith("login.html");
    franja.innerHTML =
      "<strong>Versión de demostración.</strong> Los datos son ficticios y solo se guardan en este navegador. " +
      (enLogin ? "Para entrar escribe cualquier correo y contraseña. " : "") +
      '<button type="button">Reiniciar datos</button>';
    franja.querySelector("button").addEventListener("click", reiniciarDemo);
    document.body.prepend(franja);
  });
}
