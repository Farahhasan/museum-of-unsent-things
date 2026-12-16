"use client";

import { listExhibits } from "@/lib/museum";
import { formatOf } from "@/lib/formats";
import { useAsync } from "@/lib/useAsync";
import ExhibitCard from "./ExhibitCard";
import { weeklyPick } from "./FeaturedStory";
import { ArchiveLoader, ErrorState } from "./States";

/** A few recent exhibits, one of each kind, so the different forms sit side by side. */
export default function FeaturedExhibits() {
  const { data, loading, error, reload } = useAsync(() => listExhibits(), []);
  if (loading) return <ArchiveLoader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const week = weeklyPick(data ?? []);
  const seen = new Set<string>();
  const picks = [...(data ?? [])]
    .filter((e) => e.number !== week?.number)
    .sort((a, b) => b.dateAdded.localeCompare(a.dateAdded) || b.number - a.number)
    .filter((e) => (seen.has(formatOf(e)) ? false : (seen.add(formatOf(e)), true)))
    .slice(0, 4);
  return (
    <div className="mt-14 grid gap-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
      {picks.map((e, i) => (
        <ExhibitCard key={e.id} exhibit={e} compact className={`animate-fade-up ${i % 2 === 1 ? "lg:mt-12" : ""}`} />
      ))}
    </div>
  );
}
