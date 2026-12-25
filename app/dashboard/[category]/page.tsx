import Link from "next/link";
import { notFound } from "next/navigation";
import { getDashboardCategory, getDashboardSubjects, getDashboardTestFormats } from "@/lib/dashboard-data";

export default async function CourseDashboardPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: slug } = await params;
  const category = await getDashboardCategory(slug);
  if (!category) notFound();
  const subjects = await getDashboardSubjects(category.id);
  const formats = await getDashboardTestFormats(category.id);

  return (
    <div className="container section">
      <nav className="crumbs"><Link href="/dashboard">Courses</Link><i>/</i><span>{category.name}</span></nav>
      <div className="page-head">
        <div>
          <span className="eyebrow">{category.tag || "Course"}</span>
          <h1>{category.name}</h1>
          <p className="muted">{category.description || "Course test dashboard."}</p>
        </div>
      </div>

      <h2 className="h2">Standard tests</h2>
      <p className="muted">
        Choose a course test. The full test combines subjects; 15 and 30 question formats use selected test configurations.
      </p>
      <div className="grid grid-3">
        {formats.map((format) => {
          return (
            <Link className="glass pad course-test-card" href={`/dashboard/${category.slug}/test/mock/${format.id}`} key={format.id}>
              <h3>{format.question_count >= 100 ? `${format.name} — Combined subjects` : format.name}</h3>
              <p className="muted">{format.question_count} questions · {format.duration_minutes} minutes</p>
              <span className="btn btn-primary btn-sm">Start mock</span>
            </Link>
          );
        })}
      </div>

      <h2 className="h2">Subject-wise tests</h2>
      <div className="grid grid-2">
        {subjects.map((subject) => (
          <div className="glass pad course-subject" key={subject.id}>
            <h3>{subject.name}</h3>
            <p className="muted">Timed test covering this whole subject.</p>
            <div className="course-test-actions">
              {formats.filter((format) => format.question_count < 100).map((format) => (
                <Link
                  className="btn btn-ghost btn-sm"
                  href={`/dashboard/${category.slug}/test/subject/${subject.slug}/${format.id}`}
                  key={format.id}
                >
                  {format.name} · {format.question_count} Q · {format.duration_minutes} min
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
