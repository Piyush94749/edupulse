import { notFound } from "next/navigation";
import ExamRunner from "@/components/ExamRunner";
import { getFormatQuestions } from "@/lib/questions";
import { hashSeed, seededRandom, shuffled } from "@/lib/question-seed";
import { getDashboardCategory, getDashboardSubjects } from "@/lib/dashboard-data";
import { createDashboardClient } from "@/lib/dashboard-data";

export default async function SubjectTestPage({
  params,
}: {
  params: Promise<{ category: string; subject: string; count: string }>;
}) {
  const { category, subject, count: countText } = await params;
  const course = await getDashboardCategory(category);
  if (!course) notFound();
  const subjects = await getDashboardSubjects(course.id);
  const subjectRow = subjects.find((row) => row.slug.toLowerCase() === subject.toLowerCase());
  if (!subjectRow) notFound();
  const supabase = createDashboardClient();
  const { data: format, error } = await supabase
    .from("test_formats")
    .select("*")
    .eq("id", countText)
    .eq("category_id", course.id)
    .single();
  if (error || !format) notFound();
  const random = seededRandom(hashSeed(`${course.slug}-${subjectRow.slug}-${format.id}`));
  const questions = shuffled(
    (await getFormatQuestions(format.id)).filter((question) => question.subj?.toLowerCase() === subjectRow.slug.toLowerCase()),
    random,
  ).slice(0, format.question_count);

  return (
    <ExamRunner
      title={`${course.name} ${subjectRow.name} Test`}
      minutes={format.duration_minutes}
      questions={questions}
    />
  );
}
