import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, FEATURES, SUBJECT_NAMES, type CategoryId } from "@/lib/catalog";
import { getQuestionBank } from "@/lib/questions";

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!(category in CATEGORIES)) notFound();
  const id = category as CategoryId;
  const meta = CATEGORIES[id];
  const counts = await Promise.all(meta.subjects.map(async (subject) => [subject, (await getQuestionBank(id, subject)).length] as const));

  return (
    <div className="container section">
      <nav className="crumbs"><Link href="/">Home</Link><i>/</i><span>{meta.name}</span></nav>
      <div className="page-head"><div><span className="eyebrow">{meta.tag}</span><h1>{meta.name}</h1><p className="muted">{meta.desc}</p></div></div>
      <h2 className="h2">Study tools</h2>
      <div className="grid grid-4">{FEATURES.map((feature) => <Link className="feat feat-link glass" href={`/categories/${id}/${feature.id}`} key={feature.id}><h3>{feature.name}</h3><p className="muted">{feature.desc}</p></Link>)}</div>
      <h2 className="h2">Subjects</h2>
      <div className="grid grid-3">{counts.map(([subject, count]) => <Link className="subj-card glass" href={`/categories/${id}/subjects/${subject}`} key={subject}><div><h3>{SUBJECT_NAMES[subject]}</h3><p className="muted small">{count} questions</p></div></Link>)}</div>
    </div>
  );
}
