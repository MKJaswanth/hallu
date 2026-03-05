import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const provider = searchParams.get("provider") ?? "google";

  try {
    if (provider === "ollama") {
      const resp = await fetch("http://localhost:11434/api/tags");
      if (!resp.ok) {
        return NextResponse.json({ models: [], error: `Ollama error ${resp.status}` }, { status: 200 });
      }
      const data = await resp.json();
      const raw: unknown = (data as unknown);
      let models: string[] = [];
      if (typeof raw === "object" && raw !== null) {
        const arr = (raw as { models?: Array<{ name: string }> }).models;
        if (Array.isArray(arr)) {
          models = arr.map((m) => m.name);
        }
      }
      return NextResponse.json({ models });
    }

    if (provider === "openrouter") {
      return NextResponse.json({ models: [
        "google/gemini-pro-1.5",
        "google/gemini-flash-1.5",
        "google/gemini-2.0-flash-exp:free",
        "openai/gpt-4o-mini",
        "deepseek/deepseek-chat"
      ] });
    }

    if (provider === "openai") {
      return NextResponse.json({ models: [
        "gpt-4o",
        "gpt-4o-mini",
        "gpt-4-turbo",
        "gpt-3.5-turbo"
      ] });
    }

    return NextResponse.json({ models: [
      "gemini-1.5-flash",
      "gemini-1.5-pro",
      "gemini-2.0-flash",
      "gemini-pro"
    ] });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ models: [], error: message }, { status: 200 });
  }
}
