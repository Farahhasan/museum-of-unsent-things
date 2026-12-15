import type { Metadata } from "next";

export const metadata: Metadata = { title: "Curator’s Desk", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
