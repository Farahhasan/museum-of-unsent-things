"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { PageIntro } from "@/components/States";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

/** Optional account: a passwordless email link. Only needed to keep private entries across devices, or to moderate. */
export default function AccountPage() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [user, setUser] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState("");

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setUser(data.session?.user.email ?? null));
    const { data: sub } = sb.auth.onAuthStateChange((_e, s) => setUser(s?.user.email ?? null));
    return () => sub.subscription.unsubscribe();
  }, []);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb) return;
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setErr("Please enter a valid email address.");
      setStatus("error");
      return;
    }
    setStatus("sending");
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/account` } });
    if (error) {
      setErr("The link could not be sent. Please try again.");
      setStatus("error");
    } else setStatus("sent");
  }

  return (
    <>
      <PageIntro eyebrow="Optional" title="Your Account">
        You never need an account to read or to leave something behind.
      </PageIntro>
      <div className="mx-auto max-w-md px-5">
        {!isSupabaseConfigured ? (
          <div className="paper p-8 text-center text-brown">
            <p className="display text-2xl text-umber">Accounts aren’t switched on</p>
            <p className="mt-3 text-sm leading-relaxed text-brown-soft">
              This museum is running in demo mode, without a server. Everything you save stays in this browser.
            </p>
            <Link href="/private" className="btn btn-ghost mt-6">View kept-private entries</Link>
          </div>
        ) : user ? (
          <div className="paper p-8 text-center">
            <p className="text-sm text-brown-soft">Signed in. Your email is never shown publicly.</p>
            <div className="mt-6 flex flex-col gap-3">
              <Link href="/private" className="btn btn-ghost">Kept private</Link>
              <Link href="/reading-list" className="btn btn-ghost">Reading list</Link>
              <button type="button" className="btn btn-primary" onClick={() => getSupabase()?.auth.signOut()}>Sign out</button>
            </div>
          </div>
        ) : (
          <form onSubmit={send} className="paper p-8" noValidate>
            <label htmlFor={id} className="eyebrow">Email</label>
            <input id={id} type="email" autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={status === "error"} aria-describedby={`${id}-msg`} />
            <button type="submit" className="btn btn-primary mt-8 w-full" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Email me a sign-in link"}
            </button>
            <p id={`${id}-msg`} role="status" aria-live="polite" className={`mt-4 text-sm ${status === "error" ? "text-rose-deep" : "text-brown-soft"}`}>
              {status === "sent" ? "Check your inbox for a sign-in link." : status === "error" ? err : "Your email is used only to sign you in. It is never attached to exhibits."}
            </p>
          </form>
        )}
      </div>
    </>
  );
}
