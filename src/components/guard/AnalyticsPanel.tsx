"use client";

import { Activity, ShieldCheck, BarChart3, X, Download, GraduationCap, Zap, Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { AnalysisResult } from "@/lib/types";

interface AnalyticsPanelProps {
  score: number;
  isAnalyzing: boolean;
  method: "black-box" | "white-box" | "llm-judge" | "ensemble" | "local-model";
  isOpen?: boolean;
  onClose?: () => void;
  explanation?: string;
  breakdown?: { label: string; score: number; color?: string }[];
  onExport?: () => void;
  academicMetrics?: AnalysisResult['academicMetrics'];
}

export function AnalyticsPanel({ 
  score, 
  isAnalyzing, 
  isOpen = true, 
  onClose, 
  explanation, 
  breakdown, 
  onExport,
  academicMetrics 
}: AnalyticsPanelProps) {
  
  const getScoreColor = (val: number) => {
    if (val >= 80) return "#10b981"; // emerald-500
    if (val >= 50) return "#f59e0b"; // amber-500
    return "#ef4444"; // red-500
  };

  const chartData = [{ name: 'Trust', value: score, fill: getScoreColor(score) }];

  // Use provided breakdown or fallback to default
  const metricsData = breakdown && breakdown.length > 0 ? breakdown : [
    { label: 'Consistency', score: score > 0 ? Math.min(100, score + 5) : 0, color: "#8884d8" },
    { label: 'Factual', score: score > 0 ? score : 0, color: "#82ca9d" },
    { label: 'Logic', score: score > 0 ? Math.max(0, score - 5) : 0, color: "#ffc658" },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={cn(
          "fixed inset-0 bg-black/20 z-40 lg:hidden transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      <aside className={cn(
        "panel-container w-full sm:w-[400px]",
        isOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"
      )}>
        
        {/* Header */}
        <div className="flex-none p-8 border-b border-border-subtle flex justify-between items-center">
           <div className="flex items-center gap-4">
              <div className="p-3 bg-slate-100 rounded-2xl text-slate-900 shadow-sm">
                  <BarChart3 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="heading-lg !text-xl !mb-0">Live Analytics</h2>
                <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">Real-time Metrics</p>
              </div>
           </div>
           
           <div className="flex items-center gap-2">
             {/* Export Button */}
             {onExport && !isAnalyzing && score > 0 && (
               <button 
                 onClick={onExport}
                 className="btn-ghost text-success hover:bg-success/10"
                 title="Export Analysis Report"
               >
                 <Download className="w-5 h-5" />
               </button>
             )}
             
             {/* Mobile Close Button */}
             <button 
               onClick={onClose}
               className="lg:hidden btn-ghost"
             >
               <X className="w-5 h-5" />
             </button>
           </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-10 pb-24">
          
          {/* Main Trust Score */}
          <div className="relative flex flex-col items-center justify-center py-6 card-product bg-slate-50/50">
              <div className="h-[280px] w-full relative">
                  <ResponsiveContainer width="100%" height="100%">
                      <RadialBarChart 
                          innerRadius="75%" 
                          outerRadius="100%" 
                          barSize={24} 
                          data={chartData} 
                          startAngle={210} 
                          endAngle={-30}
                      >
                          <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
                          <RadialBar
                              background={{ fill: '#e2e8f0' }}
                              dataKey="value"
                              cornerRadius={12}
                          />
                      </RadialBarChart>
                  </ResponsiveContainer>
                  
                  {/* Center Text */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[45%] text-center">
                      <div className={cn(
                        "text-7xl font-black tracking-tighter",
                        isAnalyzing ? "text-slate-200" : score >= 70 ? "text-success" : score >= 40 ? "text-warning" : "text-error"
                      )}>
                          {isAnalyzing ? "--" : score}
                      </div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">
                          Trust Score %
                      </div>
                  </div>
              </div>
          </div>

          {/* Explanation / Reasoning */}
          {explanation && (
            <div className="space-y-4">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <Activity className="w-3.5 h-3.5" />
                Analysis Reasoning
              </h3>
              <div className="card-product p-6 bg-slate-900 text-white border-none shadow-xl shadow-slate-900/10">
                <p className="text-sm text-slate-300 leading-relaxed font-medium">
                  {explanation}
                </p>
              </div>
            </div>
          )}

          {/* Detailed Breakdown Chart */}
          <div className="space-y-6">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              Factor Breakdown
            </h3>
            
            <div className="grid gap-4">
              {metricsData.map((m, i) => (
                <div key={i} className="card-product p-5 group hover:border-primary/20 transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-900 uppercase tracking-tight">{m.label}</span>
                    <span className={cn(
                      "text-sm font-black",
                      m.score >= 70 ? "text-success" : m.score >= 40 ? "text-warning" : "text-error"
                    )}>{m.score}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full transition-all duration-1000 ease-out"
                      style={{ 
                        width: `${m.score}%`, 
                        backgroundColor: m.color || '#3b82f6',
                        boxShadow: `0 0 10px ${m.color || '#3b82f6'}40`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Academic Evaluation Metrics (IEEE Level) */}
          {academicMetrics && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <GraduationCap className="w-3.5 h-3.5" />
                Academic Evaluation (IEEE Std)
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="card-product p-4 bg-primary/5 border-primary/10">
                  <div className="text-[10px] font-bold text-primary uppercase tracking-tight mb-1">Precision</div>
                  <div className="text-2xl font-black text-slate-900">{(academicMetrics.precision * 100).toFixed(1)}%</div>
                </div>
                <div className="card-product p-4 bg-primary/5 border-primary/10">
                  <div className="text-[10px] font-bold text-primary uppercase tracking-tight mb-1">Recall</div>
                  <div className="text-2xl font-black text-slate-900">{(academicMetrics.recall * 100).toFixed(1)}%</div>
                </div>
                <div className="card-product p-4 bg-indigo-50 border-indigo-100 col-span-2">
                  <div className="flex justify-between items-center mb-1">
                    <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-tight">F1-Score Consensus</div>
                    <div className="text-xl font-black text-indigo-700">{(academicMetrics.f1 * 100).toFixed(1)}%</div>
                  </div>
                  <div className="h-1.5 w-full bg-indigo-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-500"
                      style={{ width: `${academicMetrics.f1 * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="card-product p-4 bg-slate-50 border-slate-200">
                  <div className="flex items-center gap-2 mb-1">
                    <Timer className="w-3 h-3 text-slate-500" />
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Latency</div>
                  </div>
                  <div className="text-lg font-bold text-slate-900">{academicMetrics.latency}ms</div>
                </div>
                <div className="card-product p-4 bg-slate-50 border-slate-200">
                  <div className="flex items-center gap-2 mb-1">
                    <Zap className="w-3 h-3 text-amber-500" />
                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">Throughput</div>
                  </div>
                  <div className="text-lg font-bold text-slate-900">{academicMetrics.tokensPerSec.toFixed(1)} t/s</div>
                </div>
              </div>
            </div>
          )}

        </div>
      </aside>
    </>
  );
}
