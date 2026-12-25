import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

export type Difficulty = "E" | "M" | "H";

export type Question = {
  i: string;
  c: string;
  d: Difficulty;
  q: string;
  o: string[];
  a: number;
  e: string;
  t: "P" | "Y";
  p?: string;
  subj?: string;
};

function supabaseUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL;
}

function supabaseAnonKey() {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
}

function fromJson(json: unknown): Question[] {
  if (!Array.isArray(json)) throw new Error("Question bank JSON must be an array.");
  return json as Question[];
}

async function getJsonQuestionBank(category: string, subject: string): Promise<Question[]> {
  const file = path.join(process.cwd(), "data", category, `${subject}.json`);
  const raw = await fs.readFile(file, "utf8");
  return fromJson(JSON.parse(raw));
}

async function getSupabaseQuestionBank(category: string, subject: string): Promise<Question[]> {
  const url = supabaseUrl();
  const key = supabaseAnonKey();
  if (!url || !key) throw new Error("Supabase environment variables are not configured.");

  const supabase = createClient(url, key);
  const [categoriesResult, subjectsResult, chaptersResult, questionsResult] = await Promise.all([
    supabase.from("categories").select("*"),
    supabase.from("subjects").select("*"),
    supabase.from("chapters").select("*"),
    supabase.from("questions").select("*"),
  ]);
  if (categoriesResult.error) throw categoriesResult.error;
  if (subjectsResult.error) throw subjectsResult.error;
  if (chaptersResult.error) throw chaptersResult.error;
  if (questionsResult.error) throw questionsResult.error;

  const categoryRow = (categoriesResult.data ?? []).find((row: any) => row.slug === category);
  if (!categoryRow) return [];
  const subjectRows = (subjectsResult.data ?? []).filter((row: any) => row.category_id === categoryRow.id);
  const subjectRow = subjectRows.find((row: any) => row.slug === subject);
  if (!subjectRow) return [];
  const chapterRows = (chaptersResult.data ?? []).filter((row: any) => row.subject_id === subjectRow.id);
  const chapterIds = new Set(chapterRows.map((row: any) => row.id));
  const questions = (questionsResult.data ?? []).filter((row: any) =>
    chapterIds.has(row.chapter_id) &&
    (row.status ? row.status !== "archived" : row.is_active !== false),
  );
  if (!questions?.length) return [];

  const questionIds = questions.map((question: any) => question.id);
  const { data: options, error: optionError } = await supabase
    .from("question_options")
    .select("*")
    .in("question_id", questionIds)
    .order("position");
  if (optionError) throw optionError;

  const chapterById = new Map(chapterRows.map((row: any) => [row.id, row]));
  const optionsByQuestion = new Map<string, any[]>();
  for (const option of options ?? []) {
    const list = optionsByQuestion.get(option.question_id) ?? [];
    list.push(option);
    optionsByQuestion.set(option.question_id, list);
  }

  const difficultyMap: Record<string, Difficulty> = { easy: "E", medium: "M", hard: "H" };
  return questions.map((question: any) => {
    const sortedOptions = (optionsByQuestion.get(question.id) ?? []).sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
    const correctIndex = sortedOptions.findIndex((option) => option.is_correct);
    return {
      i: question.legacy_id,
      c: chapterById.get(question.chapter_id)?.name ?? "",
      d: difficultyMap[String(question.difficulty).toLowerCase()] ?? "M",
      q: question.prompt,
      o: sortedOptions.map((option) => option.text),
      a: correctIndex < 0 ? 0 : correctIndex,
      e: question.explanation,
      t: question.question_type === "pyq" ? "Y" : "P",
      ...(question.passage ? { p: question.passage } : {}),
    };
  });
}

export async function getQuestionBank(category: string, subject: string): Promise<Question[]> {
  if (supabaseUrl() && supabaseAnonKey()) {
    return getSupabaseQuestionBank(category, subject);
  }
  return [];
}

export async function getCategoryQuestionCount(category: string): Promise<number> {
  const { CATEGORIES } = await import("./catalog");
  const subjects = CATEGORIES[category as keyof typeof CATEGORIES]?.subjects ?? [];
  const counts = await Promise.all(subjects.map((subject) => getQuestionBank(category, subject).then((bank) => bank.length)));
  return counts.reduce((total, count) => total + count, 0);
}

export async function getFormatQuestions(formatId: string): Promise<Question[]> {
  const url = supabaseUrl();
  const key = supabaseAnonKey();
  if (!url || !key) throw new Error("Supabase environment variables are not configured.");
  const supabase = createClient(url, key);
  const { data: mappings, error: mappingError } = await supabase
    .from("test_format_questions")
    .select("question_id")
    .eq("test_format_id", formatId);
  if (mappingError) throw mappingError;
  const questionIds = (mappings ?? []).map((row: any) => row.question_id);
  if (!questionIds.length) return [];

  const [{ data: questions, error: questionError }, { data: chapters, error: chapterError }, { data: subjects, error: subjectError }, { data: options, error: optionError }] =
    await Promise.all([
      supabase.from("questions").select("*").in("id", questionIds),
      supabase.from("chapters").select("*"),
      supabase.from("subjects").select("*"),
      supabase.from("question_options").select("*").in("question_id", questionIds).order("position"),
    ]);
  if (questionError) throw questionError;
  if (chapterError) throw chapterError;
  if (subjectError) throw subjectError;
  if (optionError) throw optionError;

  const chapterById = new Map((chapters ?? []).map((row: any) => [row.id, row]));
  const subjectById = new Map((subjects ?? []).map((row: any) => [row.id, row]));
  const optionsByQuestion = new Map<string, any[]>();
  for (const option of options ?? []) {
    const list = optionsByQuestion.get(option.question_id) ?? [];
    list.push(option);
    optionsByQuestion.set(option.question_id, list);
  }
  const difficultyMap: Record<string, Difficulty> = { easy: "E", medium: "M", hard: "H" };
  return (questions ?? []).map((question: any) => {
    const sorted = (optionsByQuestion.get(question.id) ?? []).sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
    const correctIndex = sorted.findIndex((option) => option.is_correct);
    return {
      i: question.legacy_id,
      c: chapterById.get(question.chapter_id)?.name ?? "",
      d: difficultyMap[String(question.difficulty).toLowerCase()] ?? "M",
      q: question.prompt,
      o: sorted.map((option) => option.text),
      a: correctIndex < 0 ? 0 : correctIndex,
      e: question.explanation,
      t: question.question_type === "pyq" ? "Y" : "P",
      subj: subjectById.get(chapterById.get(question.chapter_id)?.subject_id)?.slug,
      ...(question.passage ? { p: question.passage } : {}),
    };
  });
}
