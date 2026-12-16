-- Run after 0001, 0002, seed.sql and 0003 on a local database (see bootstrap_local.sql). Checks the guestbook and private-entry editing permissions.
\set ON_ERROR_STOP 0
insert into auth.users values ('11111111-1111-1111-1111-111111111111','writer@x'),('22222222-2222-2222-2222-222222222222','mod@x'),('33333333-3333-3333-3333-333333333333','other@x');
insert into public.admins values ('22222222-2222-2222-2222-222222222222');
\echo '--- formats ---'
select number, category_slug, format from public_exhibits where number in (21,23) order by number;
select count(*) as random_ok from public.random_exhibit(null);
\echo '--- ANON guestbook ---'
set role anon; select set_config('request.jwt.claim.sub','',false);
select public.leave_word('hope') as a, public.leave_word('  thank   YOU ') as b, public.leave_word('Lighthouse') as c;
select public.leave_word('drop table; --');
select public.leave_word('two words three');
select public.leave_word('');
select * from public.guestbook_collection();
select count(*) from guestbook_words;
select public.moderate_word('Lighthouse','approved');
select format from exhibits limit 1;
reset role;
\echo '--- WRITER private edit ---'
set role authenticated; select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
insert into private_entries (category_slug,title,body) values ('memory','Mine','only for me');
update private_entries set body='edited' where title='Mine' returning body;
update private_entries set user_id='33333333-3333-3333-3333-333333333333' where title='Mine';
select count(*) as writer_sees_words from guestbook_words;
reset role;
\echo '--- OTHER user cannot edit ---'
set role authenticated; select set_config('request.jwt.claim.sub','33333333-3333-3333-3333-333333333333',false);
update private_entries set body='hacked' returning id;
reset role;
\echo '--- MODERATOR ---'
set role authenticated; select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',false);
select word, status, count(*) from guestbook_words group by 1,2 order by 1;
select public.moderate_word('Lighthouse','approved');
update private_entries set body='mod' returning id;
reset role;
set role anon; select set_config('request.jwt.claim.sub','',false);
select * from public.guestbook_collection();
select public.leave_word('lighthouse') as now_shown;
reset role;
select body from private_entries;
