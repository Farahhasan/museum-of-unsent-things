import type { Metadata } from "next";
import { PageIntro } from "@/components/States";
import Explorer from "./Explorer";

export const metadata: Metadata = { title: "Explore Stories" };

export default function ExplorePage() {
  return (
    <>
      <PageIntro eyebrow="The catalogue" title="Explore Stories">
        Search for a word you remember, a kind of writing, a theme, or the number on an exhibit’s label.
      </PageIntro>
      <Explorer />
    </>
  );
}
