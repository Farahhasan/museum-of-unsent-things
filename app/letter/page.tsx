import type { Metadata } from "next";
import LetterExperience from "./LetterExperience";

export const metadata: Metadata = { title: "The Letter That Never Arrived" };

export default function Page() {
  return <LetterExperience />;
}
