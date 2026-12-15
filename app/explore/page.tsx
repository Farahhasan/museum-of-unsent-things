import type { Metadata } from "next";
import { PageIntro } from "@/components/States";
import Explorer from "./Explorer";

export const metadata: Metadata = { title: "Explore Stories" };

export default function ExplorePage() {
  return (
    <>
      <PageIntro eyebrow="The Reading Room Catalogue" title="Explore Stories">
        Search the archive by word, by category, by collection — or by the number on an exhibit’s plaque.
      </PageIntro>
      <Explorer />
    </>
  );
}
