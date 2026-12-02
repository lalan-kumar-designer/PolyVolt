import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { sem, subjectId, answers } = await request.json();

    if (!sem || !/^[1-6]$/.test(String(sem)) || !subjectId) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const filePath = path.join(process.cwd(), "src/data/quizzes", `sem${sem}.json`);
    const raw = fs.readFileSync(filePath, "utf-8");
    const data = JSON.parse(raw);

    const subject = data.subjects.find((s) => s.subjectId === subjectId);
    if (!subject) {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }

    let score = 0;
    const review = subject.questions.map((q) => {
      const userAns = answers?.[q.id];
      const isCorrect = userAns === q.answer;
      if (isCorrect) score++;
      return {
        id: q.id,
        question: q.question,
        options: q.options,
        userAns: userAns ?? null,
        correctAns: q.answer,
        isCorrect,
      };
    });

    const total = subject.questions.length;
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

    return NextResponse.json({
      subjectName: subject.subjectName,
      score,
      total,
      percentage,
      review,
    });
  } catch {
    return NextResponse.json({ error: "Failed to grade quiz" }, { status: 500 });
  }
}
