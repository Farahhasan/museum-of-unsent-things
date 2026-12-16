/**
 * The museum's creator, and how to reach them.
 *
 * Contact is switched off until one of these is set in Vercel → Settings → Environment Variables
 * (type: Config), then redeployed:
 *   NEXT_PUBLIC_CREATOR_CONTACT_EMAIL  e.g. hello@example.com   → shows an email link
 *   NEXT_PUBLIC_CREATOR_CONTACT_URL    e.g. a contact-form page → shows a link to that page
 * Until then, "Contact the Creator" leads to a short note on the About page. No address is invented.
 */
/** Public credit: first name only. */
export const CREATOR = { name: "Farah" };

const email = (process.env.NEXT_PUBLIC_CREATOR_CONTACT_EMAIL || "").trim();
const url = (process.env.NEXT_PUBLIC_CREATOR_CONTACT_URL || "").trim();

export const CREATOR_CONTACT: { href: string; label: string } | null = email
  ? { href: `mailto:${email}`, label: email }
  : url
    ? { href: url, label: "Contact form" }
    : null;
