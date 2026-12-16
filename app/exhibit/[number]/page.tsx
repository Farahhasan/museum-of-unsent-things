import type { Metadata } from "next";
import { DEMO_EXHIBITS } from "@/lib/demo-exhibits";
import { formatExhibitNumber } from "@/lib/taxonomy";
import ExhibitPage from "./ExhibitPage";

// Demonstration pieces are pre-built; every other exhibit page is rendered when first visited.
export function generateStaticParams() {
  return DEMO_EXHIBITS.map((e) => ({ number: String(e.number) }));
}

export async function generateMetadata({ params }: { params: Promise<{ number: string }> }): Promise<Metadata> {
  const { number } = await params;
  const n = Number(number);
  const demo = DEMO_EXHIBITS.find((e) => e.number === n);
  return { title: demo ? `${demo.title} (${formatExhibitNumber(n)})` : `Exhibit ${formatExhibitNumber(n || 0)}` };
}

export default async function Page({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  return <ExhibitPage number={Number(number)} />;
}
