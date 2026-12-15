import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { COLLECTIONS, collectionBySlug } from "@/lib/taxonomy";
import CollectionRoom from "./CollectionRoom";

export function generateStaticParams() {
  return COLLECTIONS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: collectionBySlug(slug)?.title ?? "Collection" };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const collection = collectionBySlug(slug);
  if (!collection) notFound();
  return <CollectionRoom slug={collection.slug} />;
}
