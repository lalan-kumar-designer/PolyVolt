import Link from "next/link";
import { Zap, ChevronRight } from "lucide-react";

const SEMESTERS = [
  { num: 1, title: "1st Semester", desc: "Applied Physics, Maths & Basic Engg", color: "#00d2ff" },
  { num: 2, title: "2nd Semester", desc: "FEEE, Engineering Mechanics & IT", color: "#38bdf8" },
  { num: 3, title: "3rd Semester", desc: "ECN, DC Machine, Measurement & Python", color: "#ffb703" },
  { num: 4, title: "4th Semester", desc: "AC Machine, Power Electronics & T&D", color: "#fb923c" },
  { num: 5, title: "5th Semester", desc: "Switchgear, Microprocessor & PLC", color: "#a855f7" },
  { num: 6, title: "6th Semester", desc: "Utilization, Traction & Solar Power", color: "#2ed573" },
];

export default function QuizHomePage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div>
        <h1 style={{ fontSize: "20px", fontWeight: 800, display: "flex", alignItems: "center", gap: "8px" }}>
          <Zap size={20} color="#00d2ff" />
          Semester Quizzes
        </h1>
        <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
          Choose your semester to start subject-wise MCQ practice
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {SEMESTERS.map((sem) => (
          <Link
            key={sem.num}
            href={`/quiz/${sem.num}`}
            className="card"
            style={{
              textDecoration: "none",
              color: "inherit",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 14,
                  background: `${sem.color}18`,
                  border: `1px solid ${sem.color}40`,
                  color: sem.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 900,
                  fontSize: "16px",
                  flexShrink: 0,
                }}
              >
                S{sem.num}
              </div>
              <div>
                <h3 style={{ fontSize: "15px", fontWeight: 700 }}>{sem.title}</h3>
                <p style={{ fontSize: "11px", color: "var(--text-muted)", marginTop: "2px" }}>
                  {sem.desc}
                </p>
              </div>
            </div>
            <ChevronRight size={18} color="#94a3b8" />
          </Link>
        ))}
      </div>
    </div>
  );
}
