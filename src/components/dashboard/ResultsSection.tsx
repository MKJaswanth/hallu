import { Scoreboard } from "./Scoreboard";
import { DiffViewer } from "./DiffViewer";
import { Analytics } from "./Analytics";
import { ArrowLeft } from "lucide-react";

interface ResultsSectionProps {
  onReset: () => void;
}

export function ResultsSection({ onReset }: ResultsSectionProps) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-navy-900">Analysis Report</h2>
        <button 
          onClick={onReset}
          className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-navy-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          New Analysis
        </button>
      </div>
      
      <Scoreboard />
      <DiffViewer />
      <Analytics />
    </div>
  );
}
