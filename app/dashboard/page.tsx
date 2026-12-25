import Link from "next/link";
import { getDashboardCategories, getDashboardSubjects } from "@/lib/dashboard-data";

export default async function DashboardPage() {
  const categories = await getDashboardCategories();

  const categoryCards = await Promise.all(categories.map(async (category) => ({
    category,
    subjects: await getDashboardSubjects(category.id),
  })));

  return (
    <div className="container section">
      <div className="page-head">
        <div>
          <span className="eyebrow">Student dashboard</span>
          <h1>Choose a course</h1>
          <p className="muted">Select an exam category and start a timed test.</p>
        </div>
      </div>
      {categoryCards.length ? (
        <div className="grid grid-4">
          {categoryCards.map(({ category, subjects }) => (
            <Link className="cat-card glass" href={`/dashboard/${category.slug}`} key={category.id}>
              <div className="cat-top"><span className="chip">{category.tag || "Course"}</span></div>
              <h3>{category.name}</h3>
              <p className="muted">{category.description || "Course test dashboard."}</p>
              <div className="cat-subj">
                {subjects.map((subject) => <span key={subject.id}>{subject.name}</span>)}
              </div>
              <div className="cat-foot"><span>View tests</span><span className="go">Open</span></div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="glass pad"><p className="muted">No courses are available yet.</p></div>
      )}
    </div>
  );
}
