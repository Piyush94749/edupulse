import Link from "next/link";
import { notFound } from "next/navigation";
import { CATEGORIES, SUBJECT_NAMES, type CategoryId } from "@/lib/catalog";
import { getQuestionBank } from "@/lib/questions";

export default async function SubjectPage({ params }: { params: Promise<{ category: string; subject: string }> }) {
  const { category, subject } = await params;
  if (!(category in CATEGORIES)) notFound();
  const id = category as CategoryId;
  if (!(CATEGORIES[id].subjects as readonly string[]).includes(subject)) notFound();
  const questions = await getQuestionBank(id, subject);
  const chapters = [...new Set(questions.map((question) => question.c))];

  return (
    <div className="container section">
      <nav className="crumbs"><Link href="/">Home</Link><i>/</i><Link href={`/categories/${id}`}>{CATEGORIES[id].name}</Link><i>/</i><span>{SUBJECT_NAMES[subject as keyof typeof SUBJECT_NAMES]}</span></nav>
      <div className="page-head"><div><span className="eyebrow">{CATEGORIES[id].short}</span><h1>{SUBJECT_NAMES[subject as keyof typeof SUBJECT_NAMES]}</h1><p className="muted">{questions.length} questions across {chapters.length} topics.</p></div></div>
      <h2 className="h2">Chapters</h2>
      <div className="glass pad rows">{chapters.map((chapter) => <div className="row" key={chapter}><div><b>{chapter}</b></div></div>)}</div>
    </div>
  );
}
