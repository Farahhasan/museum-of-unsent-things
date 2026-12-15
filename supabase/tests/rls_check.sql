\set ON_ERROR_STOP 0
insert into auth.users values ('11111111-1111-1111-1111-111111111111','writer@x'),('22222222-2222-2222-2222-222222222222','mod@x'),('33333333-3333-3333-3333-333333333333','other@x');
insert into public.admins values ('22222222-2222-2222-2222-222222222222');

\echo '--- ANON ---'
set role anon; select set_config('request.jwt.claim.sub','',false);
select count(*) as public_exhibits from public_exhibits;
select public.submit_for_review('The Librarian','thanks','You let me stay after closing every Thursday and never asked why.', true, true) is not null as submitted;
select public.submit_for_review('x','thanks','short', true) ;
select public.submit_for_review('Valid title','thanks','You let me stay after closing every Thursday and never asked why.', false);
select count(*) as anon_sees_submissions from submissions;
insert into submissions (category_slug,title,body,consent_public) values ('thanks','Direct','direct insert bypassing the function should fail here', true);
select count(*) as anon_private from private_entries;
insert into private_entries (user_id, category_slug,title,body) values ('11111111-1111-1111-1111-111111111111','memory','x','y');
select submission_id from exhibits limit 1;
select public.approve_submission((select id from submissions limit 1),'t','b','words-never-said','glass');
reset role;

\echo '--- WRITER (signed in) ---'
set role authenticated; select set_config('request.jwt.claim.sub','11111111-1111-1111-1111-111111111111',false);
insert into private_entries (category_slug,title,body) values ('memory','Mine','only for me');
select count(*) as writer_private from private_entries;
select count(*) as writer_sees_submissions from submissions;
select public.submit_for_review('Not anonymous','unsaid','I wanted to say this for a long time but never found the moment.', true, false) is not null as submitted;
select public.is_admin() as writer_is_admin;
update submissions set status='approved';
reset role;

\echo '--- OTHER USER ---'
set role authenticated; select set_config('request.jwt.claim.sub','33333333-3333-3333-3333-333333333333',false);
select count(*) as other_sees_private from private_entries;
delete from private_entries; select 'deleted rows above should be 0' as note;
reset role;

\echo '--- MODERATOR ---'
set role authenticated; select set_config('request.jwt.claim.sub','22222222-2222-2222-2222-222222222222',false);
select public.is_admin() as mod_is_admin;
select count(*) as mod_sees_submissions, count(user_id) as linked from submissions;
select count(*) as mod_sees_private from private_entries;
select public.approve_submission((select id from submissions where title='Not anonymous'),'Not anonymous','I wanted to say this for a long time but never found the moment.','words-never-said','framed','ok') as new_number;
select public.reject_submission((select id from submissions where title='The Librarian'),'rejected','test');
select title,status,user_id from submissions order by title;
reset role;

\echo '--- ANON after publish ---'
set role anon; select set_config('request.jwt.claim.sub','',false);
select number,title from public_exhibits where not is_demo;
select * from public.random_exhibit(null) limit 0;
reset role;
