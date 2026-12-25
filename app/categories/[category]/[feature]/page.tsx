import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, FEATURES, type CategoryId } from "@/lib/catalog";

export default async function FeaturePage({ params }: { params: Promise<{ category: string; feature: string }> }) {
  const { category, feature } = await params;
  if (!(category in CATEGORIES)) notFound();
  const id = category as CategoryId;
  const meta = FEATURES.find((item) => item.id === feature);
  if (!meta) notFound();

  return (
    <div className="container section">
      <nav className="crumbs"><Link href="/">Home</Link><i>/</i><Link href={`/categories/${id}`}>{CATEGORIES[id].name}</Link><i>/</i><span>{meta.name}</span></nav>
      <div className="page-head"><div><span className="eyebrow">{CATEGORIES[id].short}</span><h1>{meta.name}</h1><p className="muted">{meta.desc}</p></div></div>
      {feature === "mock" ? (
        <div className="glass pad">
          <p>The exam engine is ready to be ported as a React client component. The Supabase-backed attempt flow can be connected here.</p>
          <Link className="btn btn-primary" href={`/categories/${id}`}>Back to category</Link>
        </div>
      ) : <div className="glass pad"><p>This feature page shell is ported. Its React/Supabase implementation can follow the existing page behavior.</p></div>}
    </div>
  );
}
