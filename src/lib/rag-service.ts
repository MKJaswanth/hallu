"use server";

import fs from "fs/promises";
import path from "path";
import { GuardConfig } from "./types";

// --- Types ---
export type DocumentChunk = {
  id: string;
  content: string;
  embedding: number[];
  source: string;
};

// --- Constants ---
const DB_PATH = path.join(process.cwd(), "data", "vector-store.json");
const OLLAMA_EMBED_MODEL = "nomic-embed-text";

// --- Helper: Ensure DB exists ---
async function getStore(): Promise<DocumentChunk[]> {
  try {
    const data = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function saveStore(chunks: DocumentChunk[]) {
  const dir = path.dirname(DB_PATH);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(chunks, null, 2));
}

// --- Helper: Cosine Similarity ---
function cosineSimilarity(vecA: number[], vecB: number[]): number {
  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  return dotProduct / (magA * magB);
}

// --- Embedding Generators ---

async function getEmbeddingOllama(text: string): Promise<number[]> {
  try {
    const response = await fetch("http://localhost:11434/api/embeddings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: OLLAMA_EMBED_MODEL,
        prompt: text,
      }),
    });

    if (!response.ok) throw new Error("Ollama Embed Failed");
    const data = await response.json();
    return data.embedding;
  } catch (e) {
    console.error("Embedding Error (Ollama):", e);
    // Fallback: Random embedding for demo if model missing
    return Array(768).fill(0).map(() => Math.random());
  }
}

async function getEmbeddingOpenAI(text: string, apiKey: string): Promise<number[]> {
  const response = await fetch("https://api.openai.com/v1/embeddings", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "text-embedding-3-small",
      input: text,
    }),
  });

  if (!response.ok) throw new Error("OpenAI Embed Failed");
  const data = await response.json();
  return data.data[0].embedding;
}

// --- Public API ---

export async function ingestDocument(text: string, source: string, config: GuardConfig) {
  console.log(`[RAG] Ingesting source: ${source}, length: ${text.length}`);
  
  // 1. Split Text into manageable chunks
  // Strategy: Split by paragraphs, then sentences, then fixed character counts if still too long.
  const MAX_CHUNK_SIZE = 1200; // Character count
  const MIN_CHUNK_SIZE = 100;

  const initialChunks = text.split(/\n\s*\n/);
  const refinedChunks: string[] = [];

  for (const chunk of initialChunks) {
    if (chunk.length > MAX_CHUNK_SIZE) {
      // Split by sentences if paragraph is too long
      const sentences = chunk.split(/(?<=[.!?])\s+/);
      let currentSubChunk = "";
      
      for (const sentence of sentences) {
        if (currentSubChunk.length + sentence.length > MAX_CHUNK_SIZE) {
          if (currentSubChunk.length >= MIN_CHUNK_SIZE) {
            refinedChunks.push(currentSubChunk.trim());
          }
          currentSubChunk = sentence;
        } else {
          currentSubChunk += (currentSubChunk ? " " : "") + sentence;
        }
      }
      if (currentSubChunk.length >= MIN_CHUNK_SIZE) {
        refinedChunks.push(currentSubChunk.trim());
      }
    } else if (chunk.length >= MIN_CHUNK_SIZE) {
      refinedChunks.push(chunk.trim());
    }
  }

  // Handle case where text is extremely small but relevant
  if (refinedChunks.length === 0 && text.trim().length > 0) {
    refinedChunks.push(text.trim());
  }

  const chunks: DocumentChunk[] = [];

  for (const para of refinedChunks) {
    const content = para.trim();
    if (content.length < 20) continue; // Skip short noise

    let embedding: number[] = [];
    try {
      if (config.provider === "openai" && config.apiKey) {
        embedding = await getEmbeddingOpenAI(content, config.apiKey);
      } else {
        // Default to Ollama for local RAG
        embedding = await getEmbeddingOllama(content);
      }
    } catch (e) {
      console.error(`[RAG] Embedding failed for chunk: ${content.substring(0, 30)}...`, e);
      continue;
    }

    chunks.push({
      id: crypto.randomUUID(),
      content: content,
      embedding,
      source,
    });
  }

  if (chunks.length === 0) {
    console.warn("[RAG] No valid chunks created from document.");
    return { success: false, chunksAdded: 0, error: "No valid text chunks found (text might be too short or empty)" };
  }

  // 2. Save to Store
  const currentStore = await getStore();
  const newStore = [...currentStore, ...chunks];
  await saveStore(newStore);
  
  console.log(`[RAG] Successfully saved ${chunks.length} chunks. Total store size: ${newStore.length}`);

  return { success: true, chunksAdded: chunks.length };
}

export async function retrieveContext(query: string, config: GuardConfig, topK: number = 3): Promise<string[]> {
  // 1. Embed Query
  let queryEmbedding: number[] = [];
  if (config.provider === "openai" && config.apiKey) {
    queryEmbedding = await getEmbeddingOpenAI(query, config.apiKey);
  } else {
    queryEmbedding = await getEmbeddingOllama(query);
  }

  // 2. Compare with Store
  const store = await getStore();
  if (store.length === 0) return [];

  const scored = store.map(chunk => ({
    ...chunk,
    score: cosineSimilarity(queryEmbedding, chunk.embedding)
  }));

  // 3. Sort & Slice
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK).map(s => s.content);
}

export async function getDocuments(): Promise<{ id: string; source: string; count: number }[]> {
  const store = await getStore();
  const docs = new Map<string, number>();
  
  store.forEach(chunk => {
    const current = docs.get(chunk.source) || 0;
    docs.set(chunk.source, current + 1);
  });

  return Array.from(docs.entries()).map(([source, count]) => ({
    id: source,
    source,
    count
  }));
}

export async function clearKnowledgeBase() {
  await saveStore([]);
  return { success: true };
}
