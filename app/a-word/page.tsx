import type { Metadata } from "next";
import WordBeforeYouLeave from "./WordBeforeYouLeave";

export const metadata: Metadata = {
  title: "A Word Before You Leave",
  description: "Leave one anonymous word behind in the museum’s guestbook.",
};

export default function Page() {
  return <WordBeforeYouLeave />;
}
