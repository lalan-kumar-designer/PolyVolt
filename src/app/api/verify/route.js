import { NextResponse } from "next/server";
import { verifyCertificate } from "../../../lib/security";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  const result = verifyCertificate(token);
  if (!result.valid) {
    return NextResponse.json({ valid: false }, { status: 400 });
  }

  return NextResponse.json({ valid: true, data: result.data });
}
