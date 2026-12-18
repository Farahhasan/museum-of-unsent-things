import type { Metadata } from "next";
import ConfessionsWing from "./ConfessionsWing";

export const metadata: Metadata = {
  title: "The Confessions Wing",
  description: "Anonymous unsent texts, each with a song and a signal. No names, ever.",
};

export default function Page() {
  return <ConfessionsWing />;
}
