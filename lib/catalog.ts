export const CATEGORIES = {
  class11: { id: "class11", name: "Class 11 (+2)", short: "Class 11", tag: "Higher Secondary", subjects: ["physics", "chemistry", "math", "biology", "english"], desc: "Chapter-wise practice and school-exam preparation for Class 11 Science." },
  class12: { id: "class12", name: "Class 12 (+2)", short: "Class 12", tag: "Higher Secondary", subjects: ["physics", "chemistry", "math", "biology", "english"], desc: "Board-style questions and revision for Class 12 Science." },
  ioe: { id: "ioe", name: "IOE Entrance", short: "IOE", tag: "Engineering Entrance", subjects: ["physics", "chemistry", "math", "english"], desc: "Entrance-level practice for the Institute of Engineering." },
  cee: { id: "cee", name: "CEE Entrance", short: "CEE", tag: "Medical Entrance", subjects: ["physics", "chemistry", "biology"], desc: "Entrance-level practice for medical and health science programmes." },
} as const;

export type CategoryId = keyof typeof CATEGORIES;

export const SUBJECT_NAMES = {
  physics: "Physics",
  chemistry: "Chemistry",
  math: "Mathematics",
  biology: "Biology",
  english: "English",
} as const;

export const FEATURES = [
  { id: "mock", name: "Mock Tests", desc: "Timed, full-length tests with a real exam interface." },
  { id: "papers", name: "Sample Papers", desc: "Complete papers with sections and marking scheme." },
  { id: "pyq", name: "PYQ-style Practice", desc: "Original questions written in the pattern of past exams." },
  { id: "chapters", name: "Chapter-wise Practice", desc: "Pick a chapter and practise with instant explanations." },
  { id: "subject-tests", name: "Subject-wise Tests", desc: "Timed tests that cover one whole subject." },
  { id: "revision", name: "Quick Revision", desc: "Formulas, definitions, reactions and last-minute points." },
  { id: "important", name: "Important Questions", desc: "High-yield medium and hard questions to master." },
  { id: "daily", name: "Daily Practice", desc: "A fresh set of 10 questions every day." },
] as const;
