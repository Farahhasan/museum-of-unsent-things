import { EmptyState } from "@/components/States";

export default function NotFound() {
  return (
    <div className="px-5 pt-16">
      <EmptyState title="This room doesn’t exist — or not yet." action={{ href: "/museum", label: "Return to the gallery" }}>
        Some things never arrive where they were meant to. This page is one of them.
      </EmptyState>
    </div>
  );
}
