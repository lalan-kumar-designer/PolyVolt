import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { signCertificate } from "../../../../lib/security";

export async function POST(request) {
  try {
    const { studentName, answers, cheated } = await request.json();
    const filePath = path.join(process.cwd(), "src/data/exams/exam.json");
    const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));

    let score = 0;
    data.questions.forEach((q) => {
      if (answers?.[q.id] === q.answer) {
        score++;
      }
    });

    const total = data.questions.length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;
    const passed = !cheated && percentage >= (data.passingPercent || 40);

    const dateStr = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const certPayload = {
      name: studentName.trim(),
      exam: data.title,
      score,
      total,
      percentage,
      passed,
      date: dateStr,
    };

    const token = signCertificate(certPayload);

    return NextResponse.json({
      ...certPayload,
      cheated: Boolean(cheated),
      token,
    });
  } catch {
    return NextResponse.json({ error: "Failed to submit exam" }, { status: 500 });
  }
}
