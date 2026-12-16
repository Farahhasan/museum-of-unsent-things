import type { Metadata } from "next";
import Gallery from "./Gallery";
import { PageIntro } from "@/components/States";

export const metadata: Metadata = { title: "The Gallery" };

export default function MuseumPage() {
  return (
    <>
      <PageIntro eyebrow="Wing I" title={<>The Gallery</>}>
        Every exhibit has a story. Some are only a few words long. Others take a little longer to unfold. Take your time.
      </PageIntro>
      <Gallery />
    </>
  );
}
