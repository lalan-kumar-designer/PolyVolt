import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const sem = searchParams.get("sem");

  // सिर्फ 1 से 6 तक के सेमेस्टर ही अलाउड (Security)
  if (!sem || !/^[1-6]$/.test(sem)) {
    return NextResponse.json({ error: "Invalid semester" }, { status: 400 });
  }

  try {
    const filePath = path.join(process.cwd(), "src/data/quizzes", `sem${sem}.json`);
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ comingSoon: true, semester: Number(sem), subjects: [] });
    }

    const raw = fs.readFileSync(filePath, "utf-8");
    const data = JSON.parse(raw);

    // हर सवाल से 'answer' हटाकर सेफ डेटा बनाना
    const safeSubjects = (data.subjects || []).map((sub) => ({
      subjectId: sub.subjectId,
      subjectName: sub.subjectName,
      color: sub.color || "#00d2ff",
      questionCount: sub.questions?.length || 0,
      questions: (sub.questions || []).map((q) => ({
        id: q.id,
        question: q.question,
        options: q.options,
      })),
    }));

    return NextResponse.json({
      comingSoon: false,
      semester: data.semester,
      title: data.title,
      subjects: safeSubjects,
    });
  } catch {
    return NextResponse.json({ error: "Failed to load quiz" }, { status: 500 });
  }
}
