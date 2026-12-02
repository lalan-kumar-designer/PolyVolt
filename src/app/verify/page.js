"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldCheck, ShieldX } from "lucide-react";

function VerifyContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState("checking");
  const [certData, setCertData] = useState(null);

  useEffect(() => {
    if (!token) {
      setStatus("invalid");
      return;
    }

    fetch(`/api/verify?token=${encodeURIComponent(token)}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.valid) {
          setCertData(res.data);
          setStatus("valid");
        } else {
          setStatus("invalid");
        }
      })
      .catch(() => setStatus("invalid"));
  }, [token]);

  if (status === "checking") {
    return <div style={{ textAlign: "center", paddingTop: "80px", color: "var(--text-muted)" }}>Verifying Certificate...</div>;
  }

  if (status === "invalid") {
    return (
      <div className="card" style={{ textAlign: "center", padding: "32px 16px", borderColor: "var(--danger)", marginTop: "30px" }}>
        <ShieldX size={52} color="#ff4757" style={{ margin: "0 auto 12px" }} />
        <h1 style={{ fontSize: "20px", fontWeight: 800, color: "var(--danger)" }}>INVALID / FAKE CERTIFICATE</h1>
        <p style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "6px" }}>
          This certificate signature could not be verified or has been tampered with.
        </p>
      </div>
    );
  }

  return (
    <div className="card" style={{ textAlign: "center", padding: "28px 18px", borderColor: "var(--success)", marginTop: "24px" }}>
      <ShieldCheck size={54} color="#2ed573" style={{ margin: "0 auto 10px" }} />
      <span style={{ fontSize: "11px", fontWeight: 800, color: "var(--success)", letterSpacing: "1px" }}>
        POLYVOLT OFFICIAL VERIFICATION
      </span>
      <h1 style={{ fontSize: "22px", fontWeight: 900, marginTop: "6px" }}>VERIFIED CERTIFICATE</h1>

      <div
        style={{
          marginTop: "20px",
          textAlign: "left",
          background: "#0b121f",
          padding: "16px",
          borderRadius: "14px",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          fontSize: "14px",
        }}
      >
        <div><span style={{ color: "var(--text-muted)" }}>Student Name:</span> <strong>{certData.name}</strong></div>
        <div><span style={{ color: "var(--text-muted)" }}>Exam:</span> <strong>{certData.exam}</strong></div>
        <div><span style={{ color: "var(--text-muted)" }}>Score:</span> <strong style={{ color: "var(--electric-blue)" }}>{certData.score} / {certData.total} ({certData.percentage}%)</strong></div>
        <div><span style={{ color: "var(--text-muted)" }}>Result:</span> <strong style={{ color: "var(--success)" }}>{certData.passed ? "PASSED" : "FAILED"}</strong></div>
        <div><span style={{ color: "var(--text-muted)" }}>Date:</span> <strong>{certData.date}</strong></div>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div style={{ textAlign: "center", paddingTop: "80px" }}>Loading...</div>}>
      <VerifyContent />
    </Suspense>
  );
}
