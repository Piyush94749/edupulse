"use client";

import { useEffect, useMemo, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Row = Record<string, any>;

const emptyOptions = ["", "", "", ""];
const ADMIN_CATEGORY_SLUGS = new Set([
  "cee",
  "ioe",
  "class11-physical",
  "class11-bio",
  "class12-physical",
  "class12-bio",
]);

export default function AdminQuestionsClient() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [categories, setCategories] = useState<Row[]>([]);
  const [subjects, setSubjects] = useState<Row[]>([]);
  const [chapters, setChapters] = useState<Row[]>([]);
  const [questions, setQuestions] = useState<Row[]>([]);
  const [formats, setFormats] = useState<Row[]>([]);
  const [selectedFormats, setSelectedFormats] = useState<string[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [prompt, setPrompt] = useState("");
  const [passage, setPassage] = useState("");
  const [explanation, setExplanation] = useState("");
  const [questionType, setQuestionType] = useState("practice");
  const [options, setOptions] = useState(emptyOptions);
  const [correct, setCorrect] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    if (!supabase) return;
    const [categoryData, subjectData, chapterData, questionData] = await Promise.all([
      supabase.from("categories").select("*").order("sort_order"),
      supabase.from("subjects").select("*").order("sort_order"),
      supabase.from("chapters").select("*").order("sort_order"),
      supabase.from("questions").select("*").order("created_at", { ascending: false }).limit(300),
    ]);
    const formatData = await supabase.from("test_formats").select("*").order("sort_order");
    const allCategories = categoryData.data ?? [];
    const allSubjects = subjectData.data ?? [];
    const allChapters = chapterData.data ?? [];
    const allowedCategories = allCategories.filter((category) => {
      const slug = String(category.slug ?? "").toLowerCase();
      const name = String(category.name ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
      return (
        ADMIN_CATEGORY_SLUGS.has(slug) ||
        name === "class11physical" ||
        name === "class11bio" ||
        name === "class12physical" ||
        name === "class12bio" ||
        name === "cee" ||
        name === "ioe"
      );
    });
    const allowedCategoryIds = new Set(allowedCategories.map((category) => category.id));
    const allowedSubjects = allSubjects.filter((subject) => {
      if (!allowedCategoryIds.has(subject.category_id)) return false;
      const category = allowedCategories.find((row) => row.id === subject.category_id);
      const subjectSlug = String(subject.slug ?? subject.name ?? "").toLowerCase();
      const categorySlug = String(category?.slug ?? "").toLowerCase();
      const categoryName = String(category?.name ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
      return !(
        (categorySlug === "cee" || categoryName === "cee") &&
        (subjectSlug === "english" || subjectSlug.includes("english"))
      );
    });
    const allowedSubjectIds = new Set(allowedSubjects.map((subject) => subject.id));
    const allowedChapters = allChapters.filter((chapter) => allowedSubjectIds.has(chapter.subject_id));
    const allowedChapterIds = new Set(allowedChapters.map((chapter) => chapter.id));

    setCategories(allowedCategories);
    setSubjects(allowedSubjects);
    setChapters(allowedChapters);
    setQuestions((questionData.data ?? []).filter((question) => allowedChapterIds.has(question.chapter_id)));
    setFormats(formatData.data ?? []);
  }

  useEffect(() => { load(); }, []);

  const selectedCategory = categories.find((row) => row.id === categoryId);
  const filteredSubjects = subjects.filter((subject) =>
    subject.category_id === categoryId &&
    !((String(selectedCategory?.slug ?? "").toLowerCase() === "cee" ||
      String(selectedCategory?.name ?? "").toLowerCase().replace(/[^a-z0-9]/g, "") === "cee") &&
      (subject.slug === "english" || subject.name?.toLowerCase() === "english")),
  );
  const filteredFormats = formats.filter((format) => format.category_id === categoryId);

  async function ensureGeneralChapter(selectedSubjectId: string) {
    if (!supabase || !selectedSubjectId) return "";
    const existing = chapters.find((chapter) =>
      chapter.subject_id === selectedSubjectId &&
      (String(chapter.slug).toLowerCase() === "general" || String(chapter.name).toLowerCase() === "general")
    );
    if (existing) {
      setChapterId(existing.id);
      return existing.id;
    }

    const { data, error } = await supabase
      .from("chapters")
      .insert({ subject_id: selectedSubjectId, slug: "general", name: "General" })
      .select("*")
      .single();
    if (error) throw error;
    setChapters((value) => [...value, data]);
    setChapterId(data.id);
    return data.id;
  }

  async function selectSubject(selectedSubjectId: string) {
    setSubjectId(selectedSubjectId);
    setChapterId("");
    if (!selectedSubjectId) return;
    try {
      await ensureGeneralChapter(selectedSubjectId);
    } catch (error: any) {
      setMessage(error.message || "Unable to prepare the default chapter.");
    }
  }

  async function insertQuestion(payloads: Row[]) {
    if (!supabase) throw new Error("Supabase is not configured.");
    let lastError: any;
    for (const payload of payloads) {
      const result = await supabase.from("questions").insert(payload).select("*").single();
      if (!result.error) return result.data;
      lastError = result.error;
    }
    throw lastError;
  }

  async function submitQuestion(event: React.FormEvent) {
    event.preventDefault();
    if (!supabase) return setMessage("Supabase is not configured.");
    if (!subjectId || options.some((option) => !option.trim())) return setMessage("Select a course and subject, and fill all four options.");
    setLoading(true);
    setMessage("");
    try {
      const activeChapterId = chapterId || await ensureGeneralChapter(subjectId);
      if (!activeChapterId) throw new Error("Unable to prepare the default chapter.");
      if (editingId) {
        const { error } = await supabase.from("questions").update({
          prompt,
          passage: passage || null,
          explanation,
          question_type: questionType,
          chapter_id: activeChapterId,
        }).eq("id", editingId);
        if (error) throw error;
        await supabase.from("question_options").delete().eq("question_id", editingId);
        const { error: optionsError } = await supabase.from("question_options").insert(
          options.map((text, position) => ({
            question_id: editingId,
            label: ["A", "B", "C", "D"][position],
            text,
            position,
            is_correct: position === correct,
          })),
        );
        if (optionsError) throw optionsError;
        await supabase.from("test_format_questions").delete().eq("question_id", editingId);
        if (selectedFormats.length) {
          const { error: mappingError } = await supabase.from("test_format_questions").insert(
            selectedFormats.map((test_format_id) => ({ test_format_id, question_id: editingId })),
          );
          if (mappingError) throw mappingError;
        }
        setMessage("Question updated.");
      } else {
        const legacyId = `admin-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const base = {
          legacy_id: legacyId,
          chapter_id: activeChapterId,
          prompt,
          passage: passage || null,
          explanation,
          question_type: questionType,
        };
        const question = await insertQuestion([
          { ...base, status: "published", is_active: true },
          { ...base, status: "published" },
          { ...base, is_active: true },
          base,
        ]);
        const { error: optionsError } = await supabase.from("question_options").insert(
          options.map((text, position) => ({
            question_id: question.id,
            label: ["A", "B", "C", "D"][position],
            text,
            position,
            is_correct: position === correct,
          })),
        );
        if (optionsError) throw optionsError;
        if (selectedFormats.length) {
          const { error: mappingError } = await supabase.from("test_format_questions").insert(
            selectedFormats.map((test_format_id) => ({ test_format_id, question_id: question.id })),
          );
          if (mappingError) throw mappingError;
        }
        setMessage("Question added.");
      }
      setEditingId(null);
      setPrompt("");
      setPassage("");
      setExplanation("");
      setOptions(emptyOptions);
      setCorrect(0);
      setSelectedFormats([]);
      await load();
    } catch (error: any) {
      setMessage(error.message || "Unable to save question.");
    } finally {
      setLoading(false);
    }
  }

  async function editQuestion(question: Row) {
    setEditingId(question.id);
    setChapterId(question.chapter_id || "");
    setPrompt(question.prompt || "");
    setPassage(question.passage || "");
    setExplanation(question.explanation || "");
    setQuestionType(question.question_type || "practice");
    setSelectedFormats([]);
    if (supabase) {
      const { data: mappings } = await supabase
        .from("test_format_questions")
        .select("test_format_id")
        .eq("question_id", question.id);
      setSelectedFormats((mappings ?? []).map((row) => row.test_format_id));
    }
    if (!supabase) return;
    const chapter = chapters.find((row) => row.id === question.chapter_id);
    const subject = subjects.find((row) => row.id === chapter?.subject_id);
    setSubjectId(subject?.id || "");
    setCategoryId(subject?.category_id || "");
    const { data } = await supabase.from("question_options").select("*").eq("question_id", question.id).order("position");
    if (data?.length) {
      const next = ["", "", "", ""];
      data.slice(0, 4).forEach((option) => { next[option.position] = option.text; });
      setOptions(next);
      setCorrect(data.find((option) => option.is_correct)?.position ?? 0);
    }
  }

  async function setArchived(question: Row, archived: boolean) {
    if (!supabase) return;
    const payload: Row = archived ? { status: "archived" } : { status: "published", is_active: true };
    let result = await supabase.from("questions").update(payload).eq("id", question.id);
    if (result.error) result = await supabase.from("questions").update({ is_active: !archived }).eq("id", question.id);
    if (result.error) setMessage(result.error.message);
    else {
      setMessage(archived ? "Question archived." : "Question restored.");
      await load();
    }
  }

  async function deleteQuestion(question: Row) {
    if (!supabase || !confirm("Permanently delete this question and its options?")) return;
    await supabase.from("test_format_questions").delete().eq("question_id", question.id);
    await supabase.from("question_options").delete().eq("question_id", question.id);
    const { error } = await supabase.from("questions").delete().eq("id", question.id);
    if (error) setMessage(error.message);
    else {
      setMessage("Question deleted.");
      await load();
    }
  }

  const chapterName = (id: string) => chapters.find((row) => row.id === id)?.name || id;

  return (
    <div className="container section">
      <h1>Question management</h1>
      <div className="glass pad admin-question-form">
        <h2>{editingId ? "Edit question" : "Add question"}</h2>
        <form onSubmit={submitQuestion}>
          <div className="admin-form-grid">
            <label>Category<select value={categoryId} onChange={(event) => { setCategoryId(event.target.value); setSubjectId(""); setChapterId(""); }}>
              <option value="">Select category</option>{categories.map((row) => <option value={row.id} key={row.id}>{row.name}</option>)}
            </select></label>
            <label>Subject<select value={subjectId} onChange={(event) => selectSubject(event.target.value)}>
              <option value="">Select subject</option>{filteredSubjects.map((row) => <option value={row.id} key={row.id}>{row.name}</option>)}
            </select></label>
            <label>Type<select value={questionType} onChange={(event) => setQuestionType(event.target.value)}>
              <option value="practice">Practice</option><option value="pyq">PYQ-style</option>
            </select></label>
          </div>
          <label>Question<textarea rows={3} value={prompt} onChange={(event) => setPrompt(event.target.value)} required /></label>
          <label>Passage (optional)<textarea rows={3} value={passage} onChange={(event) => setPassage(event.target.value)} /></label>
          <label>Explanation<textarea rows={3} value={explanation} onChange={(event) => setExplanation(event.target.value)} required /></label>
          <fieldset>
            <legend>Tests</legend>
            {filteredFormats.map((format) => (
              <label key={format.id}>
                <input
                  type="checkbox"
                  checked={selectedFormats.includes(format.id)}
                  onChange={(event) => setSelectedFormats((value) =>
                    event.target.checked
                      ? [...value, format.id]
                      : value.filter((id) => id !== format.id),
                  )}
                />
                {format.name} — {format.duration_minutes} min / {format.question_count} questions
              </label>
            ))}
          </fieldset>
          <div className="admin-options">
            {options.map((option, index) => (
              <label key={index}>
                <span><input type="radio" name="correct" checked={correct === index} onChange={() => setCorrect(index)} /> Option {["A", "B", "C", "D"][index]}{correct === index ? " (correct)" : ""}</span>
                <input value={option} onChange={(event) => setOptions((value) => value.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} required />
              </label>
            ))}
          </div>
          {message && <p className="muted">{message}</p>}
          <button className="btn btn-primary" disabled={loading}>{loading ? "Saving..." : editingId ? "Update question" : "Add question"}</button>
          {editingId && <button type="button" className="btn btn-ghost" onClick={() => { setEditingId(null); setPrompt(""); setPassage(""); setExplanation(""); setOptions(emptyOptions); }}>Cancel edit</button>}
        </form>
      </div>

      <h2 className="h2">Questions</h2>
      <div className="admin-question-list">
        {questions.map((question) => (
          <div className="glass pad admin-question-row" key={question.id}>
            <div><b>{question.prompt}</b><p className="muted small">{chapterName(question.chapter_id)} · {question.status || (question.is_active === false ? "archived" : "published")}</p></div>
            <div className="course-test-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => editQuestion(question)}>Edit</button>
              {(question.status === "archived" || question.is_active === false)
                ? <button className="btn btn-ghost btn-sm" onClick={() => setArchived(question, false)}>Restore</button>
                : <button className="btn btn-ghost btn-sm" onClick={() => setArchived(question, true)}>Archive</button>}
              <button className="btn btn-ghost btn-sm" onClick={() => deleteQuestion(question)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
