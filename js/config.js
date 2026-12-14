// =====================================================================
// config.js — Datos que cambian de un proyecto a otro.
// Es el ÚNICO archivo donde pones tus claves y datos de contacto.
// =====================================================================

const CONFIG = {
  // MODO DEMOSTRACIÓN: true = la web funciona con datos ficticios, sin Supabase
  // (sirve para enseñarla a la clienta). Ponlo en false cuando pegues abajo
  // las claves reales de Supabase.
  MODO_DEMO: true,

  // Supabase > Project Settings > API (o "Connect"): copia estos dos valores.
  SUPABASE_URL: "https://TU-PROYECTO.supabase.co",
  SUPABASE_ANON_KEY: "TU-CLAVE-PUBLICA-ANON",

  // Número de WhatsApp de la doctora, con código de país y sin "+" ni espacios.
  WHATSAPP: "595981000000",

  // Datos que se muestran en la web.
  NOMBRE_DOCTORA: "Dra. Ana María Benítez",
  DIRECCION: "Av. Mariscal López 1234, Asunción",
};
