import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type SentenceAnalysis = {
  id: number;
  text: string;
  status: "verified" | "hallucination" | "neutral";
  reason?: string;
};

const ANALYSIS_DATA: SentenceAnalysis[] = [
  {
    id: 1,
    text: "In Q4, Tesla announced revenue of $26 billion, beating expectations.",
    status: "hallucination",
    reason: "Contradicts Source: Actual revenue was $25.17 billion, missing estimates.",
  },
  {
    id: 2,
    text: "They delivered over 500,000 cars this quarter, surpassing their yearly goal.",
    status: "hallucination",
    reason: "Contradicts Source: Delivered 484,507 vehicles.",
  },
  {
    id: 3,
    text: "However, gross margins remained stable at around 19%.",
    status: "hallucination",
    reason: "Contradicts Source: Gross margin fell to 17.6%.",
  },
  {
    id: 4,
    text: "The company continues to expand its production capacity globally.",
    status: "neutral",
  },
];

export function DiffViewer() {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
      <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <h3 className="font-semibold text-slate-900">Analysis Breakdown</h3>
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-100 border border-emerald-500" />
            <span className="text-slate-600">Verified</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-100 border border-rose-500" />
            <span className="text-slate-600">Hallucination</span>
          </div>
        </div>
      </div>
      
      <div className="p-8 leading-loose text-lg text-slate-700">
        {ANALYSIS_DATA.map((sentence) => (
          <span
            key={sentence.id}
            className={cn(
              "relative inline group cursor-default px-1 py-0.5 rounded transition-colors mr-1",
              sentence.status === "verified" && "bg-emerald-100 text-emerald-900 hover:bg-emerald-200",
              sentence.status === "hallucination" && "bg-rose-100 text-rose-900 hover:bg-rose-200 border-b-2 border-rose-300",
              sentence.status === "neutral" && "text-slate-500"
            )}
          >
            {sentence.text}
            
            {sentence.status === "hallucination" && (
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-navy-900 text-white text-sm rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                <span className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{sentence.reason}</span>
                </span>
                <span className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-3 h-3 bg-navy-900 rotate-45" />
              </span>
            )}

            {sentence.status === "verified" && (
              <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-emerald-600 text-white text-xs font-bold rounded-lg shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 text-center">
                 Verified by Source
                 <span className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-3 h-3 bg-emerald-600 rotate-45" />
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
