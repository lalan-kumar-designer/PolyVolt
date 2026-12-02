import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

function readExamFile() {
  const filePath = path.join(process.cwd(), "src/data/exams/exam.json");
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

// 1. सिर्फ एग्जाम का बेसिक स्टेटस चेक करने के लिए
export async function GET() {
  try {
    const data = readExamFile();
    return NextResponse.json({
      examId: data.examId,
      title: data.title,
      subtitle: data.subtitle,
      status: data.status,
      durationMinutes: data.durationMinutes,
      totalQuestions: data.questions?.length || 0,
    });
  } catch {
    return NextResponse.json({ status: "closed" });
  }
}

// 2. Passcode वेरीफाई करके सवाल भेजना (आंसर कभी नहीं जाएंगे)
export async function POST(request) {
  try {
    const { passcode, studentName } = await request.json();
    const data = readExamFile();

    if (data.status !== "live") {
      return NextResponse.json({ error: "Exam is currently closed." }, { status: 403 });
    }

    if (!studentName || studentName.trim().length < 2) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }

    if (String(passcode).trim() !== String(data.passcode).trim()) {
      return NextResponse.json({ error: "Invalid Exam Passcode!" }, { status: 401 });
    }

    const safeQuestions = data.questions.map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options,
    }));

    return NextResponse.json({
      examId: data.examId,
      title: data.title,
      durationMinutes: data.durationMinutes,
      questions: safeQuestions,
    });
  } catch {
    return NextResponse.json({ error: "Failed to start exam" }, { status: 500 });
  }
}
