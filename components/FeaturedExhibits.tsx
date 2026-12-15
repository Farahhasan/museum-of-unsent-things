"use client";

import { listExhibits } from "@/lib/museum";
import { useAsync } from "@/lib/useAsync";
import ExhibitCard from "./ExhibitCard";
import { ArchiveLoader, ErrorState } from "./States";

export default function FeaturedExhibits() {
  const { data, loading, error, reload } = useAsync(() => listExhibits(), []);
  if (loading) return <ArchiveLoader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  // Show a varied selection of presentations, newest first.
  const seen = new Set<string>();
  const picks = [...(data ?? [])]
    .sort((a, b) => b.dateAdded.localeCompare(a.dateAdded))
    .filter((e) => (seen.has(e.presentation) ? false : (seen.add(e.presentation), true)))
    .slice(0, 3);
  return (
    <div className="mt-14 grid gap-14 md:grid-cols-3 md:gap-10">
      {picks.map((e, i) => (
        <ExhibitCard key={e.id} exhibit={e} className={`animate-fade-up ${i === 1 ? "md:mt-16" : ""}`} />
      ))}
    </div>
  );
}
