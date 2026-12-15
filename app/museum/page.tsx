import type { Metadata } from "next";
import Gallery from "./Gallery";
import { PageIntro } from "@/components/States";

export const metadata: Metadata = { title: "The Gallery" };

export default function MuseumPage() {
  return (
    <>
      <PageIntro eyebrow="Wing I · The Gallery" title={<>The Gallery</>}>
        Every piece on these walls was once kept quietly by someone. Step closer to read.
      </PageIntro>
      <Gallery />
    </>
  );
}
