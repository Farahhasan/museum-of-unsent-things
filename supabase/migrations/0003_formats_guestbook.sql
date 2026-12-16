-- ============================================================================
--  Update 0003 — exhibit formats, "A Word Before You Leave", editable private entries
--  Safe to run more than once. Run it in Supabase → SQL Editor → New query → Run.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Exhibit formats
--    By default an exhibit's form (letter, note, diary…) follows its kind of writing.
--    `format` lets a curator override that for a single exhibit. It never changes the words.
-- ---------------------------------------------------------------------------
alter table public.exhibits add column if not exists format text;
do $$ begin
  alter table public.exhibits add constraint exhibits_format_check
    check (format is null or format in ('letter','note','diary','memory','confession','archival'));
exception when duplicate_object then null; end $$;

create or replace view public.public_exhibits
with (security_invoker = true) as
  select id, number, title, category_slug, collection_slug, body, presentation, is_demo, date_added, format
  from public.exhibits
  where is_published = true;

grant select (format) on public.exhibits to anon;
grant select on public.public_exhibits to anon, authenticated;

-- Two fictional demonstration pieces were filed under the wrong kind of writing.
update public.exhibits set category_slug = 'unsaid'
  where is_demo and number = 21 and title = 'What the Garden Knew';
update public.exhibits set category_slug = 'other', format = 'note'
  where is_demo and number = 23 and title = 'The List That Was Never Finished';

-- ---------------------------------------------------------------------------
-- 2. Private entries can be edited by their owner (still owner-only; still never published)
-- ---------------------------------------------------------------------------
drop policy if exists "owner updates private entries" on public.private_entries;
create policy "owner updates private entries" on public.private_entries
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant update (title, body) on public.private_entries to authenticated;

-- ---------------------------------------------------------------------------
-- 3. A Word Before You Leave — an anonymous guestbook of single words
--    • No names, accounts, emails or IP addresses are stored. Only the word, a status and a time.
--    • Suggested words appear straight away. Words typed by visitors wait for a curator.
--    • The public can only see approved words, counted together — never individual entries.
-- ---------------------------------------------------------------------------
create table if not exists public.guestbook_words (
  id         bigserial primary key,
  word       text not null check (char_length(word) between 1 and 24),
  status     text not null default 'pending' check (status in ('approved', 'pending', 'hidden')),
  created_at timestamptz not null default now()
);
create index if not exists guestbook_words_status_idx on public.guestbook_words (status, word);
create index if not exists guestbook_words_time_idx on public.guestbook_words (created_at);

alter table public.guestbook_words enable row level security;
revoke all on public.guestbook_words from anon, authenticated;
drop policy if exists "moderators read words" on public.guestbook_words;
create policy "moderators read words" on public.guestbook_words for select using (public.is_admin());
grant select on public.guestbook_words to authenticated;

create or replace function public.guestbook_suggested()
returns text[] language sql immutable
as $$ select array['Hope','Home','Forgiveness','Someday','Thank you','Goodbye','Beginning'] $$;

-- Leave one word. Returns 'shown' (it appears now) or 'held' (it waits for a curator).
create or replace function public.leave_word(p_word text)
returns text
language plpgsql security definer set search_path = public
as $$
declare
  v_word text := initcap(lower(btrim(regexp_replace(coalesce(p_word, ''), '\s+', ' ', 'g'))));
  v_suggested text;
  v_recent int;
  v_same int;
  v_prior text;
begin
  if v_word !~ '^[A-Za-z][A-Za-z''-]*( [A-Za-z][A-Za-z''-]*)?$' or char_length(v_word) > 24 then
    raise exception 'invalid_word';
  end if;

  -- Flood protection without recording anything about the visitor.
  select count(*) into v_recent from public.guestbook_words where created_at > now() - interval '1 minute';
  if v_recent > 40 then raise exception 'busy_try_later'; end if;
  select count(*) into v_same from public.guestbook_words where created_at > now() - interval '10 minutes' and lower(word) = lower(v_word);
  if v_same > 15 then raise exception 'busy_try_later'; end if;

  select s into v_suggested from unnest(public.guestbook_suggested()) s where lower(s) = lower(v_word);
  if v_suggested is not null then
    insert into public.guestbook_words (word, status) values (v_suggested, 'approved');
    return 'shown';
  end if;
  -- A word a curator has already decided on doesn't need deciding again.
  select status into v_prior from public.guestbook_words
   where lower(word) = lower(v_word) and status <> 'pending' order by id desc limit 1;
  insert into public.guestbook_words (word, status) values (v_word, coalesce(v_prior, 'pending'));
  return case when v_prior = 'approved' then 'shown' else 'held' end;
end $$;

-- The public collection: approved words and how many times each was left.
create or replace function public.guestbook_collection()
returns table (word text, times int)
language sql stable security definer set search_path = public
as $$
  select word, count(*)::int from public.guestbook_words where status = 'approved'
  group by word order by count(*) desc, word limit 120;
$$;

-- Curators approve or hide a typed word (every waiting copy of it at once).
create or replace function public.moderate_word(p_word text, p_status text)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'not_authorised'; end if;
  if p_status not in ('approved', 'hidden') then raise exception 'invalid_status'; end if;
  update public.guestbook_words set status = p_status where lower(word) = lower(p_word) and status <> p_status;
end $$;

revoke all on function public.leave_word(text) from public;
revoke all on function public.guestbook_collection() from public;
revoke all on function public.moderate_word(text, text) from public;
grant execute on function public.leave_word(text) to anon, authenticated;
grant execute on function public.guestbook_collection() to anon, authenticated;
grant execute on function public.guestbook_suggested() to anon, authenticated;
grant execute on function public.moderate_word(text, text) to authenticated;
