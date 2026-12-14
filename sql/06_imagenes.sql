-- =====================================================================
-- 06_imagenes.sql
-- Crea un "bucket" (carpeta en la nube) para las imágenes del blog.
-- Es público para LEER (cualquiera ve las imágenes en la web),
-- pero solo la doctora puede SUBIR o BORRAR.
-- =====================================================================

insert into storage.buckets (id, name, public)
values ('imagenes', 'imagenes', true);

create policy doctora_sube_imagenes on storage.objects
  for insert to authenticated with check (bucket_id = 'imagenes');

create policy doctora_borra_imagenes on storage.objects
  for delete to authenticated using (bucket_id = 'imagenes');
