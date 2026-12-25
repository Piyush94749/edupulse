import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  throw new Error("Set SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY.");
}

const supabase = createClient(url, serviceRoleKey, { auth: { persistSession: false } });

const categories = [
  { slug: "class11", name: "Class 11 (+2)", subjects: ["physics", "chemistry", "math", "biology", "english"] },
  { slug: "class12", name: "Class 12 (+2)", subjects: ["physics", "chemistry", "math", "biology", "english"] },
  { slug: "ioe", name: "IOE Entrance", subjects: ["physics", "chemistry", "math", "english"] },
  { slug: "cee", name: "CEE Entrance", subjects: ["physics", "chemistry", "biology", "english"] },
] as const;

const subjectNames: Record<string, string> = {
  physics: "Physics",
  chemistry: "Chemistry",
  math: "Mathematics",
  biology: "Biology",
  english: "English",
};

const difficultyMap: Record<string, "easy" | "medium" | "hard"> = { E: "easy", M: "medium", H: "hard" };
const labels = ["A", "B", "C", "D"];

type SourceQuestion = {
  i: string;
  c: string;
  d: "E" | "M" | "H";
  q: string;
  o: string[];
  a: number;
  e: string;
  t: "P" | "Y";
  p?: string;
};

function slug(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function chunks<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

async function upsertCategory(category: (typeof categories)[number]) {
  const { data, error } = await supabase
    .from("categories")
    .upsert({ slug: category.slug, name: category.name }, { onConflict: "slug" })
    .select("id")
    .single();
  if (error) throw error;
  return data.id as string;
}

async function upsertSubject(categoryId: string, categorySlug: string, subjectSlug: string) {
  const { data, error } = await supabase
    .from("subjects")
    .upsert({ category_id: categoryId, slug: subjectSlug, name: subjectNames[subjectSlug] }, { onConflict: "category_id,slug" })
    .select("id")
    .single();
  if (error) throw error;
  return data.id as string;
}

async function upsertChapter(subjectId: string, name: string) {
  const { data, error } = await supabase
    .from("chapters")
    .upsert({ subject_id: subjectId, slug: slug(name), name }, { onConflict: "subject_id,slug" })
    .select("id")
    .single();
  if (error) throw error;
  return data.id as string;
}

async function main() {
  let questionCount = 0;
  let optionCount = 0;

  for (const category of categories) {
    const categoryId = await upsertCategory(category);

    for (const subjectSlug of category.subjects) {
      const subjectId = await upsertSubject(categoryId, category.slug, subjectSlug);
      const file = path.join(process.cwd(), "data", category.slug, `${subjectSlug}.json`);
      const raw = await fs.readFile(file, "utf8");
      const source = JSON.parse(raw) as SourceQuestion[];

      const chapterIds = new Map<string, string>();
      for (const name of [...new Set(source.map((question) => question.c))]) {
        chapterIds.set(name, await upsertChapter(subjectId, name));
      }

      const questionRows = source.map((question) => ({
        legacy_id: question.i,
        chapter_id: chapterIds.get(question.c)!,
        prompt: question.q,
        passage: question.p ?? null,
        explanation: question.e,
        difficulty: difficultyMap[question.d],
        question_type: question.t === "Y" ? "pyq" : "practice",
        is_active: true,
      }));

      for (const batch of chunks(questionRows, 200)) {
        const { error } = await supabase.from("questions").upsert(batch, { onConflict: "legacy_id" });
        if (error) throw error;
        questionCount += batch.length;
      }

      const legacyIds = source.map((question) => question.i);
      const questionIdByLegacy = new Map<string, string>();
      for (const batch of chunks(legacyIds, 200)) {
        const { data, error } = await supabase.from("questions").select("id,legacy_id").in("legacy_id", batch);
        if (error) throw error;
        for (const question of data ?? []) questionIdByLegacy.set(question.legacy_id, question.id);
      }

      const optionRows = source.flatMap((question) => {
        const questionId = questionIdByLegacy.get(question.i);
        if (!questionId) throw new Error(`Missing imported question ${question.i}`);
        if (question.o.length !== 4) throw new Error(`${question.i} has ${question.o.length} options instead of 4`);
        return question.o.map((text, position) => ({
          question_id: questionId,
          label: labels[position],
          text,
          position,
          is_correct: position === question.a,
        }));
      });

      for (const batch of chunks(optionRows, 400)) {
        const { error } = await supabase
          .from("question_options")
          .upsert(batch, { onConflict: "question_id,position" });
        if (error) throw error;
        optionCount += batch.length;
      }

      console.log(`Imported ${source.length} questions for ${category.slug}/${subjectSlug}`);
    }
  }

  console.log(`Done: ${questionCount} questions and ${optionCount} options.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
