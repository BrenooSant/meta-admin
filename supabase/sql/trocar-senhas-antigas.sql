-- Troca as senhas que o sistema gerava sozinho, antes de cada cliente criar a sua.
-- Rodar no SQL Editor do Supabase. As duas partes são independentes.

-- PARTE 1: pode rodar assim que as Edge Functions novas estiverem no ar.
-- Contas criadas pelo painel, para reservas feitas no balcão.
-- O app nunca entrou por elas, então nenhum cliente perde acesso.
update auth.users
set encrypted_password = extensions.crypt(gen_random_uuid()::text || gen_random_uuid()::text, extensions.gen_salt('bf'))
where coalesce(email, '') = ''
  and coalesce(phone, '') <> ''
  and id not in (select id from public.admins);

-- PARTE 2: rodar algumas semanas depois do app novo, com os clientes avisados.
-- Contas do app que ainda não criaram a própria senha. Quem ficar de fora
-- pede uma senha provisória pelo WhatsApp, e ela sai pelo painel.
-- Confira quantas são antes:
--   select count(*) from auth.users
--   where email like '%@quadra.app'
--     and coalesce(raw_user_meta_data->>'senha_propria', '') <> 'true';
--
-- update auth.users
-- set encrypted_password = extensions.crypt(gen_random_uuid()::text || gen_random_uuid()::text, extensions.gen_salt('bf'))
-- where email like '%@quadra.app'
--   and coalesce(raw_user_meta_data->>'senha_propria', '') <> 'true'
--   and id not in (select id from public.admins);
