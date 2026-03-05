"use client";

import { ShieldCheck } from "lucide-react";
import { useState } from "react";

interface InputSectionProps {
  onAnalyze: () => void;
}

const DEFAULT_SOURCE = `Tesla reported Q4 revenue of $25.17 billion, slightly missing analyst estimates of $25.6 billion. The company delivered 484,507 vehicles in the quarter, achieving its annual target of 1.8 million vehicles. Gross margin fell to 17.6% due to price cuts.`;

const DEFAULT_RESPONSE = `In Q4, Tesla announced revenue of $26 billion, beating expectations. They delivered over 500,000 cars this quarter, surpassing their yearly goal. However, gross margins remained stable at around 19%.`;

export function InputSection({ onAnalyze }: InputSectionProps) {
  const [source, setSource] = useState(DEFAULT_SOURCE);
  const [response, setResponse] = useState(DEFAULT_RESPONSE);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    // Simulate API delay
    setTimeout(() => {
      setIsAnalyzing(false);
      onAnalyze();
    }, 1500);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      <div className="grid grid-cols-2 gap-6 flex-1 mb-8">
        {/* Left Pane - Source Context */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-navy-900" />
            Ground Truth (Source Context)
          </label>
          <textarea
            className="flex-1 w-full p-4 rounded-xl border border-slate-200 bg-white shadow-sm focus:ring-2 focus:ring-navy-900 focus:border-transparent outline-none resize-none font-mono text-sm text-slate-600 leading-relaxed"
            placeholder="Paste your source text here..."
            value={source}
            onChange={(e) => setSource(e.target.value)}
          />
        </div>

        {/* Right Pane - AI Output */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Suspect Response (AI Output)
          </label>
          <textarea
            className="flex-1 w-full p-4 rounded-xl border border-slate-200 bg-white shadow-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none resize-none font-mono text-sm text-slate-600 leading-relaxed"
            placeholder="Paste the AI response to verify..."
            value={response}
            onChange={(e) => setResponse(e.target.value)}
          />
        </div>
      </div>

      <div className="flex justify-center">
        <button
          onClick={handleAnalyze}
          disabled={isAnalyzing}
          className="group relative px-8 py-4 bg-navy-900 text-white font-bold rounded-xl shadow-lg hover:bg-slate-800 transition-all hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed overflow-hidden"
        >
          <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          <div className="relative flex items-center gap-3">
            {isAnalyzing ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Analyzing Logic...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-5 h-5" />
                <span>Analyze Logic</span>
              </>
            )}
          </div>
        </button>
      </div>
    </div>
  );
}
