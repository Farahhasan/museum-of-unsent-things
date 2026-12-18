# Looking after The Museum of Unsent Things

A plain-language guide for the museum's owner. No coding needed.

**Your important links**

| What | Link |
|---|---|
| Your live website | https://museum-of-unsent-things.vercel.app |
| Curator's Desk (approve stories) | https://museum-of-unsent-things.vercel.app/admin |
| Sign in | https://museum-of-unsent-things.vercel.app/account |
| Vercel (hosting) | https://vercel.com/dashboard |
| Supabase (database) | https://supabase.com/dashboard |
| GitHub (the code) | https://github.com/Farahhasan/museum-of-unsent-things |

---

## 1. Every few days: review new stories

1. Open the **Curator's Desk**. If it says "locked", sign in first at `/account`.
2. Click each story under **Awaiting review** and read it in full.
3. Remove anything that could identify a person by editing the text box:
   - names
   - towns, schools and workplaces
   - emails, phone numbers and social media handles
   - very specific dates
4. Choose a **Collection** and check the preview on the right. How a story looks (letter, note, diary page, memory, typed confession or archive card) follows the kind of writing the visitor chose, so there's nothing to pick.
5. Click one of these:
   - **Approve & publish**: the story appears in the gallery straight away.
   - **Put on hold**: you're unsure and want to come back to it later.
   - **Decline**: it is never shown.

**Decline a story if it:**
- names or clearly identifies a real person, including the writer
- accuses an identifiable person of something
- contains hate, threats, harassment or sexual content
- describes methods of self-harm or suicide
- is spam, an advert, or contains links

**If a story mentions self-harm or not wanting to live**, the desk shows a wellbeing note. Submissions are anonymous, so you can't contact the writer. Don't publish methods or details. A gentle story about having survived a hard time can be fine. If in doubt, decline.

The orange **⚑ screening notes** are hints, not decisions. You always decide.

**Confessions.** On the Curator's Desk, the **Confessions** tab lists confessions waiting for you. Click **Show on the wall** to publish one, or **Hide** to keep it off the wall. Hide anything that names or clearly points to a real person (a name, initials, a desk, a team), anything unkind, and anything that isn't really a confession. Guesses and reaction numbers are private to each writer, so you won't see them.

**Guestbook words.** On the Curator's Desk, the **Guestbook words** tab lists words visitors typed themselves for *A Word Before You Leave*. Click **Show** to add a word to the guestbook, or **Hide** to keep it out. Suggested words (Hope, Home, Forgiveness…) appear automatically and never need checking. Hide anything that is a name, rude, or not really a word.

---

## 2. Every week: keep the database awake

Supabase's free plan **pauses a project after about 7 days without activity**. While it's paused, the website shows *"The archive is quiet for a moment."*

- Visiting the website, and especially opening the Curator's Desk, counts as activity.
- If the project does pause: go to Supabase, open the project, and click **Restore project**. It's back within a few minutes. Nothing is lost.

---

## 3. Every month: back up your stories

The free plan doesn't give you downloadable backups, so keep your own copy.

1. In Supabase, open **Table Editor**.
2. Click the **exhibits** table, then **Export** (or the `⋯` menu), then **Export as CSV**.
3. Do the same for **submissions**.
4. Save both files somewhere safe, such as your computer or Google Drive, with the date in the file name.

These files contain people's writing, so keep them private.

---

## 4. Common tasks

All of these are done in Supabase: **SQL Editor → + New query → paste → Run**.

**Remove the fictional demonstration stories** (once you have enough real ones):
```sql
delete from public.exhibits where is_demo;
```

**Hide a published story** (use the number on its plaque, e.g. No. 105):
```sql
update public.exhibits set is_published = false where number = 105;
```
To show it again, run the same line with `true` instead of `false`.

**Add another moderator.** Only do this for someone you trust completely. They sign in on the website first, then you copy their User UID from **Authentication → Users** and run:
```sql
insert into public.admins (user_id) values ('THEIR-USER-UID');
```

**Remove a moderator:**
```sql
delete from public.admins where user_id = 'THEIR-USER-UID';
```

---

## 4b. When the website gets a database update

Some improvements need a small change to the database too. These come as numbered files in the `supabase/migrations` folder on GitHub (`0001_…`, `0002_…`, and so on). You've already run `0001`.

To run a new one:

1. Open the file on GitHub and click the **copy** icon above the code.
2. In Supabase, go to **SQL Editor → + New query**, paste it, and click **Run**.
3. You should see **"Success"**. Each file is safe to run more than once.

**Current list:**
- `0001_museum.sql`: the original setup
- `0002_new_collections.sql`: adds *The Forgotten Drawer* and *The Things We Almost Forgot*
- `0003_formats_guestbook.sql`: the guestbook (*A Word Before You Leave*), editing of kept-private entries, and corrections to two demonstration exhibits. **Until you run this, the guestbook shows "couldn't be opened" and editing private entries kept in an account won't work.**
- `0004_confessions.sql`: the **Confessions Wing** (`/confessions`): anonymous unsent texts, kind reactions, private guesses, and secret match. **Until you run this, the Confessions page shows "The archive is quiet for a moment."**

## 5. Keep your accounts secure

The website is only as safe as the three accounts that control it.

- Turn on **two-factor authentication** in **GitHub**, **Vercel** and **Supabase**. Look in each one's account or security settings.
- Use a **different strong password** for each.
- **Never share or paste anywhere:**
  - the Supabase **service_role / secret key**
  - your **database password**
- These two are *meant* to be public and are fine:
  - the Project URL
  - the publishable key

---

## 6. Making changes to the website

1. Go to **https://claude.ai/code** and start a new session with the repository **Farahhasan/museum-of-unsent-things**.
2. Describe the change in plain words, for example: *"Change the homepage quote to …, then push it to GitHub."*
3. Vercel updates the live site automatically within 1–2 minutes.
4. If you don't like a change, ask Claude to undo it. Every version is saved on GitHub.

---

## 6b. Turning on "Contact the Creator"

The About page and the footer have a **Contact the Creator** link. Until you choose a contact method it simply says *"A way to contact the creator will be added here soon."* No email address is shown or invented.

When you're ready, add **one** of these in Vercel → your project → **Settings → Environment Variables** (type **Config**, environment **Production**):

| Name | Example value | What happens |
|---|---|---|
| `NEXT_PUBLIC_CREATOR_CONTACT_EMAIL` | an email address you're happy to make public | the link opens the visitor's email app |
| `NEXT_PUBLIC_CREATOR_CONTACT_URL` | a link to a contact form (e.g. a Google Form or Tally form) | the link opens that form |

Then go to **Deployments → ⋯ → Redeploy**. Anything you put here is visible to everyone, so use an address made for the museum rather than your personal one. To hide it again, delete the variable and redeploy.

## 7. If something goes wrong

| What you see | What to do |
|---|---|
| Website won't load at all | Vercel → your project → **Deployments**. If the top one says **Error**, open it, copy the error, and ask Claude to fix it. You can also click **⋯ → Promote** on the last working deployment to go back to it. |
| "The archive is quiet for a moment" | Supabase has probably paused the project. Open Supabase and click **Restore project**. |
| Sign-in email link opens "localhost" | Supabase → **Authentication → URL Configuration**. **Site URL** must be `https://museum-of-unsent-things.vercel.app`, and **Redirect URLs** must include `https://museum-of-unsent-things.vercel.app/**`. Then request a *new* link. |
| No sign-in email arrives | Check spam. Supabase's free email service sends only a few emails per hour, so wait an hour and try again. |
| Curator's Desk says "locked" | Sign in at `/account` with your moderator email. |
| New stories don't appear in the gallery | They need your approval at `/admin` first. |

---

## 8. Costs

Everything currently runs on **free plans**: GitHub, Vercel Hobby and Supabase Free. You'd only pay if you:

- buy your own domain name (about £10–15 a year), or
- grow very large and need a paid plan. Both Vercel and Supabase email you well before you reach a limit.

---

## 10. Getting found on Google

The site already has a **sitemap** (`/sitemap.xml`) and tells search engines to skip private pages such as `/admin`. To ask Google to list it:

1. Go to **https://search.google.com/search-console** and sign in with a Google account.
2. Click **Add property**, choose **URL prefix**, enter `https://museum-of-unsent-things.vercel.app`, and click **Continue**.
3. Choose the **HTML tag** method. Google shows a line like
   `<meta name="google-site-verification" content="AbC123…" />`.
   Copy only the code inside `content="…"`.
4. In **Vercel → Settings → Environment Variables**, add:
   - **Key:** `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`
   - **Value:** the code you copied (type **Config**, all environments)
5. **Redeploy** (Deployments → ⋯ → Redeploy). When it shows **Ready**, go back to Google and click **Verify**.
6. In Search Console, open **Sitemaps**, enter `sitemap.xml`, and click **Submit**.

Google usually starts showing the site within a few days to a few weeks. Sharing the link elsewhere, for example on social media or a blog, helps Google find it sooner.

## 9. Before you share the museum widely

- Read the **About → Privacy** page and make sure you're comfortable with every promise it makes. Ask Claude to change the wording if anything doesn't fit how you run the museum.
- If you expect visitors from the UK or EU, consider adding a short privacy policy and a contact email for removal requests. Claude can add these pages for you.
