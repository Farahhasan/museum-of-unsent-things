-- Checks for 0004_confessions.sql. Run after bootstrap_local.sql and migrations 0001–0004 on a scratch database.
\set ON_ERROR_STOP 0
insert into auth.users values ('a1111111-1111-1111-1111-111111111111','sam@work.test'),('a2222222-2222-2222-2222-222222222222','mod@work.test'),('a3333333-3333-3333-3333-333333333333','alex@work.test')
  on conflict do nothing;
insert into public.admins values ('a2222222-2222-2222-2222-222222222222') on conflict do nothing;

\echo '--- ANON: leave a confession, read the wall ---'
set role anon; select set_config('request.jwt.claim.sub','',false);
select set_config('t.writer', public.submit_confession('crush','you always hold the door for me. i come in at 9:10 on purpose.','Golden Hour · JVKE','blue','Fri'), false) is not null as got_token;
select count(*) as wall_before_review from public.confession_wall();          -- expect 0 (still pending)
select count(*) as anon_reads_table from public.confessions;                   -- expect error: permission denied
insert into public.confessions (mood, body, writer_hash) values ('crush','direct insert must fail','x'); -- expect error
select public.submit_confession('crush','short',null,null,null);              -- expect error: invalid_body
select public.submit_confession('angry','this mood is not allowed here',null,null,null); -- expect error: invalid_mood
select public.moderate_confession((select id from public.confession_wall() limit 1),'approved'); -- expect error
reset role;

\echo '--- MODERATOR: sees and approves it ---'
set role authenticated; select set_config('request.jwt.claim.sub','a2222222-2222-2222-2222-222222222222',false);
select count(*) as mod_sees_pending from public.confessions where status = 'pending';  -- expect 1
select writer_hash from public.confessions limit 1;                                   -- expect error: column not granted
select public.moderate_confession((select id from public.confessions limit 1),'approved');
select count(*) as mod_reads_guesses from public.confession_guesses;                  -- expect error: guesses are the writer's
reset role;

\echo '--- ANON: wall, reactions, guesses ---'
set role anon; select set_config('request.jwt.claim.sub','',false);
select count(*) as wall_after_review, max(guess_count) as guesses from public.confession_wall();  -- expect 1, 0
select public.react_confession((select id from public.confession_wall() limit 1),'go');
select public.react_confession((select id from public.confession_wall() limit 1),'delulu');        -- expect error
select set_config('t.guesser', public.guess_confession((select id from public.confession_wall() limit 1),'guess','the person by the window'), false) is not null as guessed;
select public.guess_confession((select id from public.confession_wall() limit 1),'its_me',null) is not null as its_me_sent;
select max(guess_count) as guess_count_public from public.confession_wall();                     -- expect 1 (its_me not counted)
select (public.my_confessions(array['not-a-real-token']))::text as stranger_view;                   -- expect []
select jsonb_array_length(public.my_confessions(array[current_setting('t.writer')])) as writer_sees_own;  -- expect 1
select (public.my_confessions(array[current_setting('t.writer')])->0->'reactions'->>'go') as go_count,   -- expect 1
       (public.my_confessions(array[current_setting('t.writer')])->0->>'its_me') as its_me;              -- expect 1
select public.answer_guess('wrong-token', (select (public.my_confessions(array[current_setting('t.writer')])->0->'guesses'->0->>'id')::uuid), 'warm'); -- expect error not_found
select public.answer_guess(current_setting('t.writer'), (select (public.my_confessions(array[current_setting('t.writer')])->0->'guesses'->0->>'id')::uuid), 'warm');
select kind, guess, hint from public.my_guesses(array[current_setting('t.guesser')]);             -- expect guess / warm
select count(*) as stranger_guesses from public.my_guesses(array['nope']);                        -- expect 0
reset role;

\echo '--- SECRET MATCH ---'
set role anon; select set_config('request.jwt.claim.sub','',false);
select public.add_crush('alex@work.test');                                                         -- expect error: not granted to anon
reset role;
set role authenticated; select set_config('request.jwt.claim.sub','a1111111-1111-1111-1111-111111111111',false);
select public.add_crush('Alex@Work.test');
select public.add_crush('sam@work.test');                                                          -- expect error own_email
select count(*) as sam_matches_before from public.my_matches();                                   -- expect 0
reset role;
set role authenticated; select set_config('request.jwt.claim.sub','a3333333-3333-3333-3333-333333333333',false);
select count(*) as alex_sees_sams_list from public.crush_picks;                                   -- expect 0
select public.add_crush('sam@work.test');
select their_email as alex_match from public.my_matches();                                        -- expect sam@work.test
reset role;
set role authenticated; select set_config('request.jwt.claim.sub','a1111111-1111-1111-1111-111111111111',false);
select their_email as sam_match from public.my_matches();                                         -- expect alex@work.test
select public.add_crush('a@b.co'); select public.add_crush('c@d.co'); select public.add_crush('e@f.co'); -- third extra one: list_full
delete from public.crush_picks where their_email = 'a@b.co';
select count(*) as sam_list_after_delete from public.crush_picks;                                 -- expect 2
reset role;
