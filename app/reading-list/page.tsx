"use client";

import ExhibitCard from "@/components/ExhibitCard";
import { useReadingList } from "@/components/SaveButton";
import { ArchiveLoader, EmptyState, ErrorState, PageIntro } from "@/components/States";
import { listExhibits } from "@/lib/museum";
import { useAsync } from "@/lib/useAsync";

export default function ReadingListPage() {
  const saved = useReadingList();
  const { data, loading, error, reload } = useAsync(() => listExhibits(), []);
  const items = (data ?? []).filter((e) => saved.includes(e.number));

  return (
    <>
      <PageIntro eyebrow="Yours" title="Your Reading List">
        The exhibits you set aside to return to. Kept on this device{" "}
        <span className="not-italic text-sm">(and in your account, if you’re signed in)</span>.
      </PageIntro>
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        {loading ? (
          <ArchiveLoader />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : !items.length ? (
          <EmptyState title="Nothing set aside yet." action={{ href: "/listening-room", label: "Visit the Listening Room" }}>
            When a story stays with you, save it — it will wait for you here.
          </EmptyState>
        ) : (
          <div className="grid gap-14 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((e) => <ExhibitCard key={e.id} exhibit={e} className="animate-fade-up" />)}
          </div>
        )}
      </div>
    </>
  );
}
