export interface TokenData {
  text: string;
  probability: number;
}

export interface AnalysisResult {
  text: string;
  tokens: TokenData[]; // For White-box visualization
  score: number; // 0-100 (Trust Score)
  metrics: {
    consistency: number; // 0-1
    minProbability: number; // 0-1
    judgeScore?: number; // 0-1
  };
  explanation?: string; // Reasoning behind the score
  breakdown?: { label: string; score: number; color?: string }[]; // For detailed graph
  citations?: string[]; // RAG source snippets
  method: "black-box" | "white-box" | "llm-judge" | "ensemble" | "local-model";
  academicMetrics?: {
    precision: number;
    recall: number;
    f1: number;
    latency: number; // ms
    tokensPerSec: number;
  };
}

export interface GuardConfig {
  apiKey: string;
  provider: "google" | "openrouter" | "ollama" | "openai";
  model: string;
  customModel?: string;
  temperature: number;
  sampleCount: number;
  systemPrompt?: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  prompt: string;
  result: AnalysisResult;
  provider: string;
  model: string;
  method: "black-box" | "white-box" | "llm-judge" | "ensemble" | "local-model";
}
