
import { NextRequest, NextResponse } from "next/server";
import { ingestDocument, getDocuments, clearKnowledgeBase } from "@/lib/rag-service";
import { parseDocument } from "@/lib/document-loader";
import { GuardConfig } from "@/lib/types";

export const runtime = "nodejs";

export async function GET() {
  const docs = await getDocuments();
  return NextResponse.json(docs);
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";

    let text = "";
    let source = "";
    let config: GuardConfig | undefined;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File;
      const configStr = formData.get("config") as string;
      console.log("[KB] Multipart ingest request");
      
      if (!file) {
        return NextResponse.json({ error: "No file provided" }, { status: 400 });
      }

      source = file.name;
      try {
        text = await parseDocument(file);
        console.log(`[KB] Parsed file: ${source}, text length: ${text.length}`);
      } catch (e) {
        console.error("[KB] Failed to parse document:", e);
        const msg = e instanceof Error ? e.message : String(e);
        return NextResponse.json({ error: `Parse error: ${msg}` }, { status: 500 });
      }
      
      if (configStr) {
        try {
          config = JSON.parse(configStr);
        } catch (e) {
          console.warn("Failed to parse config from FormData", e);
        }
      }

    } else {
      const body = await req.json();
      text = body.text;
      source = body.source;
      config = body.config;
      console.log("[KB] JSON ingest request:", { source, len: text?.length ?? 0 });
    }

    if (!text || !source) {
      return NextResponse.json({ error: "Missing text or source" }, { status: 400 });
    }

    const result = await ingestDocument(text, source, config || {} as GuardConfig);
    return NextResponse.json(result);
  } catch (error) {
    console.error("[KB] Ingest handler error:", error);
    const msg = error instanceof Error ? error.message : String(error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE() {
  const result = await clearKnowledgeBase();
  return NextResponse.json(result);
}
