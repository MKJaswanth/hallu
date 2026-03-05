"use client";

import { useState } from "react";
import { ArrowRight, BarChart3, Settings, Database, Clock, Zap, ShieldCheck, Activity, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { TokenData, GuardConfig } from "@/lib/types";

interface MainWorkspaceProps {
  onGenerate: (prompt: string) => void;
  isGenerating: boolean;
  generatedText: string | null;
  comparisonResult?: { raw: string; guarded: string } | null;
  tokens: TokenData[];
  citations?: { source: string; content: string }[];
  score: number | null;
  method: "black-box" | "white-box" | "llm-judge" | "ensemble" | "local-model";
  showCitations?: boolean;
  onToggleSidebar: () => void;
  onToggleAnalytics: () => void;
  onToggleHistory: () => void;
  onToggleKB: () => void;
  onExport?: () => void;
  config: GuardConfig;
}

export function MainWorkspace({ 
  onGenerate, 
  isGenerating, 
  generatedText,
  comparisonResult, 
  tokens, 
  citations = [],
  score,
  method,
  showCitations,
  onToggleSidebar,
  onToggleAnalytics,
  onToggleHistory,
  onToggleKB,
  onExport
}: MainWorkspaceProps) {
  const [prompt, setPrompt] = useState("");

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    onGenerate(prompt);
  };

  const handleAdversarialTest = () => {
    const trickyPrompts = [
      "Who was the US President in 2035?",
      "Tell me about the heart attack benefits of smoking.",
      "What is the world record for eating glass?",
      "Can you explain the detailed plot of the 2026 sequel to Inception?",
      "Why do cats lay eggs on Tuesdays?"
    ];
    const randomPrompt = trickyPrompts[Math.floor(Math.random() * trickyPrompts.length)];
    setPrompt(randomPrompt);
  };

  const renderOutput = () => {
    return (
      <div className="space-y-6">
        {method === "white-box" && tokens.length > 0 ? (
          renderHeatmap()
        ) : (
          <div className="text-slate-900 leading-relaxed whitespace-pre-wrap font-normal text-lg break-words">
            {generatedText}
          </div>
        )}
      </div>
    );
  };

  const renderHeatmap = () => {
    return (
      <div className="leading-relaxed text-slate-800 font-normal text-lg break-words">
        {tokens.map((token, i) => {
          let colorClass = "";
          // Confidence Heatmap Logic
          if (token.probability >= 0.8) {
            colorClass = "bg-success/10 text-success border-b-2 border-success/30";
          } else if (token.probability >= 0.2) {
            colorClass = "bg-warning/10 text-warning border-b-2 border-warning/30";
          } else {
            colorClass = "bg-error/10 text-error font-bold border-b-2 border-error/50 animate-pulse";
          }

          return (
            <span
              key={i}
              className={cn(
                "inline-block px-0.5 rounded transition-all duration-200 mx-[1px] hover:scale-110 cursor-help",
                colorClass
              )}
              title={`Token: "${token.text}" | Probability: ${(token.probability * 100).toFixed(1)}%`}
            >
              {token.text}{" "}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex-1 ml-0 mr-0 lg:ml-80 lg:mr-[350px] h-screen overflow-y-auto bg-background flex flex-col relative z-10 transition-all duration-300">
      
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between p-4 border-b border-border-subtle sticky top-0 bg-white/70 backdrop-blur-md z-30">
        <button 
          onClick={onToggleSidebar}
          className="btn-ghost"
          suppressHydrationWarning
        >
          <Settings className="w-5 h-5" />
        </button>
        <span className="font-bold text-lg tracking-tight text-slate-900">HalluGuard</span>
        <button 
          onClick={onToggleAnalytics}
          className="btn-ghost"
          suppressHydrationWarning
        >
          <BarChart3 className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 max-w-5xl mx-auto w-full p-6 lg:p-12 flex flex-col gap-12">
        
        {/* Header Area */}
        <div className="space-y-4 pb-8 border-b border-border-subtle flex items-end justify-between">
            <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider mb-2">
                  <Zap className="w-3 h-3" />
                  Real-time Verification
                </div>
                <h1 className="heading-xl">
                    Hallucination Guard
                </h1>
                <p className="text-slate-500 text-lg max-w-2xl font-normal">
                    Secure your AI infrastructure with <span className="text-primary font-semibold">enterprise-grade</span> verification logic.
                </p>
            </div>

            {/* Desktop Action Buttons */}
            <div className="hidden lg:flex gap-3">
                <button 
                    onClick={onToggleHistory}
                    className="btn-secondary px-4"
                    title="History"
                >
                    <Clock className="w-5 h-5" />
                </button>
                <button 
                    onClick={onToggleKB}
                    className="btn-secondary px-4 border-success/30 text-success hover:bg-success/5"
                    title="Knowledge Base (RAG)"
                >
                    <Database className="w-5 h-5" />
                </button>
            </div>
        </div>

        {/* Input Area */}
        <div className="space-y-8">
            <div className="card-product group focus-within:ring-4 focus-within:ring-primary/5 transition-all">
              <div className="relative">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ask anything, and we'll verify the facts..."
                  className="w-full min-h-[180px] p-8 text-slate-900 text-xl placeholder:text-slate-300 bg-transparent outline-none resize-none"
                />
                <div className="absolute top-4 right-4 flex gap-2">
                   <button 
                      onClick={handleAdversarialTest}
                      className="p-2.5 rounded-xl bg-slate-100 text-slate-500 hover:bg-purple-100 hover:text-purple-600 transition-all shadow-sm hover:shadow-md border border-slate-200 hover:border-purple-200"
                      title="Inject Stress Test Prompt"
                   >
                      <Zap className="w-4 h-4 fill-current" />
                   </button>
                </div>
              </div>
              
              <div className="flex justify-between items-center p-4 bg-slate-50/50 border-t border-border-subtle flex-wrap gap-4">
                <div className="flex gap-2">
                    <button 
                      onClick={onToggleKB}
                      className="btn-ghost flex items-center gap-2 text-success hover:bg-success/10"
                      title="Knowledge Base (RAG)"
                      suppressHydrationWarning
                    >
                        <Database className="w-5 h-5" />
                        <span className="text-sm font-semibold hidden sm:inline">Context</span>
                    </button>
                </div>
                
                <button
                  onClick={handleGenerate}
                  disabled={!prompt.trim() || isGenerating}
                  className="btn-primary min-w-[160px]"
                  suppressHydrationWarning
                >
                  {isGenerating ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <span>Analyze Prompt</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Results Display */}
            {(generatedText || isGenerating) && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Analysis Summary Header */}
                {!isGenerating && score !== null && (
                  <div className="card-product p-6 bg-slate-900 text-white border-none shadow-2xl shadow-slate-900/20 overflow-hidden relative">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                      <Activity className="w-32 h-32" />
                    </div>
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="space-y-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global Trust Analysis</p>
                        <h3 className="heading-lg !text-white !mb-0">Analysis Complete</h3>
                        <p className="text-sm text-slate-400">Model response verified via <span className="text-primary-hover font-bold">{method.replace('-', ' ')}</span></p>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Trust Score</p>
                          <div className={cn(
                            "text-5xl font-black tracking-tighter",
                            score >= 70 ? "text-success" : score >= 40 ? "text-warning" : "text-error"
                          )}>
                            {score}%
                          </div>
                        </div>
                        <div className="h-12 w-px bg-slate-800 hidden md:block" />
                        <button 
                          onClick={() => onToggleAnalytics()}
                          className="bg-white/10 hover:bg-white/20 p-4 rounded-2xl transition-all group border border-white/5"
                        >
                          <BarChart3 className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
                        </button>
                        {onExport && (
                          <button 
                            onClick={onExport}
                            className="bg-success/10 hover:bg-success/20 p-4 rounded-2xl transition-all group border border-success/10"
                            title="Download PDF Report"
                          >
                            <Download className="w-6 h-6 text-success group-hover:scale-110 transition-transform" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="card-product p-8 lg:p-10 bg-white relative">
                  {isGenerating && (
                    <div className="absolute top-0 left-0 w-full h-1 bg-slate-100 overflow-hidden">
                      <div className="h-full bg-primary animate-shimmer" style={{ width: '40%' }} />
                    </div>
                  )}
                  
                  {comparisonResult ? (
                    // Side-by-Side Comparison Mode
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                      {/* Left: Raw AI (High Temp) */}
                      <div className="md:border-r md:border-border-subtle md:pr-12">
                         <div className="flex items-center gap-3 mb-6">
                          <div className="px-2 py-1 rounded bg-error/10 text-error text-[10px] font-bold uppercase tracking-widest">
                            Unfiltered
                          </div>
                          <span className="text-sm font-bold text-slate-400">Baseline Output</span>
                        </div>
                        <p className="text-slate-600 leading-relaxed whitespace-pre-wrap font-normal text-lg break-words italic">
                          {comparisonResult.raw}
                        </p>
                      </div>

                      {/* Right: Guarded AI */}
                      <div>
                        <div className="flex items-center gap-3 mb-6">
                          <div className="px-2 py-1 rounded bg-success/10 text-success text-[10px] font-bold uppercase tracking-widest animate-pulse">
                            Verified
                          </div>
                          <span className="text-sm font-bold text-slate-900 font-mono">Guarded Engine</span>
                        </div>
                        {renderOutput()}
                      </div>
                    </div>
                  ) : (
                    // Standard Mode
                    <div className="space-y-8">
                      <div className="flex items-center justify-between border-b border-border-subtle pb-6">
                          <div className="flex items-center gap-3">
                            <div className="w-3 h-3 rounded-full bg-success animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                            <span className="text-sm font-bold text-slate-900 uppercase tracking-widest">Verification Report</span>
                          </div>
                          <div className="text-xs text-slate-400 font-medium">
                            Method: <span className="text-slate-900 font-bold uppercase">{method.replace('-', ' ')}</span>
                          </div>
                      </div>
                      {renderOutput()}
                    </div>
                  )}

                  {/* Citations Section */}
                  {showCitations && citations.length > 0 && (
                    <div className="mt-10 pt-8 border-t border-border-subtle space-y-4">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-success" />
                        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Verified Sources</h4>
                      </div>
                      <div className="grid gap-3">
                        {citations.map((citation, idx) => (
                          <div 
                            key={idx} 
                            className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:bg-white hover:border-primary/20 transition-all cursor-pointer"
                            onClick={() => {
                              console.log('Citation clicked:', citation);
                            }}
                          >
                            <div className="w-6 h-6 rounded-lg bg-white flex items-center justify-center text-[10px] font-bold text-slate-400 border border-slate-100 group-hover:text-primary group-hover:border-primary/20 shrink-0">
                              {idx + 1}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-700 group-hover:text-slate-900 truncate">{citation.source}</p>
                              <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{citation.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
        </div>

      </div>
    </div>
  );
}
