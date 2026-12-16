-- ============================================================================
--  Update 0002 — two new collections: The Forgotten Drawer, The Things We Almost Forgot
--  Safe to run more than once. Run it in Supabase → SQL Editor → New query → Run.
-- ============================================================================

insert into public.collections (slug, title, subtitle, description, layout, sort_order) values
  ($x$forgotten-drawer$x$, $x$The Forgotten Drawer$x$, $x$Small things kept for reasons no one remembers.$x$, $x$An old desk drawer, pulled open at last.$x$, $x$drawer$x$, 7),
  ($x$almost-forgot$x$, $x$The Things We Almost Forgot$x$, $x$Memories caught just before they faded.$x$, $x$A room of fading pages.$x$, $x$fading$x$, 8)
on conflict (slug) do nothing;

-- Four new FICTIONAL demonstration pieces for the new rooms.
-- Added only if you loaded the original demonstration pieces (seed.sql).
insert into public.exhibits (number, title, category_slug, collection_slug, body, presentation, is_demo, date_added)
select v.* from (values
  (22, $x$A Bus Ticket, Folded Eight Times$x$, $x$other$x$, $x$forgotten-drawer$x$, $x$It's a single ticket, the route number worn away. It has been folded so small it's almost a pebble.

I have moved house four times and it has come with me every time, in the same drawer, under the same takeaway menus.

I don't remember the journey. I only remember that I was going somewhere I was nervous about, and that when I got there, it was all right.

I think that's why I keep it. Proof that a frightening trip once ended well.$x$, $x$folded$x$, true, $x$2026-09-02$x$::date),
  (23, $x$The List That Was Never Finished$x$, $x$letter$x$, $x$forgotten-drawer$x$, $x$Found at the back of the drawer, in pencil:

1. Learn to make the soup properly.
2. Ask about the war.
3. Find out the name of the song.
4.

That's where it stops. I wrote it for my grandmother's last summer. I did the first one. I never did the second or the third, and I never decided what the fourth should be.

I'm leaving it here unfinished, because that's what it is.$x$, $x$card$x$, true, $x$2026-09-20$x$::date),
  (24, $x$The Colour of the Front Door$x$, $x$memory$x$, $x$almost-forgot$x$, $x$I realised this morning that I can't remember the colour of the front door of the house I grew up in.

Green, I think. A dark green, with a brass letterbox that snapped like a mouth. I'm writing it down now — green, brass, snapping — before the green turns into blue in my mind, or into nothing at all.

It's strange which things leave first. I remember the smell of the hallway perfectly. It's the door that's going.$x$, $x$glass$x$, true, $x$2026-10-08$x$::date),
  (25, $x$How My Father Whistled$x$, $x$memory$x$, $x$almost-forgot$x$, $x$Two notes, rising, then one falling. He did it from the bottom of the stairs to say dinner was ready, and from the car park to say where he was.

I tried to do it today and couldn't get it right. So: two notes, rising, then one falling. Short, short, long.

There. Now it's written somewhere other than in me.$x$, $x$framed$x$, true, $x$2026-11-14$x$::date)
) as v(number, title, category_slug, collection_slug, body, presentation, is_demo, date_added)
where exists (select 1 from public.exhibits where is_demo)
on conflict (number) do nothing;
