import type { Exhibit } from "./types";

/**
 * FICTIONAL DEMONSTRATION EXHIBITS
 * --------------------------------
 * Every piece below was written by the museum's makers to show how exhibits look.
 * None of them are real visitor submissions, and the interface labels them as such.
 */
type Demo = Omit<Exhibit, "id" | "isDemo">;

const demos: Demo[] = [
  {
    number: 1,
    title: "The Kitchen Light",
    category: "letter",
    collection: "letters-without-addresses",
    presentation: "envelope",
    dateAdded: "2026-01-04",
    body: `Dear Mum,

You always left the kitchen light on when I came home late. I used to think it was to make sure I didn't trip on the step. I know now it was so you could hear the switch go off and know I was in.

I turn it off every night in my own house now. Nobody listens for it.

I wanted to tell you that I noticed. Not at the time — I noticed much later, which is the way of these things. But I did notice. Every single night you did it, it counted.

The step is still there, by the way. I still don't trip on it.`,
  },
  {
    number: 2,
    title: "I Was Proud of You",
    category: "unsaid",
    collection: "words-never-said",
    presentation: "framed",
    dateAdded: "2026-01-09",
    body: `At your graduation I said "well done" and then talked about parking.

What I meant was that I watched you fail the first year and go back anyway, and I have never been braver than that in my life. I was proud of you in a way that made my throat close, so I talked about parking.`,
  },
  {
    number: 3,
    title: "To the Bus Driver on Route 41",
    category: "thanks",
    collection: "thousand-thank-yous",
    presentation: "card",
    dateAdded: "2026-01-15",
    body: `Winter, a long time ago. I was nineteen, crying, and I didn't have the fare.

You looked at me for exactly one second and said, "Sit near the heater." That was all. You didn't make me explain.

I've thought about that second for years. I give people that second now, whenever I can. I wanted you to know it's still being passed along.`,
  },
  {
    number: 4,
    title: "The Cello in the Hallway",
    category: "dream",
    collection: "dreams-left-behind",
    presentation: "sealed",
    dateAdded: "2026-01-22",
    body: `It still stands in the hallway, in its case, between the coats and the umbrella stand. I tell people it's for decoration.

At sixteen I could play the first movement of something I can no longer name. I stopped because there was always something more sensible to do.

I'm not writing this to say I'll start again. I'm writing it because I want the dream to be somewhere other than a hallway.`,
  },
  {
    number: 5,
    title: "The Last Swim of Summer",
    category: "memory",
    collection: "if-i-could-go-back",
    presentation: "glass",
    dateAdded: "2026-02-01",
    body: `The lake was already too cold. We went in anyway because it was the last day, and because Grandad said it was "practically tropical," which it wasn't.

He stood at the edge in his trousers rolled to the knee and laughed at us for shrieking.

If I could go back I wouldn't change anything. I would just stay in the water a little longer, and look at him a little longer, and not be in such a hurry to get warm.`,
  },
  {
    number: 6,
    title: "For the One Who Moved Away",
    category: "apology",
    collection: "if-i-could-go-back",
    presentation: "folded",
    dateAdded: "2026-02-11",
    body: `I didn't come to the leaving party. I told you I was ill.

I wasn't ill. I just couldn't stand in a room and watch the most important friendship of my twenties turn into a thing that happens on birthdays.

So I made it a thing that happened on birthdays anyway, and then not even then. I'm sorry. It was cowardice dressed up as a cold.`,
  },
  {
    number: 7,
    title: "Open This When You're Tired",
    category: "future",
    collection: "dear-future-me",
    presentation: "sealed",
    dateAdded: "2026-02-19",
    body: `Hello. I don't know how old you are. I'm writing from a train with a cold coffee and a headache.

If you're reading this, you're probably tired. That's fine. You were tired here too, and we still got this far.

Please don't forget that you used to like walking for no reason. Please don't forget the sound of rain on a tent. Please don't let anyone convince you that rest is something you have to earn.`,
  },
  {
    number: 8,
    title: "Things I Should Have Said at the Interview",
    category: "unsaid",
    collection: "words-never-said",
    presentation: "card",
    dateAdded: "2026-02-27",
    body: `"Where do you see yourself in five years?"

Honestly? Somewhere with a window. Somewhere I'm not afraid of Sunday evenings. Somewhere I can say "I don't know" without it being a weakness.

I said "in a leadership role." I got the job. I've been looking for the window ever since.`,
  },
  {
    number: 9,
    title: "To Whoever Finds This Bench",
    category: "letter",
    collection: "letters-without-addresses",
    presentation: "envelope",
    dateAdded: "2026-03-06",
    body: `To whoever sits here next,

This is the bench where I decided to stay. I'm not going to explain from what. I'd only like you to know that people make enormous decisions on very ordinary benches, and that the pigeons don't take it personally.

Whatever you're carrying, it is allowed to be heavy. You are allowed to sit down with it for a while.`,
  },
  {
    number: 10,
    title: "Thank You for the Red Pen",
    category: "thanks",
    collection: "thousand-thank-yous",
    presentation: "card",
    dateAdded: "2026-03-14",
    body: `Miss — you covered my first story in red pen. Every margin. I was furious.

At the bottom you wrote: "This is worth the ink."

I didn't understand that the red was respect. I do now. I write for a living, and I still hear "worth the ink" every time I want to give up on a paragraph.`,
  },
  {
    number: 11,
    title: "The Bakery We Never Opened",
    category: "dream",
    collection: "dreams-left-behind",
    presentation: "folded",
    dateAdded: "2026-03-21",
    body: `We had a name for it. We had a sign drawn on a napkin. We had decided on blue tiles.

Then there was a mortgage, and then a baby, and then very sensible jobs that paid for both.

I don't regret the baby, or the jobs. But on Saturday mornings, when the house smells of bread, I still think: blue tiles. We would have had blue tiles.`,
  },
  {
    number: 12,
    title: "I Heard You",
    category: "unsaid",
    collection: "words-never-said",
    presentation: "glass",
    dateAdded: "2026-03-30",
    body: `In the hospital, near the end, you said something very quietly and I said "what was that?" and you shook your head and said "nothing, nothing."

I've spent a long time wondering what it was.

I think — I hope — it was something kind. So here is my answer to it, just in case: I heard you. I heard all of it, every day before that. I loved you too.`,
  },
  {
    number: 13,
    title: "Dear Me, at Seventy",
    category: "future",
    collection: "dear-future-me",
    presentation: "framed",
    dateAdded: "2026-04-08",
    body: `I hope you still dance badly in the kitchen. I hope you finally learned the names of trees. I hope someone still makes you laugh until you have to sit on the floor.

And if not — if it's quieter than I imagine — I hope you remember that once, at thirty-one, you were sitting in a library, hoping all of this for you.`,
  },
  {
    number: 14,
    title: "The Neighbour's Dog",
    category: "memory",
    collection: "if-i-could-go-back",
    presentation: "card",
    dateAdded: "2026-04-17",
    body: `A brown dog called Biscuit used to wait at the fence every day at a quarter past three for me to come home from school.

I never knew who taught him the time. I never asked the neighbour. I was eight and assumed the world simply arranged itself around children walking home.

I'd like to go back and ask. And I'd like to give Biscuit the entire sandwich, not just the crust.`,
  },
  {
    number: 15,
    title: "I'm Sorry I Laughed",
    category: "apology",
    collection: "words-never-said",
    presentation: "folded",
    dateAdded: "2026-04-26",
    body: `In Year 9 you told the class you wanted to be an astronaut and I laughed, and so everyone laughed.

I don't know where you are. I don't know if you remember. I do. I think about it whenever someone tells me something hopeful and I feel the old reflex rise.

I'm sorry. I hope you went somewhere very far away from people like who I was then.`,
  },
  {
    number: 16,
    title: "Letter to the House on Alder Street",
    category: "letter",
    collection: "letters-without-addresses",
    presentation: "glass",
    dateAdded: "2026-05-05",
    body: `Dear house,

I know you have new people now. I hope they found the loose floorboard and the little shelf behind it. I left something there for them: a note that says "this house is good at birthdays."

Thank you for holding us. Thank you for the radiator that knocked like a visitor. Thank you for never once asking us to be anything other than loud.`,
  },
  {
    number: 17,
    title: "Thank You, Stranger on the Platform",
    category: "thanks",
    collection: "thousand-thank-yous",
    presentation: "framed",
    dateAdded: "2026-05-16",
    body: `You saw my hands shaking and said, without looking at me, "the next one's only four minutes." Then you talked about your terrible tomatoes until the train came.

I still don't know if you had tomatoes. I've chosen to believe you did, and that they're doing better now.`,
  },
  {
    number: 18,
    title: "The Novel in the Drawer",
    category: "dream",
    collection: "dreams-left-behind",
    presentation: "envelope",
    dateAdded: "2026-06-02",
    body: `Two hundred and eleven pages. A lighthouse, a missing sister, a storm that arrives one chapter too late.

Nobody has read it. The drawer is the only reader it has ever had.

I'm leaving the first line here, so that at least one sentence gets out: "On the night the light went out, Ada was the only one still awake to notice."`,
  },
  {
    number: 19,
    title: "If You Still Feel Small",
    category: "future",
    collection: "dear-future-me",
    presentation: "card",
    dateAdded: "2026-06-19",
    body: `If you still feel small in rooms full of confident people — remember that you have been to every one of your bad days, and you came back from all of them.

That's not a small record. That's undefeated.`,
  },
  {
    number: 20,
    title: "The Phone Call on a Sunday",
    category: "apology",
    collection: "if-i-could-go-back",
    presentation: "envelope",
    dateAdded: "2026-07-03",
    body: `You called on a Sunday afternoon and I let it ring because I was in the middle of something I can't even remember now.

You left a voicemail. You just said, "Nothing important. Only wanted to hear you."

I'm sorry. Everything I was doing was less important than being heard by you. I've kept the voicemail. I play it when I need to remember what really matters.`,
  },
  {
    number: 21,
    title: "What the Garden Knew",
    category: "unsaid",
    collection: "words-never-said",
    presentation: "sealed",
    dateAdded: "2026-08-11",
    body: `I never told anyone that the reason I plant sunflowers every year is that the first summer after everything fell apart, one came up on its own in the cracked yard, from a seed a bird must have dropped.

I didn't plant it. I didn't deserve it. It grew anyway.

That's the whole secret. I just never said it out loud.`,
  },
  {
    number: 22,
    title: "A Bus Ticket, Folded Eight Times",
    category: "other",
    collection: "forgotten-drawer",
    presentation: "folded",
    dateAdded: "2026-09-02",
    body: `It's a single ticket, the route number worn away. It has been folded so small it's almost a pebble.

I have moved house four times and it has come with me every time, in the same drawer, under the same takeaway menus.

I don't remember the journey. I only remember that I was going somewhere I was nervous about, and that when I got there, it was all right.

I think that's why I keep it. Proof that a frightening trip once ended well.`,
  },
  {
    number: 23,
    title: "The List That Was Never Finished",
    category: "other",
    format: "note",
    collection: "forgotten-drawer",
    presentation: "card",
    dateAdded: "2026-09-20",
    body: `Found at the back of the drawer, in pencil:

1. Learn to make the soup properly.
2. Ask about the war.
3. Find out the name of the song.
4.

That's where it stops. I wrote it for my grandmother's last summer. I did the first one. I never did the second or the third, and I never decided what the fourth should be.

I'm leaving it here unfinished, because that's what it is.`,
  },
  {
    number: 24,
    title: "The Colour of the Front Door",
    category: "memory",
    collection: "almost-forgot",
    presentation: "glass",
    dateAdded: "2026-10-08",
    body: `I realised this morning that I can't remember the colour of the front door of the house I grew up in.

Green, I think. A dark green, with a brass letterbox that snapped like a mouth. I'm writing it down now — green, brass, snapping — before the green turns into blue in my mind, or into nothing at all.

It's strange which things leave first. I remember the smell of the hallway perfectly. It's the door that's going.`,
  },
  {
    number: 25,
    title: "How My Father Whistled",
    category: "memory",
    collection: "almost-forgot",
    presentation: "framed",
    dateAdded: "2026-11-14",
    body: `Two notes, rising, then one falling. He did it from the bottom of the stairs to say dinner was ready, and from the car park to say where he was.

I tried to do it today and couldn't get it right. So: two notes, rising, then one falling. Short, short, long.

There. Now it's written somewhere other than in me.`,
  },
];

export const DEMO_EXHIBITS: Exhibit[] = demos.map((d) => ({
  ...d,
  id: `demo-${d.number}`,
  isDemo: true,
}));
