"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, XCircle, RotateCcw, BookOpen } from "lucide-react";

export default function SemesterQuizPage({ params }) {
  const sem = params.sem;
  const [loading, setLoading] = useState(true);
  const [quizData, setQuizData] = useState(null);

  const [activeSubject, setActiveSubject] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetch(`/api/quiz?sem=${sem}`)
      .then((res) => res.json())
      .then((data) => {
        setQuizData(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [sem]);

  const startSubject = (sub) => {
    setActiveSubject(sub);
    setCurrentIdx(0);
    setAnswers({});
    setResult(null);
  };

  const selectOption = (qId, optIdx) => {
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sem,
          subjectId: activeSubject.subjectId,
          answers,
        }),
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", paddingTop: "80px", color: "var(--text-muted)" }}>
        Loading Semester {sem} Quizzes...
      </div>
    );
  }

  // 1. रिजल्ट स्क्रीन (सबमिट करने के बाद)
  if (result) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div
          className="card"
          style={{
            textAlign: "center",
            background: "linear-gradient(135deg, #132240, #0f1a30)",
            borderColor: "rgba(0, 210, 255, 0.35)",
            padding: "24px 16px",
          }}
        >
          <p style={{ fontSize: "12px", color: "var(--electric-blue)", fontWeight: 700 }}>
            QUIZ COMPLETED
          </p>
          <h2 style={{ fontSize: "18px", fontWeight: 800, marginTop: "4px" }}>
            {result.subjectName}
          </h2>

          <div
            style={{
              fontSize: "44px",
              fontWeight: 900,
              color: result.percentage >= 40 ? "var(--success)" : "var(--danger)",
              margin: "12px 0 4px",
            }}
          >
            {result.percentage}%
          </div>
          <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
            Score: <strong style={{ color: "#fff" }}>{result.score}</strong> / {result.total}
          </p>

          <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginTop: "18px" }}>
            <button
              className="btn-primary"
              onClick={() => startSubject(activeSubject)}
              style={{ display: "flex", alignItems: "center", gap: "6px" }}
            >
              <RotateCcw size={14} /> Retry
            </button>
            <button
              onClick={() => {
                setActiveSubject(null);
                setResult(null);
              }}
              style={{
                background: "rgba(255,255,255,0.08)",
                color: "#fff",
                border: "1px solid var(--border-subtle)",
                padding: "9px 16px",
                borderRadius: "10px",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              All Subjects
            </button>
          </div>
        </div>

        <h3 style={{ fontSize: "14px", fontWeight: 700, marginTop: "4px" }}>Answer Review</h3>
        {result.review.map((item, i) => (
          <div key={item.id} className="card" style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
              <p style={{ fontSize: "13px", fontWeight: 600 }}>
                Q{i + 1}. {item.question}
              </p>
              {item.isCorrect ? (
                <CheckCircle2 size={18} color="#2ed573" style={{ flexShrink: 0 }} />
              ) : (
                <XCircle size={18} color="#ff4757" style={{ flexShrink: 0 }} />
              )}
            </div>
            <p style={{ fontSize: "12px", color: "var(--success)" }}>
              Correct: {item.options[item.correctAns]}
            </p>
            {!item.isCorrect && item.userAns !== null && (
              <p style={{ fontSize: "12px", color: "var(--danger)" }}>
                Your Answer: {item.options[item.userAns]}
              </p>
            )}
          </div>
        ))}
      </div>
    );
  }

  // 2. एक्टिव क्विज़ स्क्रीन (सवाल-जवाब)
  if (activeSubject) {
    const q = activeSubject.questions[currentIdx];
    const total = activeSubject.questions.length;
    const selected = answers[q.id];
    const progress = ((currentIdx + 1) / total) * 100;

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <button
            onClick={() => setActiveSubject(null)}
            style={{
              background: "transparent",
              border: "none",
              color: "var(--text-muted)",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <ArrowLeft size={16} /> Exit
          </button>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--electric-blue)" }}>
            Question {currentIdx + 1} / {total}
          </span>
        </div>

        {/* Progress Bar */}
        <div style={{ width: "100%", height: "5px", background: "rgba(255,255,255,0.08)", borderRadius: "99px" }}>
          <div
            style={{
              width: `${progress}%`,
              height: "100%",
              background: "linear-gradient(90deg, var(--electric-blue), var(--volt-gold))",
              borderRadius: "99px",
              transition: "width 0.25s ease",
            }}
          />
        </div>

        {/* Question Card */}
        <div className="card" style={{ padding: "20px 16px" }}>
          <p style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "8px" }}>
            {activeSubject.subjectName}
          </p>
          <h2 style={{ fontSize: "16px", fontWeight: 700, lineHeight: 1.5 }}>{q.question}</h2>
        </div>

        {/* Options */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {q.options.map((opt, idx) => {
            const isPicked = selected === idx;
            return (
              <button
                key={idx}
                onClick={() => selectOption(q.id, idx)}
                style={{
                  textAlign: "left",
                  padding: "14px 16px",
                  borderRadius: "14px",
                  background: isPicked ? "rgba(0, 210, 255, 0.16)" : "var(--bg-card)",
                  border: isPicked ? "1px solid var(--electric-blue)" : "1px solid var(--border-subtle)",
                  color: isPicked ? "#fff" : "var(--text-main)",
                  fontSize: "14px",
                  fontWeight: isPicked ? 700 : 500,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  transition: "transform 0.12s ease, border-color 0.15s ease",
                }}
              >
                <span
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 8,
                    background: isPicked ? "var(--electric-blue)" : "rgba(255,255,255,0.06)",
                    color: isPicked ? "#04101f" : "var(--text-muted)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "12px",
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                {opt}
              </button>
            );
          })}
        </div>

        {/* Navigation Buttons */}
        <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", marginTop: "8px" }}>
          <button
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => i - 1)}
            style={{
              flex: 1,
              padding: "12px",
              borderRadius: "12px",
              background: "var(--bg-card)",
              border: "1px solid var(--border-subtle)",
              color: currentIdx === 0 ? "#475569" : "#fff",
              fontWeight: 700,
              cursor: currentIdx === 0 ? "not-allowed" : "pointer",
            }}
          >
            Previous
          </button>

          {currentIdx < total - 1 ? (
            <button
              className="btn-primary"
              style={{ flex: 1, padding: "12px" }}
              onClick={() => setCurrentIdx((i) => i + 1)}
            >
              Next
            </button>
          ) : (
            <button
              className="btn-gold"
              style={{ flex: 1, padding: "12px" }}
              disabled={submitting}
              onClick={handleSubmit}
            >
              {submitting ? "Checking..." : "Submit Quiz"}
            </button>
          )}
        </div>
      </div>
    );
  }

  // 3. सब्जेक्ट लिस्ट स्क्रीन
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <Link
        href="/quiz"
        style={{
          textDecoration: "none",
          color: "var(--text-muted)",
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          fontSize: "13px",
          fontWeight: 600,
        }}
      >
        <ArrowLeft size={16} /> Back to Semesters
      </Link>

      <div>
        <h1 style={{ fontSize: "20px", fontWeight: 800 }}>Semester {sem} Subjects</h1>
        <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "3px" }}>
          Select a subject to start practicing
        </p>
      </div>

      {quizData?.comingSoon || !quizData?.subjects?.length ? (
        <div className="card" style={{ textAlign: "center", padding: "32px 16px" }}>
          <BookOpen size={32} color="#94a3b8" style={{ margin: "0 auto 10px" }} />
          <h3 style={{ fontSize: "15px", fontWeight: 700 }}>Quizzes Coming Soon</h3>
          <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
            Semester {sem} questions will be uploaded shortly.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {quizData.subjects.map((sub) => (
            <div
              key={sub.subjectId}
              className="card"
              onClick={() => startSubject(sub)}
              style={{
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderLeft: `4px solid ${sub.color}`,
              }}
            >
              <div>
                <h3 style={{ fontSize: "15px", fontWeight: 700 }}>{sub.subjectName}</h3>
                <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "3px" }}>
                  {sub.questionCount} Questions • Instant Grading
                </p>
              </div>
              <span
                style={{
                  background: `${sub.color}20`,
                  color: sub.color,
                  padding: "6px 12px",
                  borderRadius: "10px",
                  fontSize: "12px",
                  fontWeight: 800,
                }}
              >
                Start
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
