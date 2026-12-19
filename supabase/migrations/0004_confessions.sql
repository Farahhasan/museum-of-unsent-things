-- ============================================================================
--  Update 0004 — The Confessions Wing
--  Safe to run more than once. Run it in Supabase → SQL Editor → New query → Run.
--
--  Privacy model
--  • Confessions are always anonymous. No name, account, email or IP address is stored with one.
--  • Every confession waits for a curator before it appears on the wall.
--  • The public reads approved confessions through `confession_wall()` only. Reaction counts,
--    guesses and "it's me" notes are never public; only a guess COUNT is shown.
--  • The writer proves ownership with a random token kept in their browser. Only a hash of the
--    token is stored, so the database can't link a confession to a person.
--  • Guesses ("I think it's about…") go only to the writer. The writer can mark them warm or cold,
--    and only the guesser (again via a browser token) sees that answer.
--  • Secret match needs a signed-in account so an email can't be claimed by someone else.
--    Each person's list is readable only by them; a match is reported only when it is mutual.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Confessions
-- ---------------------------------------------------------------------------
create table if not exists public.confessions (
  id            uuid primary key default gen_random_uuid(),
  mood          text not null check (mood in ('crush', 'hint', 'whatif')),
  body          text not null check (char_length(body) between 10 and 500),
  song          text check (song is null or char_length(song) between 2 and 100),
  signal        text check (signal is null or signal in ('blue', 'scarf', 'mug')),
  signal_day    text check (signal_day is null or signal_day in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri')),
  status        text not null default 'pending' check (status in ('pending', 'approved', 'hidden')),
  writer_hash   text not null,
  react_go      int not null default 0,
  react_fr      int not null default 0,
  react_root    int not null default 0,
  created_at    timestamptz not null default now(),
  reviewed_at   timestamptz
);
create index if not exists confessions_status_idx on public.confessions (status, created_at desc);
create index if not exists confessions_writer_idx on public.confessions (writer_hash);

create table if not exists public.confession_guesses (
  id            uuid primary key default gen_random_uuid(),
  confession_id uuid not null references public.confessions (id) on delete cascade,
  kind          text not null default 'guess' check (kind in ('guess', 'its_me')),
  guess         text check (guess is null or char_length(guess) between 1 and 60),
  hint          text check (hint is null or hint in ('warm', 'cold')),
  guesser_hash  text not null,
  created_at    timestamptz not null default now()
);
create index if not exists confession_guesses_conf_idx on public.confession_guesses (confession_id, created_at desc);
create index if not exists confession_guesses_guesser_idx on public.confession_guesses (guesser_hash);

alter table public.confessions enable row level security;
alter table public.confession_guesses enable row level security;
revoke all on public.confessions from anon, authenticated;
revoke all on public.confession_guesses from anon, authenticated;
-- Curators may read confessions (never guesses: those belong to the writer).
drop policy if exists "moderators read confessions" on public.confessions;
create policy "moderators read confessions" on public.confessions for select using (public.is_admin());
grant select (id, mood, body, song, signal, signal_day, status, created_at, reviewed_at) on public.confessions to authenticated;

create or replace function public.confession_hash(p_token text)
returns text language sql immutable set search_path = public, extensions
as $$ select encode(digest(coalesce(p_token, ''), 'sha256'), 'hex') $$;

create or replace function public.confession_clean(p text)
returns text language sql immutable
as $$ select nullif(btrim(regexp_replace(regexp_replace(coalesce(p, ''), '[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]', '', 'g'), '\s+', ' ', 'g')), '') $$;

-- Leave a confession. Returns the writer's private token (kept only in their browser).
create or replace function public.submit_confession(p_mood text, p_body text, p_song text, p_signal text, p_day text)
returns text
language plpgsql security definer set search_path = public, extensions
as $$
declare
  v_body text := public.confession_clean(p_body);
  v_song text := public.confession_clean(p_song);
  v_signal text := nullif(p_signal, '');
  v_day text := nullif(p_day, '');
  v_token text := encode(gen_random_bytes(24), 'hex');
  v_recent int;
begin
  if p_mood not in ('crush', 'hint', 'whatif') then raise exception 'invalid_mood'; end if;
  if v_body is null or char_length(v_body) < 10 or char_length(v_body) > 500 then raise exception 'invalid_body'; end if;
  if v_song is not null and char_length(v_song) > 100 then raise exception 'invalid_song'; end if;
  if v_signal is not null and v_signal not in ('blue', 'scarf', 'mug') then raise exception 'invalid_signal'; end if;
  if v_signal is null then v_day := null; end if;
  if v_day is not null and v_day not in ('Mon', 'Tue', 'Wed', 'Thu', 'Fri') then raise exception 'invalid_day'; end if;

  -- Flood protection without recording anything about the visitor.
  select count(*) into v_recent from public.confessions where created_at > now() - interval '1 minute';
  if v_recent > 20 then raise exception 'busy_try_later'; end if;

  insert into public.confessions (mood, body, song, signal, signal_day, writer_hash)
  values (p_mood, v_body, v_song, v_signal, v_day, public.confession_hash(v_token));
  return v_token;
end $$;

-- The public wall: approved confessions, newest first. No reaction counts, no guesses.
create or replace function public.confession_wall()
returns table (id uuid, mood text, body text, song text, signal text, signal_day text, created_at timestamptz, guess_count int)
language sql stable security definer set search_path = public, extensions
as $$
  select c.id, c.mood, c.body, c.song, c.signal, c.signal_day, c.created_at,
         (select count(*)::int from public.confession_guesses g where g.confession_id = c.id and g.kind = 'guess')
  from public.confessions c
  where c.status = 'approved'
  order by c.created_at desc
  limit 200;
$$;

-- A kind reaction. Counts are shown only to the writer.
create or replace function public.react_confession(p_id uuid, p_kind text)
returns void
language plpgsql security definer set search_path = public, extensions
as $$
begin
  if p_kind = 'go' then update public.confessions set react_go = react_go + 1 where id = p_id and status = 'approved';
  elsif p_kind = 'fr' then update public.confessions set react_fr = react_fr + 1 where id = p_id and status = 'approved';
  elsif p_kind = 'root' then update public.confessions set react_root = react_root + 1 where id = p_id and status = 'approved';
  else raise exception 'invalid_reaction';
  end if;
end $$;

-- A private guess, or "I think this is about me". Returns the guesser's private token.
create or replace function public.guess_confession(p_id uuid, p_kind text, p_guess text)
returns text
language plpgsql security definer set search_path = public, extensions
as $$
declare
  v_guess text := public.confession_clean(p_guess);
  v_token text := encode(gen_random_bytes(24), 'hex');
  v_recent int;
begin
  if p_kind not in ('guess', 'its_me') then raise exception 'invalid_kind'; end if;
  if p_kind = 'guess' and (v_guess is null or char_length(v_guess) > 60) then raise exception 'invalid_guess'; end if;
  if p_kind = 'its_me' then v_guess := null; end if;
  if not exists (select 1 from public.confessions where id = p_id and status = 'approved') then raise exception 'not_found'; end if;
  select count(*) into v_recent from public.confession_guesses where created_at > now() - interval '1 minute';
  if v_recent > 60 then raise exception 'busy_try_later'; end if;
  insert into public.confession_guesses (confession_id, kind, guess, guesser_hash)
  values (p_id, p_kind, v_guess, public.confession_hash(v_token));
  return v_token;
end $$;

-- The writer's private view of their own confessions (matched by token).
create or replace function public.my_confessions(p_tokens text[])
returns jsonb
language sql stable security definer set search_path = public, extensions
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'token_index', t.n, 'id', c.id, 'mood', c.mood, 'body', c.body, 'status', c.status, 'created_at', c.created_at,
    'reactions', jsonb_build_object('go', c.react_go, 'fr', c.react_fr, 'root', c.react_root),
    'its_me', (select count(*) from public.confession_guesses g where g.confession_id = c.id and g.kind = 'its_me'),
    'guesses', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'guess', g.guess, 'hint', g.hint, 'created_at', g.created_at) order by g.created_at desc)
                         from public.confession_guesses g where g.confession_id = c.id and g.kind = 'guess'), '[]'::jsonb)
  ) order by c.created_at desc), '[]'::jsonb)
  from (select tok, n from unnest(coalesce(p_tokens, '{}')) with ordinality as x(tok, n) limit 50) t
  join public.confessions c on c.writer_hash = public.confession_hash(t.tok);
$$;

-- The writer marks a guess warm or cold.
create or replace function public.answer_guess(p_token text, p_guess_id uuid, p_hint text)
returns void
language plpgsql security definer set search_path = public, extensions
as $$
begin
  if p_hint not in ('warm', 'cold') then raise exception 'invalid_hint'; end if;
  update public.confession_guesses g set hint = p_hint
   from public.confessions c
   where g.id = p_guess_id and g.kind = 'guess' and c.id = g.confession_id and c.writer_hash = public.confession_hash(p_token);
  if not found then raise exception 'not_found'; end if;
end $$;

-- A guesser sees only the answers to their own guesses.
create or replace function public.my_guesses(p_tokens text[])
returns table (confession_id uuid, kind text, guess text, hint text)
language sql stable security definer set search_path = public, extensions
as $$
  select g.confession_id, g.kind, g.guess, g.hint
  from public.confession_guesses g
  where g.guesser_hash = any (select public.confession_hash(t) from unnest(coalesce(p_tokens, '{}')) t limit 200);
$$;

-- Curators approve or hide a confession.
create or replace function public.moderate_confession(p_id uuid, p_status text)
returns void
language plpgsql security definer set search_path = public, extensions
as $$
begin
  if not public.is_admin() then raise exception 'not_authorised'; end if;
  if p_status not in ('approved', 'hidden', 'pending') then raise exception 'invalid_status'; end if;
  update public.confessions set status = p_status, reviewed_at = now() where id = p_id;
end $$;

-- ---------------------------------------------------------------------------
-- 2. Secret match (signed-in visitors only)
-- ---------------------------------------------------------------------------
create table if not exists public.crush_picks (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  their_email text not null check (char_length(their_email) between 5 and 254),
  their_hash  text not null,
  created_at  timestamptz not null default now(),
  unique (user_id, their_hash)
);
create index if not exists crush_picks_hash_idx on public.crush_picks (their_hash);

alter table public.crush_picks enable row level security;
revoke all on public.crush_picks from anon, authenticated;
drop policy if exists "owner reads own picks" on public.crush_picks;
create policy "owner reads own picks" on public.crush_picks for select using (auth.uid() = user_id);
drop policy if exists "owner deletes own picks" on public.crush_picks;
create policy "owner deletes own picks" on public.crush_picks for delete using (auth.uid() = user_id);
grant select (id, their_email, created_at), delete on public.crush_picks to authenticated;

create or replace function public.email_hash(p_email text)
returns text language sql immutable set search_path = public, extensions
as $$ select encode(digest(lower(btrim(coalesce(p_email, ''))), 'sha256'), 'hex') $$;

-- Add someone to your secret list (up to 3).
create or replace function public.add_crush(p_email text)
returns void
language plpgsql security definer set search_path = public, extensions
as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_mine text;
begin
  if auth.uid() is null then raise exception 'sign_in_required'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(v_email) > 254 then raise exception 'invalid_email'; end if;
  select lower(email) into v_mine from auth.users where id = auth.uid();
  if v_mine = v_email then raise exception 'own_email'; end if;
  if (select count(*) from public.crush_picks where user_id = auth.uid()) >= 3 then raise exception 'list_full'; end if;
  insert into public.crush_picks (user_id, their_email, their_hash)
  values (auth.uid(), v_email, public.email_hash(v_email))
  on conflict (user_id, their_hash) do nothing;
end $$;

-- Your picks that are mutual: they also added your (signed-in) email.
create or replace function public.my_matches()
returns table (their_email text)
language sql stable security definer set search_path = public, extensions
as $$
  select mine.their_email
  from public.crush_picks mine
  join auth.users them on public.email_hash(them.email) = mine.their_hash
  join public.crush_picks theirs on theirs.user_id = them.id
  where mine.user_id = auth.uid()
    and theirs.their_hash = public.email_hash((select email from auth.users where id = auth.uid()));
$$;

-- ---------------------------------------------------------------------------
-- 3. Permissions
-- ---------------------------------------------------------------------------
revoke all on function public.submit_confession(text, text, text, text, text) from public;
revoke all on function public.confession_wall() from public;
revoke all on function public.react_confession(uuid, text) from public;
revoke all on function public.guess_confession(uuid, text, text) from public;
revoke all on function public.my_confessions(text[]) from public;
revoke all on function public.answer_guess(text, uuid, text) from public;
revoke all on function public.my_guesses(text[]) from public;
revoke all on function public.moderate_confession(uuid, text) from public;
revoke all on function public.add_crush(text) from public;
revoke all on function public.my_matches() from public;

grant execute on function public.submit_confession(text, text, text, text, text) to anon, authenticated;
grant execute on function public.confession_wall() to anon, authenticated;
grant execute on function public.react_confession(uuid, text) to anon, authenticated;
grant execute on function public.guess_confession(uuid, text, text) to anon, authenticated;
grant execute on function public.my_confessions(text[]) to anon, authenticated;
grant execute on function public.answer_guess(text, uuid, text) to anon, authenticated;
grant execute on function public.my_guesses(text[]) to anon, authenticated;
-- Supabase grants new functions to anon by default; these three are for signed-in people only.
revoke execute on function public.moderate_confession(uuid, text) from anon;
revoke execute on function public.add_crush(text) from anon;
revoke execute on function public.my_matches() from anon;
grant execute on function public.moderate_confession(uuid, text) to authenticated;
grant execute on function public.add_crush(text) to authenticated;
grant execute on function public.my_matches() to authenticated;
