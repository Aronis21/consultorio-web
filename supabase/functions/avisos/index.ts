// =====================================================================
// Función "avisos" (Supabase Edge Function)
// Corre en los servidores de Supabase, NO en el navegador.
// La llaman:
//   - el Webhook de la tabla "citas" cuando se crea o cambia una cita
//   - la tarea programada de las 9:00 a. m. para los recordatorios
// Envía los correos con Resend.
// =====================================================================

import { createClient } from "npm:@supabase/supabase-js@2";

// Valores secretos guardados en Supabase > Edge Functions > Secrets
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const CORREO_DOCTORA = Deno.env.get("CORREO_DOCTORA") ?? "";
const CLAVE_AVISOS = Deno.env.get("CLAVE_AVISOS") ?? "";
const REMITENTE = Deno.env.get("REMITENTE") ?? "Consultorio <onboarding@resend.dev>";
const DIRECCION = Deno.env.get("DIRECCION") ?? "";
const URL_PANEL = Deno.env.get("URL_PANEL") ?? "";

// Supabase pone estas dos variables automáticamente.
// La "service role" puede leer todo: por eso SOLO se usa aquí, nunca en la web.
const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

// ---------------------------------------------------------------------
// Enviar un correo con la API de Resend
// ---------------------------------------------------------------------
async function enviarCorreo(para: string | null, asunto: string, html: string) {
  if (!para) return;
  const respuesta = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: REMITENTE, to: [para], subject: asunto, html }),
  });
  if (!respuesta.ok) console.error("Error de Resend:", await respuesta.text());
}

// "2026-12-09" y "11:00:00" -> "martes 9 de diciembre a las 11:00"
function cuando(fecha: string, hora: string) {
  const [a, m, d] = fecha.split("-").map(Number);
  const dia = new Date(Date.UTC(a, m - 1, d)).toLocaleDateString("es-PY", {
    weekday: "long", day: "numeric", month: "long", timeZone: "UTC",
  });
  return `${dia} a las ${hora.slice(0, 5)}`;
}

// Escapar texto para meterlo en el HTML del correo
function limpio(texto: string | null) {
  return String(texto ?? "").replace(/[&<>"]/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
}

// ---------------------------------------------------------------------
// Programa principal: recibe cada llamada
// ---------------------------------------------------------------------
Deno.serve(async (req) => {
  // Seguridad: solo aceptamos llamadas que traen nuestra clave secreta
  if (req.headers.get("x-clave-avisos") !== CLAVE_AVISOS) {
    return new Response("No autorizado", { status: 401 });
  }

  const cuerpo = await req.json();

  // ===== A) Recordatorios del día siguiente =====
  if (cuerpo.tipo === "recordatorio") {
    // Fecha de mañana en Paraguay (UTC-3)
    const manana = new Date(Date.now() - 3 * 3600_000 + 24 * 3600_000).toISOString().slice(0, 10);

    const { data: citas } = await db
      .from("citas")
      .select("id, fecha, hora, modalidad, enlace_virtual, contacto_email, pacientes(nombre, email)")
      .eq("fecha", manana)
      .eq("estado", "aprobada")
      .eq("recordatorio_enviado", false);

    for (const c of citas ?? []) {
      const p = c.pacientes as unknown as { nombre: string; email: string | null };
      const lugar = c.modalidad === "virtual"
        ? `Enlace de la videollamada: ${limpio(c.enlace_virtual) || "te lo enviaremos pronto"}`
        : `Dirección: ${limpio(DIRECCION)}`;
      await enviarCorreo(
        c.contacto_email || p.email,
        "Recordatorio: tu cita es mañana",
        `<p>Hola ${limpio(p.nombre)},</p>
         <p>Te recordamos tu cita del <strong>${cuando(c.fecha, c.hora)}</strong>.</p>
         <p>${lugar}</p>
         <p>Si no puedes asistir, avísanos por WhatsApp.</p>`,
      );
      await db.from("citas").update({ recordatorio_enviado: true }).eq("id", c.id);
    }
    return new Response(`Recordatorios enviados: ${citas?.length ?? 0}`);
  }

  // ===== B) Cambios en la tabla "citas" (los manda el Webhook) =====
  const cita = cuerpo.record;          // cómo quedó la cita
  const anterior = cuerpo.old_record;  // cómo estaba antes (solo en UPDATE)
  if (!cita) return new Response("Nada que hacer");

  const { data: p } = await db
    .from("pacientes")
    .select("nombre, codigo, email")
    .eq("id", cita.paciente_id)
    .single();
  const nombre = limpio(p?.nombre);
  const correoPaciente = cita.contacto_email || p?.email;
  const fechaTexto = cuando(cita.fecha, cita.hora);

  // B1) Cita nueva: avisar a la doctora y al paciente
  if (cuerpo.type === "INSERT") {
    await enviarCorreo(
      CORREO_DOCTORA,
      `Nueva solicitud de cita: ${p?.nombre}`,
      `<p>Tienes una nueva solicitud de cita.</p>
       <p><strong>${nombre}</strong> (${limpio(p?.codigo)})<br>
       ${fechaTexto} · ${cita.modalidad} · ${cita.tipo === "primera" ? "Primera vez" : "Seguimiento"}<br>
       Teléfono: ${limpio(cita.contacto_telefono)}</p>
       <p>Motivo: ${limpio(cita.motivo)}</p>
       <p><a href="${URL_PANEL}">Abrir el panel para aprobar o rechazar</a></p>`,
    );
    await enviarCorreo(
      correoPaciente,
      "Recibimos tu solicitud de cita",
      `<p>Hola ${nombre},</p>
       <p>Recibimos tu solicitud para el <strong>${fechaTexto}</strong> (${cita.modalidad}).</p>
       <p>Tu solicitud está <strong>pendiente de confirmación</strong>. Te avisaremos cuando la doctora la revise.</p>`,
    );
  }

  // B2) Cambió el estado: avisar al paciente
  if (cuerpo.type === "UPDATE" && anterior?.estado !== cita.estado) {
    if (cita.estado === "aprobada") {
      const lugar = cita.modalidad === "virtual"
        ? `Enlace de la videollamada: ${limpio(cita.enlace_virtual) || "te lo enviaremos antes de la cita"}`
        : `Dirección del consultorio: ${limpio(DIRECCION)}`;
      await enviarCorreo(
        correoPaciente,
        "Tu cita está confirmada",
        `<p>Hola ${nombre},</p>
         <p>Tu cita del <strong>${fechaTexto}</strong> está <strong>confirmada</strong>.</p>
         <p>${lugar}</p>
         <p>Te enviaremos un recordatorio el día anterior.</p>`,
      );
    }
    if (cita.estado === "rechazada") {
      await enviarCorreo(
        correoPaciente,
        "Sobre tu solicitud de cita",
        `<p>Hola ${nombre},</p>
         <p>Lamentablemente no es posible atenderte el <strong>${fechaTexto}</strong>.</p>
         <p>Puedes elegir otro horario en la web o escribirnos por WhatsApp.</p>`,
      );
    }
  }

  return new Response("ok");
});
