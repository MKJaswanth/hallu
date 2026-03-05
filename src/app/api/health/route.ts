import { NextResponse } from "next/server";

export async function GET() {
  const result: Record<string, unknown> = {};
  try {
    const resp = await fetch("http://localhost:11434/api/version");
    result.ollama = resp.ok ? "ok" : `error ${resp.status}`;
  } catch {
    result.ollama = "unreachable";
  }
  result.google = "configured";
  result.openrouter = "configured";
  result.openai = "configured";
  return NextResponse.json(result);
}
