import { notFound } from "next/navigation";
import ExamRunner from "@/components/ExamRunner";
import { getFormatQuestions } from "@/lib/questions";
import { hashSeed, seededRandom, shuffled } from "@/lib/question-seed";
import { getDashboardCategory } from "@/lib/dashboard-data";
import { createDashboardClient } from "@/lib/dashboard-data";

export default async function MockTestPage({
  params,
}: {
  params: Promise<{ category: string; per: string }>;
}) {
  const { category, per: perText } = await params;
  const course = await getDashboardCategory(category);
  if (!course) notFound();
  const supabase = createDashboardClient();
  const { data: format, error } = await supabase
    .from("test_formats")
    .select("*")
    .eq("id", perText)
    .eq("category_id", course.id)
    .single();
  if (error || !format) notFound();
  const random = seededRandom(hashSeed(`${course.slug}-format-${format.id}`));
  const questions = shuffled(await getFormatQuestions(format.id), random).slice(0, format.question_count);

  return (
    <ExamRunner
      title={`${course.name} ${format.name}`}
      minutes={format.duration_minutes}
      questions={questions}
    />
  );
}
