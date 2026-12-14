-- =====================================================================
-- 05_datos_de_prueba.sql  (opcional)
-- Agrega publicaciones de ejemplo para ver la web funcionando.
-- Puedes borrarlas después desde el panel.
-- =====================================================================

insert into publicaciones (slug, titulo, tipo, categoria, resumen, contenido, destacado, publicada, fecha) values
('cinco-senales-ansiedad', 'Cinco señales de que la ansiedad necesita atención', 'articulo', 'Ansiedad',
 'Sentir nervios es normal. Cuando la preocupación no se va y afecta tu día, conviene pedir ayuda.',
 'La ansiedad es una reacción natural del cuerpo ante un peligro o un reto.

Sin embargo, cuando aparece casi todos los días, sin un motivo claro, y te impide dormir, concentrarte o disfrutar, es momento de prestarle atención.

Estas son cinco señales frecuentes: preocupación constante, problemas de sueño, tensión muscular, evitar lugares o personas, y sensación de que algo malo va a pasar.

Si te identificas con varias, una consulta puede ayudarte a entender qué te pasa y a aprender herramientas para manejarlo.',
 true, true, current_date - 2),
('hablar-emociones-familia', 'Cómo hablar de emociones en familia', 'articulo', 'Familia',
 'Ideas sencillas para que en casa se pueda hablar de lo que sentimos sin miedo.',
 'Nombrar las emociones es el primer paso.

Usa frases como "me siento triste porque..." en lugar de reproches. Escucha sin interrumpir y sin juzgar.

Busca momentos tranquilos para conversar, no en medio de una discusión.',
 false, true, current_date - 10),
('frase-paso-a-paso', 'Un paso a la vez también es avanzar', 'frase', 'Autoestima',
 'Un paso a la vez también es avanzar.', null, false, true, current_date - 1);
