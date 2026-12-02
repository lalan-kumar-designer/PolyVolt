"use client";

import { useEffect, useState, useRef } from "react";
import { ShieldAlert, Lock, Clock, AlertTriangle } from "lucide-react";
import CertificateCard from "../../components/CertificateCard";

export default function ExamPage() {
  const [examInfo, setExamInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  const [studentName, setStudentName] = useState("");
  const [passcode, setPasscode] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [started, setStarted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [warnings, setWarnings] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const answersRef = useRef(answers);
  answersRef.current = answers;

  useEffect(() => {
    fetch("/api/exam")
      .then((res) => res.json())
      .then((data) => {
        setExamInfo(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const submitExam = async (cheated = false) => {
    if (submitting || result) return;
    setSubmitting(true);

    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }

    try {
      const res = await fetch("/api/exam/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName,
          answers: answersRef.current,
          cheated,
        }),
      });
      const data = await res.json();
      setResult(data);
      setStarted(false);

      // स्टूडेंट का रिजल्ट उसके फोन के Result पेज में तुरंत सेव करें
      const saved = JSON.parse(localStorage.getItem("polyvolt_my_results") || "[]");
      saved.unshift(data);
      localStorage.setItem("polyvolt_my_results", JSON.stringify(saved.slice(0, 10)));
    } finally {
      setSubmitting(false);
    }
  };

  // टाइमर लॉजिक
  useEffect(() => {
    if (!started || result) return;
    if (timeLeft <= 0) {
      submitExam(false);
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [started, timeLeft, result]);

  // Anti-Cheat: टैब बदलना, राइट-क्लिक, कॉपी-पेस्ट ब्लॉक
  useEffect(() => {
    if (!started || result) return;

    const handleVisibility = () => {
      if (document.hidden) {
        setWarnings((prev) => {
          const next = prev + 1;
          if (next >= 2) {
            submitExam(true); // दूसरी बार टैब बदलने पर सीधा ऑटो-सबमिट
          }
          return next;
        });
      }
    };

    const blockAction = (e) => e.preventDefault();

    document.addEventListener("visibilitychange", handleVisibility);
    document.addEventListener("contextmenu", blockAction);
    document.addEventListener("copy", blockAction);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      document.removeEventListener("contextmenu", blockAction);
      document.removeEventListener("copy", blockAction);
    };
  }, [started, result]);

  const handleStartExam = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const res = await fetch("/api/exam", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentName, passcode }),
    });
    const data = await res.json();

    if (!res.ok) {
      setErrorMsg(data.error || "Unable to join exam");
      return;
    }

    // Fullscreen मोड ऑन करें
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }

    setQuestions(data.questions);
    setTimeLeft((data.durationMinutes || 15) * 60);
    setStarted(true);
  };

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  if (loading) {
    return <div style={{ textAlign: "center", paddingTop: "80px", color: "var(--text-muted)" }}>Checking Live Exam...</div>;
  }

  // 1. रिजल्ट + सर्टिफिकेट स्क्रीन
  if (result) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <div
          className="card"
          style={{
            textAlign: "center",
            borderColor: result.passed ? "rgba(46, 213, 115, 0.4)" : "rgba(255, 71, 87, 0.4)",
            padding: "24px 16px",
          }}
        >
          {result.cheated && (
            <div style={{ color: "var(--danger)", fontSize: "12px", fontWeight: 800, marginBottom: "8px" }}>
              ⚠️ AUTO-SUBMITTED DUE TO TAB SWITCHING
            </div>
          )}
          <h2 style={{ fontSize: "20px", fontWeight: 800 }}>{result.name}</h2>
          <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>{result.exam}</p>

          <div
            style={{
              fontSize: "42px",
              fontWeight: 900,
              color: result.passed ? "var(--success)" : "var(--danger)",
              margin: "12px 0 4px",
            }}
          >
            {result.percentage}%
          </div>
          <p style={{ fontSize: "14px" }}>
            Score: <strong>{result.score}</strong> / {result.total} •{" "}
            <strong style={{ color: result.passed ? "var(--success)" : "var(--danger)" }}>
              {result.passed ? "PASSED" : "FAILED"}
            </strong>
          </p>
        </div>

        {result.passed && <CertificateCard result={result} />}
      </div>
    );
  }

  // 2. लाइव एग्जाम स्क्रीन (जब एग्जाम चल रहा हो)
  if (started && questions.length > 0) {
    const q = questions[currentIdx];
    const selected = answers[q.id];

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "14px", userSelect: "none" }}>
        {/* Top Security Bar */}
        <div
          className="card"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "12px 14px",
            borderColor: "rgba(255, 71, 87, 0.35)",
          }}
        >
          <span style={{ fontSize: "12px", fontWeight: 700 }}>
            Q {currentIdx + 1} / {questions.length}
          </span>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "14px",
              fontWeight: 800,
              color: timeLeft < 60 ? "var(--danger)" : "var(--volt-gold)",
            }}
          >
            <Clock size={15} /> {formatTime(timeLeft)}
          </span>
        </div>

        {warnings > 0 && (
          <div
            style={{
              background: "rgba(255, 71, 87, 0.15)",
              border: "1px solid var(--danger)",
              color: "#ff6b81",
              padding: "10px 12px",
              borderRadius: "12px",
              fontSize: "12px",
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <AlertTriangle size={16} />
            Warning {warnings}/2: Do not switch tabs or exam will auto-submit!
          </div>
        )}

        <div className="card" style={{ padding: "20px 16px" }}>
          <h2 style={{ fontSize: "16px", fontWeight: 700, lineHeight: 1.5 }}>{q.question}</h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {q.options.map((opt, idx) => {
            const isPicked = selected === idx;
            return (
              <button
                key={idx}
                onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                style={{
                  textAlign: "left",
                  padding: "14px 16px",
                  borderRadius: "14px",
                  background: isPicked ? "rgba(0, 210, 255, 0.18)" : "var(--bg-card)",
                  border: isPicked ? "1px solid var(--electric-blue)" : "1px solid var(--border-subtle)",
                  color: "#fff",
                  fontSize: "14px",
                  fontWeight: isPicked ? 700 : 500,
                  cursor: "pointer",
                }}
              >
                {String.fromCharCode(65 + idx)}. {opt}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: "10px", marginTop: "8px" }}>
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
            }}
          >
            Previous
          </button>

          {currentIdx < questions.length - 1 ? (
            <button className="btn-primary" style={{ flex: 1, padding: "12px" }} onClick={() => setCurrentIdx((i) => i + 1)}>
              Next
            </button>
          ) : (
            <button className="btn-gold" style={{ flex: 1, padding: "12px" }} disabled={submitting} onClick={() => submitExam(false)}>
              {submitting ? "Submitting..." : "Submit Exam"}
            </button>
          )}
        </div>
      </div>
    );
  }

  // 3. एग्जाम एंट्री स्क्रीन (Name + Passcode)
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <h1 style={{ fontSize: "20px", fontWeight: 800, display: "flex", alignItems: "center", gap: "8px" }}>
        <ShieldAlert size={22} color="#ff4757" />
        Live Exam Portal
      </h1>

      {examInfo?.status !== "live" ? (
        <div className="card" style={{ textAlign: "center", padding: "36px 16px" }}>
          <Lock size={34} color="#94a3b8" style={{ margin: "0 auto 12px" }} />
          <h3 style={{ fontSize: "16px", fontWeight: 700 }}>No Live Exam Right Now</h3>
          <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
            You will get a notification when the next exam goes live.
          </p>
        </div>
      ) : (
        <form onSubmit={handleStartExam} className="card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <span className="live-badge">
              <span className="live-dot" /> LIVE NOW
            </span>
            <h2 style={{ fontSize: "18px", fontWeight: 800, marginTop: "10px" }}>{examInfo.title}</h2>
            <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "2px" }}>
              {examInfo.durationMinutes} Minutes • {examInfo.totalQuestions} Questions • Anti-Cheat Enabled
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted)" }}>
              Full Name (For Certificate)
            </label>
            <input
              type="text"
              required
              placeholder="Enter your full name"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              style={{
                padding: "12px 14px",
                borderRadius: "12px",
                background: "#0b121f",
                border: "1px solid var(--border-subtle)",
                color: "#fff",
                fontSize: "14px",
                outline: "none",
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <label style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted)" }}>
              Exam Passcode
            </label>
            <input
              type="password"
              required
              placeholder="Enter passcode given by examiner"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              style={{
                padding: "12px 14px",
                borderRadius: "12px",
                background: "#0b121f",
                border: "1px solid var(--border-subtle)",
                color: "#fff",
                fontSize: "14px",
                outline: "none",
              }}
            />
          </div>

          {errorMsg && <p style={{ color: "var(--danger)", fontSize: "12px", fontWeight: 700 }}>{errorMsg}</p>}

          <button type="submit" className="btn-gold" style={{ width: "100%", padding: "13px", marginTop: "4px" }}>
            Start Secure Exam
          </button>
        </form>
      )}
    </div>
  );
}
