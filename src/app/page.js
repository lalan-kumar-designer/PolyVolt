import fs from "fs";
import path from "path";
import Link from "next/link";
import { Zap, ShieldAlert, Trophy, ChevronRight, Cpu } from "lucide-react";

// सर्वर पर exam.json सुरक्षित तरीके से पढ़ना (सिर्फ टाइटल और स्टेटस, सवाल नहीं)
function getLiveExamStatus() {
  try {
    const filePath = path.join(process.cwd(), "src/data/exams/exam.json");
    const raw = fs.readFileSync(filePath, "utf-8");
    const data = JSON.parse(raw);
    return {
      isLive: data.status === "live",
      title: data.title,
      durationMinutes: data.durationMinutes,
      totalQuestions: data.questions?.length || 0,
    };
  } catch {
    return { isLive: false };
  }
}

const SEMESTERS = [
  { num: 1, title: "Semester 1", tag: "Basics & Engg", color: "#00d2ff" },
  { num: 2, title: "Semester 2", tag: "Fundamentals", color: "#38bdf8" },
  { num: 3, title: "Semester 3", tag: "ECN & DC Machine", color: "#ffb703" },
  { num: 4, title: "Semester 4", tag: "AC & Power", color: "#fb923c" },
  { num: 5, title: "Semester 5", tag: "Switchgear & PLC", color: "#a855f7" },
  { num: 6, title: "Semester 6", tag: "Utilization & Project", color: "#2ed573" },
];

export default function HomePage() {
  const exam = getLiveExamStatus();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      {/* App Header */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: "4px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <img
            src="/icons/icon-192.png"
            alt="PolyVolt"
            style={{ width: 40, height: 40, borderRadius: 10 }}
          />
          <div>
            <h1 style={{ fontSize: "20px", fontWeight: 800, letterSpacing: "0.3px" }}>
              Poly<span style={{ color: "var(--electric-blue)" }}>Volt</span>
            </h1>
            <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>
              Diploma Electrical Engineering
            </p>
          </div>
        </div>

        <Link
          href="/result"
          style={{
            background: "rgba(255, 183, 3, 0.12)",
            color: "var(--volt-gold)",
            padding: "8px 12px",
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            textDecoration: "none",
            fontSize: "12px",
            fontWeight: 700,
            border: "1px solid rgba(255, 183, 3, 0.25)",
          }}
        >
          <Trophy size={15} />
          Results
        </Link>
      </header>

      {/* Live Exam Banner (सिर्फ तब दिखेगा जब exam.json में status: "live" हो) */}
      {exam.isLive && (
        <Link
          href="/exam"
          className="card"
          style={{
            textDecoration: "none",
            color: "inherit",
            background: "linear-gradient(135deg, #1b1024 0%, #121d33 100%)",
            border: "1px solid rgba(255, 71, 87, 0.45)",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="live-badge">
              <span className="live-dot" />
              EXAM IS LIVE
            </span>
            <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: 600 }}>
              {exam.durationMinutes} Mins • {exam.totalQuestions} Qs
            </span>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h2 style={{ fontSize: "16px", fontWeight: 800 }}>{exam.title}</h2>
              <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "2px" }}>
                Tap to join & earn QR-verified certificate
              </p>
            </div>
            <div
              style={{
                background: "var(--danger)",
                color: "#fff",
                padding: "8px 14px",
                borderRadius: "10px",
                fontSize: "12px",
                fontWeight: 800,
              }}
            >
              Join
            </div>
          </div>
        </Link>
      )}

      {/* Semesters Section */}
      <section>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "12px",
          }}
        >
          <h2 style={{ fontSize: "15px", fontWeight: 700, display: "flex", alignItems: "center", gap: "6px" }}>
            <Zap size={16} color="#00d2ff" />
            Select Semester Quiz
          </h2>
          <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Sem 1 – Sem 6</span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "12px",
          }}
        >
          {SEMESTERS.map((sem) => (
            <Link
              key={sem.num}
              href={`/quiz/${sem.num}`}
              className="card"
              style={{
                textDecoration: "none",
                color: "inherit",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  background: `${sem.color}18`,
                  border: `1px solid ${sem.color}40`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: sem.color,
                  fontWeight: 900,
                  fontSize: "16px",
                }}
              >
                0{sem.num}
              </div>

              <div>
                <h3 style={{ fontSize: "15px", fontWeight: 700 }}>{sem.title}</h3>
                <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
                  {sem.tag}
                </p>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  fontSize: "11px",
                  fontWeight: 700,
                  color: sem.color,
                  marginTop: "2px",
                }}
              >
                Practice <ChevronRight size={13} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Quick Info Card */}
      <div
        className="card"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          background: "rgba(0, 210, 255, 0.05)",
          borderColor: "rgba(0, 210, 255, 0.18)",
        }}
      >
        <Cpu size={24} color="#00d2ff" />
        <div>
          <h4 style={{ fontSize: "13px", fontWeight: 700 }}>100% App-Like Experience</h4>
          <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
            Server-side answer verification with instant QR certificates.
          </p>
        </div>
      </div>
    </div>
  );
}
