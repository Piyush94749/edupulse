import "server-only";
import { createClient } from "@supabase/supabase-js";

export type DashboardCategory = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  tag: string | null;
  sort_order: number;
};

export type DashboardSubject = {
  id: string;
  category_id: string;
  slug: string;
  name: string;
  sort_order: number;
};

const allowedSlugs = new Set([
  "cee",
  "ioe",
  "class11-physical",
  "class11-bio",
  "class12-physical",
  "class12-bio",
]);

export function createDashboardClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Supabase environment variables are not configured.");
  return createClient(url, key);
}

export async function getDashboardCategories(): Promise<DashboardCategory[]> {
  const supabase = createDashboardClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? [])
    .filter((row) => allowedSlugs.has(String(row.slug ?? "").toLowerCase()))
    .map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      description: row.description ?? null,
      tag: row.tag ?? null,
      sort_order: row.sort_order ?? 0,
    }));
}

export async function getDashboardCategory(slug: string) {
  if (!allowedSlugs.has(slug.toLowerCase())) return null;
  const categories = await getDashboardCategories();
  return categories.find((category) => category.slug.toLowerCase() === slug.toLowerCase()) ?? null;
}

export async function getDashboardSubjects(categoryId: string): Promise<DashboardSubject[]> {
  const supabase = createDashboardClient();
  const categories = await getDashboardCategories();
  const category = categories.find((item) => item.id === categoryId);
  const { data, error } = await supabase
    .from("subjects")
    .select("*")
    .eq("category_id", categoryId)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? [])
    .filter((row) => {
      const slug = String(row.slug ?? row.name ?? "").toLowerCase();
      return !(String(category?.slug ?? "").toLowerCase() === "cee" && slug.includes("english"));
    })
    .map((row) => ({
      id: row.id,
      category_id: row.category_id,
      slug: row.slug,
      name: row.name,
      sort_order: row.sort_order ?? 0,
    }));
}

export type DashboardTestFormat = {
  id: string;
  category_id: string;
  name: string;
  duration_minutes: number;
  question_count: number;
  sort_order: number;
};

export async function getDashboardTestFormats(categoryId: string): Promise<DashboardTestFormat[]> {
  const supabase = createDashboardClient();
  const { data, error } = await supabase
    .from("test_formats")
    .select("*")
    .eq("category_id", categoryId)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    category_id: row.category_id,
    name: row.name,
    duration_minutes: row.duration_minutes,
    question_count: row.question_count,
    sort_order: row.sort_order ?? 0,
  }));
}
