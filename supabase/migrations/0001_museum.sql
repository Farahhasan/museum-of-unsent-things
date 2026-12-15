-- ============================================================================
--  THE MUSEUM OF UNSENT THINGS — database schema (Supabase / PostgreSQL)
-- ============================================================================
--  Privacy model
--  • The public (anon key) can read ONLY `public_exhibits`, a view over approved exhibits
--    that contains no account, submission or moderation data.
--  • Visitors never insert into tables directly. Public submissions go through
--    `submit_for_review()`, which validates input and returns nothing but a receipt id.
--  • Submissions are unreadable to everyone except moderators (`is_admin()`).
--  • Private entries are only readable/writable by their owner (auth.uid()). They have no
--    path into `submissions` or `exhibits` — there is no function or policy that moves them.
--  • No IP addresses, user agents or names are stored with any writing.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Reference data
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  slug        text primary key,
  name        text not null,
  sort_order  int  not null default 0
);

create table if not exists public.collections (
  slug        text primary key,
  title       text not null,
  subtitle    text not null,
  description text not null,
  layout      text not null,
  sort_order  int  not null default 0
);

insert into public.categories (slug, name, sort_order) values
  ('letter',  'A letter never sent', 1),
  ('unsaid',  'Something never said', 2),
  ('thanks',  'A thank-you', 3),
  ('apology', 'An apology', 4),
  ('dream',   'A forgotten dream', 5),
  ('memory',  'A memory', 6),
  ('future',  'A message to my future self', 7),
  ('other',   'Something else', 8)
on conflict (slug) do nothing;

insert into public.collections (slug, title, subtitle, description, layout, sort_order) values
  ('words-never-said',          'The Words We Never Said',   'Things people wanted to express but never did.', 'A salon wall of sentences that waited at the edge of a mouth.', 'salon', 1),
  ('letters-without-addresses', 'Letters Without Addresses', 'Letters that have no intended recipient.',       'Envelopes scattered across a writing table, sealed and unstamped.', 'scatter', 2),
  ('dreams-left-behind',        'The Dreams We Left Behind', 'Unfinished dreams and forgotten ambitions.',      'A darkened room where abandoned ambitions are lit one at a time.', 'constellation', 3),
  ('thousand-thank-yous',       'A Thousand Thank-Yous',     'Gratitude that was never expressed.',             'An archive drawer of index cards, each recording a kindness.', 'catalogue', 4),
  ('if-i-could-go-back',        'If I Could Go Back',        'Reflections on moments from the past.',           'A corridor of moments arranged along a single line of time.', 'timeline', 5),
  ('dear-future-me',            'Dear Future Me',            'Messages written for another chapter of life.',   'A wall of brass-fitted capsules addressed forward in time.', 'capsule', 6)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Moderators
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()); $$;

-- ---------------------------------------------------------------------------
-- Submissions (public-intent, pending moderation)
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.moderation_status as enum ('pending', 'approved', 'rejected', 'needs_changes');
exception when duplicate_object then null; end $$;

create table if not exists public.submissions (
  id                   uuid primary key default gen_random_uuid(),
  category_slug        text not null references public.categories (slug),
  title                text not null check (char_length(title) between 2 and 90),
  body                 text not null check (char_length(body) between 40 and 6000),
  consent_public       boolean not null check (consent_public = true),
  -- Only set when a signed-in visitor explicitly chose NOT to submit anonymously.
  -- It is never exposed publicly and is removed when the exhibit is published.
  user_id              uuid references auth.users (id) on delete set null,
  status               public.moderation_status not null default 'pending',
  moderation_note      text,
  suggested_collection text references public.collections (slug),
  screening_flags      jsonb not null default '[]'::jsonb,
  submitted_at         timestamptz not null default now(),
  reviewed_at          timestamptz,
  reviewed_by          uuid references auth.users (id) on delete set null
);
create index if not exists submissions_status_idx on public.submissions (status, submitted_at);

-- ---------------------------------------------------------------------------
-- Exhibits (published)
-- ---------------------------------------------------------------------------
create sequence if not exists public.exhibit_number_seq start 101;

create table if not exists public.exhibits (
  id              uuid primary key default gen_random_uuid(),
  number          int  not null unique default nextval('public.exhibit_number_seq'),
  submission_id   uuid unique references public.submissions (id) on delete set null,
  title           text not null,
  category_slug   text not null references public.categories (slug),
  collection_slug text not null references public.collections (slug),
  body            text not null,
  presentation    text not null check (presentation in ('glass','envelope','folded','framed','card','sealed')),
  is_demo         boolean not null default false,
  is_published    boolean not null default true,
  date_added      date not null default current_date,
  search          tsvector generated always as (to_tsvector('english', coalesce(title,'') || ' ' || coalesce(body,''))) stored
);
create index if not exists exhibits_search_idx on public.exhibits using gin (search);
create index if not exists exhibits_collection_idx on public.exhibits (collection_slug);

-- The ONLY public read surface. No submission ids, no user ids, no moderation data.
create or replace view public.public_exhibits
with (security_invoker = true) as
  select id, number, title, category_slug, collection_slug, body, presentation, is_demo, date_added
  from public.exhibits
  where is_published = true;

-- ---------------------------------------------------------------------------
-- Private entries — owner-only, never published
-- ---------------------------------------------------------------------------
create table if not exists public.private_entries (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_slug text not null references public.categories (slug),
  title         text not null check (char_length(title) between 1 and 90),
  body          text not null check (char_length(body) between 1 and 20000),
  created_at    timestamptz not null default now()
);
create index if not exists private_entries_user_idx on public.private_entries (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Reading lists — owner-only
-- ---------------------------------------------------------------------------
create table if not exists public.reading_list_items (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  exhibit_id uuid not null references public.exhibits (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, exhibit_id)
);

-- ---------------------------------------------------------------------------
-- Moderation audit log — moderators only
-- ---------------------------------------------------------------------------
create table if not exists public.moderation_events (
  id            bigserial primary key,
  submission_id uuid references public.submissions (id) on delete cascade,
  actor         uuid references auth.users (id) on delete set null,
  action        text not null,
  note          text,
  created_at    timestamptz not null default now()
);

-- ============================================================================
--  Row Level Security
-- ============================================================================
alter table public.categories          enable row level security;
alter table public.collections         enable row level security;
alter table public.admins              enable row level security;
alter table public.submissions         enable row level security;
alter table public.exhibits            enable row level security;
alter table public.private_entries     enable row level security;
alter table public.reading_list_items  enable row level security;
alter table public.moderation_events   enable row level security;

-- Reference data: readable by everyone
drop policy if exists "categories readable" on public.categories;
create policy "categories readable" on public.categories for select using (true);
drop policy if exists "collections readable" on public.collections;
create policy "collections readable" on public.collections for select using (true);

-- Admins table: an admin can see who the admins are; nobody can write through the API
drop policy if exists "admins visible to admins" on public.admins;
create policy "admins visible to admins" on public.admins for select using (public.is_admin());

-- Submissions: moderators only. Visitors insert via submit_for_review().
drop policy if exists "moderators read submissions" on public.submissions;
create policy "moderators read submissions" on public.submissions for select using (public.is_admin());
drop policy if exists "moderators update submissions" on public.submissions;
create policy "moderators update submissions" on public.submissions for update using (public.is_admin()) with check (public.is_admin());

-- Exhibits: published rows readable by all; moderators manage
drop policy if exists "published exhibits readable" on public.exhibits;
create policy "published exhibits readable" on public.exhibits for select using (is_published = true or public.is_admin());
drop policy if exists "moderators manage exhibits" on public.exhibits;
create policy "moderators manage exhibits" on public.exhibits for all using (public.is_admin()) with check (public.is_admin());

-- Private entries: owner only. Deliberately NO moderator access.
drop policy if exists "owner reads private entries" on public.private_entries;
create policy "owner reads private entries" on public.private_entries for select using (auth.uid() = user_id);
drop policy if exists "owner writes private entries" on public.private_entries;
create policy "owner writes private entries" on public.private_entries for insert with check (auth.uid() = user_id);
drop policy if exists "owner deletes private entries" on public.private_entries;
create policy "owner deletes private entries" on public.private_entries for delete using (auth.uid() = user_id);

-- Reading list: owner only
drop policy if exists "owner reading list" on public.reading_list_items;
create policy "owner reading list" on public.reading_list_items for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Moderation log: moderators only
drop policy if exists "moderators read log" on public.moderation_events;
create policy "moderators read log" on public.moderation_events for select using (public.is_admin());

-- Column-level hardening: anon/authenticated never get raw table access to submissions
revoke all on public.submissions from anon, authenticated;
grant select, update (status, moderation_note, suggested_collection, reviewed_at, reviewed_by) on public.submissions to authenticated;
-- Exhibits: the public may only read the columns the public view exposes (RLS still limits rows
-- to published ones). submission_id is never readable by anon.
revoke all on public.exhibits from anon;
grant select (id, number, title, category_slug, collection_slug, body, presentation, is_demo, is_published, date_added)
  on public.exhibits to anon;
grant select on public.public_exhibits to anon, authenticated;
revoke all on public.private_entries from anon;
revoke all on public.reading_list_items from anon;

-- Explicit grants, so the schema works whether or not the project grants table access by default.
-- Row Level Security (above) still decides which ROWS each role can see.
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.collections to anon, authenticated;
grant select on public.exhibits to authenticated;
grant select on public.admins, public.moderation_events to authenticated;
grant select, insert, delete on public.private_entries to authenticated;
grant select, insert, delete on public.reading_list_items to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ============================================================================
--  Functions
-- ============================================================================

-- Public submission. Returns only a receipt id; the caller can never read the row back.
create or replace function public.submit_for_review(
  p_title text, p_category text, p_body text, p_consent boolean, p_anonymous boolean default true,
  p_flags jsonb default '[]'::jsonb
) returns uuid
language plpgsql security definer set search_path = public
as $$
declare
  v_id uuid;
  v_title text := btrim(regexp_replace(coalesce(p_title, ''), '[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]', '', 'g'));
  v_body  text := btrim(regexp_replace(coalesce(p_body,  ''), '[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]', '', 'g'));
  v_recent int;
begin
  if p_consent is distinct from true then raise exception 'consent_required'; end if;
  if char_length(v_title) not between 2 and 90 then raise exception 'invalid_title'; end if;
  if char_length(v_body) not between 40 and 6000 then raise exception 'invalid_body'; end if;
  if not exists (select 1 from public.categories where slug = p_category) then raise exception 'invalid_category'; end if;

  -- Gentle global flood protection without storing anything about the visitor.
  select count(*) into v_recent from public.submissions where submitted_at > now() - interval '1 minute';
  if v_recent > 60 then raise exception 'busy_try_later'; end if;

  insert into public.submissions (category_slug, title, body, consent_public, user_id, screening_flags, suggested_collection)
  values (
    p_category, v_title, v_body, true,
    case when coalesce(p_anonymous, true) then null else auth.uid() end,
    coalesce(p_flags, '[]'::jsonb),
    case p_category
      when 'letter' then 'letters-without-addresses'
      when 'thanks' then 'thousand-thank-yous'
      when 'dream'  then 'dreams-left-behind'
      when 'future' then 'dear-future-me'
      when 'memory' then 'if-i-could-go-back'
      when 'apology' then 'if-i-could-go-back'
      else 'words-never-said' end
  )
  returning id into v_id;
  return v_id;
end $$;

revoke all on function public.submit_for_review(text, text, text, boolean, boolean, jsonb) from public;
grant execute on function public.submit_for_review(text, text, text, boolean, boolean, jsonb) to anon, authenticated;

-- Approve: moderators only. Copies the (optionally edited) text into a new exhibit.
create or replace function public.approve_submission(
  p_submission uuid, p_title text, p_body text, p_collection text, p_presentation text, p_note text default null
) returns int
language plpgsql security definer set search_path = public
as $$
declare v_sub public.submissions; v_number int;
begin
  if not public.is_admin() then raise exception 'not_authorised'; end if;
  select * into v_sub from public.submissions where id = p_submission for update;
  if not found then raise exception 'not_found'; end if;
  if v_sub.status = 'approved' then raise exception 'already_approved'; end if;

  insert into public.exhibits (submission_id, title, category_slug, collection_slug, body, presentation)
  values (p_submission, btrim(p_title), v_sub.category_slug, p_collection, btrim(p_body), p_presentation)
  returning number into v_number;

  update public.submissions
     set status = 'approved', moderation_note = p_note, reviewed_at = now(), reviewed_by = auth.uid(),
         user_id = null -- sever any account link once published
   where id = p_submission;

  insert into public.moderation_events (submission_id, actor, action, note) values (p_submission, auth.uid(), 'approved', p_note);
  return v_number;
end $$;

create or replace function public.reject_submission(p_submission uuid, p_status public.moderation_status, p_note text default null)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'not_authorised'; end if;
  if p_status not in ('rejected', 'needs_changes', 'pending') then raise exception 'invalid_status'; end if;
  update public.submissions set status = p_status, moderation_note = p_note, reviewed_at = now(), reviewed_by = auth.uid()
   where id = p_submission;
  insert into public.moderation_events (submission_id, actor, action, note) values (p_submission, auth.uid(), p_status::text, p_note);
end $$;

revoke all on function public.approve_submission(uuid, text, text, text, text, text) from public;
revoke all on function public.reject_submission(uuid, public.moderation_status, text) from public;
grant execute on function public.approve_submission(uuid, text, text, text, text, text) to authenticated;
grant execute on function public.reject_submission(uuid, public.moderation_status, text) to authenticated;

-- Random approved exhibit, for The Letter That Never Arrived / Listening Room.
create or replace function public.random_exhibit(p_exclude int default null)
returns setof public.public_exhibits
language sql stable
as $$
  select * from public.public_exhibits where p_exclude is null or number <> p_exclude
  order by random() limit 1;
$$;
grant execute on function public.random_exhibit(int) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- To make someone a moderator (run in the SQL editor, never from the client):
--   insert into public.admins (user_id) values ('<auth user uuid>');
-- ---------------------------------------------------------------------------
