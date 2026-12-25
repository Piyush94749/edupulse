"use client";

import { useEffect, useMemo, useState } from "react";
import type { SeedQuestion } from "@/lib/question-seed";

type ExamItem = {
  question: SeedQuestion;
  order: number[];
};

type Result = {
  correct: number;
  wrong: number;
  unanswered: number;
  percent: number;
  elapsed: number;
  autoSubmitted: boolean;
};

function hashSeed(value: string) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function formatTime(seconds: number) {
  const safe = Math.max(0, seconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (value: number) => value.toString().padStart(2, "0");
  return `${hours ? `${pad(hours)}:` : ""}${pad(minutes)}:${pad(secs)}`;
}

export default function ExamRunner({
  title,
  minutes,
  questions,
}: {
  title: string;
  minutes: number;
  questions: SeedQuestion[];
}) {
  const [items, setItems] = useState<ExamItem[]>([]);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [flagged, setFlagged] = useState<boolean[]>([]);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(minutes * 60);
  const [result, setResult] = useState<Result | null>(null);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    const prepared = questions.map((question) => {
      const random = seededRandom(hashSeed(question.i));
      const order = [0, 1, 2, 3];
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      return { question, order };
    });
    const start = Date.now();
    setItems(prepared);
    setSelected(Array(prepared.length).fill(-1));
    setFlagged(Array(prepared.length).fill(false));
    setStartedAt(start);
    setDeadline(start + minutes * 60 * 1000);
  }, [minutes, questions]);

  const finish = (autoSubmitted = false) => {
    if (result || !startedAt) return;
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    items.forEach((item, index) => {
      const answer = selected[index];
      if (answer < 0) unanswered++;
      else if (item.order[answer] === item.question.a) correct++;
      else wrong++;
    });
    const elapsed = Math.max(0, Math.round((Date.now() - startedAt) / 1000));
    setResult({
      correct,
      wrong,
      unanswered,
      percent: items.length ? Math.round((correct / items.length) * 1000) / 10 : 0,
      elapsed,
      autoSubmitted,
    });
  };

  useEffect(() => {
    if (!deadline || result) return;
    const timer = window.setInterval(() => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(next);
      if (next <= 0) {
        window.clearInterval(timer);
        finish(true);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  });

  const currentItem = items[current];

  const answeredCount = useMemo(() => selected.filter((answer) => answer >= 0).length, [selected]);

  if (result) {
    return (
      <div className="container section">
        <div className="glass pad result-card">
          <span className="eyebrow">{result.autoSubmitted ? "Time finished" : "Test submitted"}</span>
          <h1>{title} result</h1>
          <div className="stat-grid">
            <div className="stat glass"><b>{result.percent}%</b><span>Score</span></div>
            <div className="stat glass"><b>{result.correct}</b><span>Correct</span></div>
            <div className="stat glass"><b>{result.wrong}</b><span>Wrong</span></div>
            <div className="stat glass"><b>{result.unanswered}</b><span>Unanswered</span></div>
          </div>
          <p className="muted">Elapsed time: {formatTime(result.elapsed)}</p>
          <button className="btn btn-primary" onClick={() => setShowReview((value) => !value)}>
            {showReview ? "Hide answer review" : "Review answers"}
          </button>
        </div>
        {showReview && (
          <div className="review-list">
            {items.map((item, index) => {
              const correctIndex = item.order.indexOf(item.question.a);
              const chosen = selected[index];
              return (
                <div className="glass pad review-item" key={item.question.i}>
                  <h3>{index + 1}. {item.question.q}</h3>
                  <p>Your answer: {chosen >= 0 ? item.question.o[item.order[chosen]] : "Unanswered"}</p>
                  <p>Correct answer: {item.question.o[item.question.a]}</p>
                  <p className="muted">{item.question.e}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (!currentItem) {
    return <div className="container section"><p className="muted">Preparing test...</p></div>;
  }

  return (
    <div className="exam">
      <header className="exam-top">
        <div className="exam-brand">EDUPULSE</div>
        <div className="exam-title">{title}</div>
        <div className={`exam-timer ${remaining <= 300 ? "warn" : ""}`}>{formatTime(remaining)}</div>
        <button className="btn btn-primary btn-sm" onClick={() => finish(false)}>Submit</button>
      </header>
      <div className="exam-body">
        <section className="qcard glass">
          <div className="q-meta">
            <span className="q-no">Question {current + 1} <small>of {items.length}</small></span>
            <button
              className={`btn btn-ghost btn-sm ${flagged[current] ? "flagged" : ""}`}
              onClick={() => setFlagged((value) => value.map((flag, index) => index === current ? !flag : flag))}
            >
              {flagged[current] ? "Marked" : "Mark for review"}
            </button>
          </div>
          {currentItem.question.p && <div className="passage"><b>Passage</b><p>{currentItem.question.p}</p></div>}
          <h2 className="q-text">{currentItem.question.q}</h2>
          <div className="opts">
            {currentItem.order.map((originalIndex, displayIndex) => (
              <button
                className={`opt ${selected[current] === displayIndex ? "selected" : ""}`}
                key={originalIndex}
                onClick={() => setSelected((value) => value.map((answer, index) => index === current ? displayIndex : answer))}
              >
                <span className="opt-l">{String.fromCharCode(65 + displayIndex)}</span>
                <span className="opt-t">{currentItem.question.o[originalIndex]}</span>
              </button>
            ))}
          </div>
          <div className="q-actions">
            <button className="btn btn-ghost" disabled={current === 0} onClick={() => setCurrent((value) => value - 1)}>Previous</button>
            {current < items.length - 1
              ? <button className="btn btn-primary" onClick={() => setCurrent((value) => value + 1)}>Next</button>
              : <button className="btn btn-primary" onClick={() => finish(false)}>Finish</button>}
          </div>
        </section>
        <aside className="palette glass">
          <h3>Question palette</h3>
          <p className="muted small">{answeredCount} answered · {items.length - answeredCount} unanswered</p>
          <div className="pgrid">
            {items.map((_, index) => (
              <button
                key={index}
                className={`pq ${selected[index] >= 0 ? "answered" : ""} ${flagged[index] ? "flagged" : ""} ${index === current ? "current" : ""}`}
                onClick={() => setCurrent(index)}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
