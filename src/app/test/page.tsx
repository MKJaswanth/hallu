"use client";

import { useState } from "react";
import { detectHallucination } from "@/lib/guard-service";

export default function TestPage() {
  const [results, setResults] = useState<{ name: string; status: "pending" | "pass" | "fail"; message?: string }[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const runTests = async () => {
    setIsRunning(true);
    const newResults: typeof results = [];

    const addResult = (name: string, status: "pending" | "pass" | "fail", message?: string) => {
      newResults.push({ name, status, message });
      setResults([...newResults]);
    };

    try {
      // Test 1: Basic Black Box
      addResult("Black Box Analysis", "pending");
      const res1 = await detectHallucination("Hello", "black-box", { 
        apiKey: "", provider: "openai", model: "gpt-3.5-turbo", temperature: 0, sampleCount: 1 
      });
      if (res1 && res1.method === "black-box") {
        addResult("Black Box Analysis", "pass", "Returned valid black-box result");
      } else {
        addResult("Black Box Analysis", "fail", "Invalid result structure");
      }

      // Test 2: White Box (Tokens)
      // Note: Without API key, this runs mock mode which generates random tokens
      addResult("White Box Analysis (Tokens)", "pending");
      const res2 = await detectHallucination("Test", "white-box", { 
        apiKey: "", provider: "openai", model: "gpt-3.5-turbo", temperature: 0, sampleCount: 1 
      });
      if (res2.tokens && res2.tokens.length > 0) {
        addResult("White Box Analysis (Tokens)", "pass", `Generated ${res2.tokens.length} tokens`);
      } else {
        addResult("White Box Analysis (Tokens)", "fail", "No tokens returned");
      }

      // Test 3: Confidence Heatmap Logic
      // Check if tokens have probabilities
      addResult("Heatmap Data Integrity", "pending");
      const hasProbs = res2.tokens.every(t => typeof t.probability === "number");
      if (hasProbs) {
        addResult("Heatmap Data Integrity", "pass", "All tokens have probability scores");
      } else {
        addResult("Heatmap Data Integrity", "fail", "Some tokens missing probability");
      }

      // Test 4: Local Model (Mock/Real)
      addResult("Local Model Integration", "pending");
      const res4 = await detectHallucination("Test", "local-model", { 
        apiKey: "", provider: "openai", model: "gpt-3.5-turbo", temperature: 0, sampleCount: 1 
      });
      if (res4.method === "local-model") {
        addResult("Local Model Integration", "pass", "Local model pipeline executed");
      } else {
        addResult("Local Model Integration", "fail", "Failed to execute local model");
      }

      // Test 5: RAG Citations (Mock Context)
      // Since we can't easily inject context without ingesting, we'll skip deep verification
      // but we can check if the citations array exists in the output
      addResult("RAG Citations Structure", "pending");
      if (Array.isArray(res1.citations)) {
         addResult("RAG Citations Structure", "pass", "Citations array present in response");
      } else {
         addResult("RAG Citations Structure", "fail", "Citations array missing");
      }

    } catch (e) {
      addResult("Test Suite Error", "fail", String(e));
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 p-8">
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-neutral-200 p-8">
        <h1 className="text-2xl font-bold mb-6">System Verification Suite</h1>
        
        <div className="mb-8">
          <p className="text-neutral-600 mb-4">
            Run this suite to verify all core features: Black-Box, White-Box (Heatmap), Local Model, and RAG Structure.
          </p>
          <button
            onClick={runTests}
            disabled={isRunning}
            className="bg-black text-white px-6 py-3 rounded-lg font-medium hover:bg-neutral-800 disabled:opacity-50"
          >
            {isRunning ? "Running Tests..." : "Run All Tests"}
          </button>
        </div>

        <div className="space-y-3">
          {results.map((res, i) => (
            <div key={i} className={`p-4 rounded-lg border flex justify-between items-center ${
              res.status === "pass" ? "bg-green-50 border-green-200 text-green-800" :
              res.status === "fail" ? "bg-red-50 border-red-200 text-red-800" :
              "bg-neutral-100 border-neutral-200 text-neutral-600"
            }`}>
              <span className="font-medium">{res.name}</span>
              <div className="flex items-center gap-4">
                <span className="text-sm">{res.message}</span>
                <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                  res.status === "pass" ? "bg-green-200 text-green-900" :
                  res.status === "fail" ? "bg-red-200 text-red-900" :
                  "bg-neutral-200 text-neutral-600"
                }`}>
                  {res.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
