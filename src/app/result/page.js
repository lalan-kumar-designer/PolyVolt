"use client";

import { useEffect, useState } from "react";
import { Trophy, Award } from "lucide-react";
import CertificateCard from "../../components/CertificateCard";

export default function ResultPage() {
  const [official, setOfficial] = useState(null);
  const [myResults, setMyResults] = useState([]);
  const [selectedCert, setSelectedCert] = useState(null);

  useEffect(() => {
    fetch("/api/results")
      .then((res) => res.json())
      .then((data) => setOfficial(data))
      .catch(() => {});

    const saved = JSON.parse(localStorage.getItem("polyvolt_my_results") || "[]");
    setMyResults(saved);
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <h1 style={{ fontSize: "20px", fontWeight: 800, display: "flex", alignItems: "center", gap: "8px" }}>
        <Trophy size={22} color="#ffb703" />
        Exam Results
      </h1>

      {/* 1. स्टूडेंट का खुद का इंस्टेंट रिजल्ट */}
      {myResults.length > 0 && (
        <section style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <h2 style={{ fontSize: "14px", fontWeight: 700, color: "var(--electric-blue)" }}>
            My Recent Exams
          </h2>
          {myResults.map((item, idx) => (
            <div key={idx} className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h3 style={{ fontSize: "14px", fontWeight: 700 }}>{item.exam}</h3>
                <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "2px" }}>
                  {item.name} • {item.score}/{item.total} ({item.percentage}%)
                </p>
              </div>
              {item.passed && (
                <button
                  className="btn-primary"
                  style={{ fontSize: "11px", padding: "7px 12px" }}
                  onClick={() => setSelectedCert(item)}
                >
                  Certificate
                </button>
              )}
            </div>
          ))}
        </section>
      )}

      {selectedCert && <CertificateCard result={selectedCert} />}

      {/* 2. ऑफिशियल टॉपर्स लिस्ट (result.json से) */}
      <section style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ fontSize: "14px", fontWeight: 700, color: "var(--volt-gold)", display: "flex", alignItems: "center", gap: "6px" }}>
            <Award size={16} /> Official Merit List
          </h2>
          {official?.date && <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>{official.date}</span>}
        </div>

        {official?.students?.length > 0 ? (
          official.students.map((st) => {
            const medalColor =
              st.rank === 1 ? "#ffb703" : st.rank === 2 ? "#cbd5e1" : st.rank === 3 ? "#cd7f32" : "#00d2ff";
            return (
              <div
                key={st.rank}
                className="card"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderLeft: `4px solid ${medalColor}`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      background: `${medalColor}22`,
                      color: medalColor,
                      fontWeight: 900,
                      fontSize: "14px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    #{st.rank}
                  </div>
                  <div>
                    <h3 style={{ fontSize: "14px", fontWeight: 700 }}>{st.name}</h3>
                    <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>{official.examTitle}</p>
                  </div>
                </div>
                <div style={{ fontWeight: 800, fontSize: "15px", color: medalColor }}>
                  {st.score}/{st.total}
                </div>
              </div>
            );
          })
        ) : (
          <div className="card" style={{ textAlign: "center", color: "var(--text-muted)", fontSize: "13px" }}>
            No published results yet.
          </div>
        )}
      </section>
    </div>
  );
}
