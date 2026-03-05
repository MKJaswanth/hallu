import { HistoryItem } from "@/lib/types";
import { X, Clock, Trash2, TrendingUp, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onClearHistory: () => void;
  onSelectHistory: (item: HistoryItem) => void;
}

export function HistoryPanel({ isOpen, onClose, history, onClearHistory, onSelectHistory }: HistoryPanelProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // Calculate stats
  const averageScore = history.length > 0 
    ? Math.round(history.reduce((acc, item) => acc + item.result.score, 0) / history.length) 
    : 0;

  const totalQueries = history.length;

  return (
    <>
      {/* Backdrop */}
      <div 
        className={cn(
          "fixed inset-0 bg-black/40 z-[60] transition-opacity duration-300 backdrop-blur-sm",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className={cn(
        "fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[95%] max-w-5xl h-[85vh] bg-white rounded-[2rem] shadow-2xl z-[70] flex flex-col transition-all duration-500 border border-border-subtle overflow-hidden",
        isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0 pointer-events-none"
      )}>
        
        {/* Header */}
        <div className="flex items-center justify-between p-8 border-b border-border-subtle bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 text-primary rounded-2xl shadow-sm">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h2 className="heading-lg !text-2xl !mb-0">History & Analytics</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Verification Audit Log</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="btn-ghost"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dashboard Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-8 border-b border-border-subtle">
          <div className="card-product p-6 bg-slate-50/50">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Queries</p>
            <p className="text-3xl font-black text-slate-900 mt-2">{totalQueries}</p>
          </div>
          <div className="card-product p-6 bg-slate-50/50">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Avg. Trust Score</p>
            <div className="flex items-center gap-3 mt-2">
              <p className={cn(
                "text-3xl font-black",
                averageScore >= 70 ? "text-success" : averageScore >= 40 ? "text-warning" : "text-error"
              )}>{averageScore}%</p>
              {history.length > 1 && (
                <TrendingUp className="w-5 h-5 text-slate-300" />
              )}
            </div>
          </div>
          <div className="card-product p-6 bg-slate-900 text-white flex items-center justify-between border-none">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Data Control</p>
              <p className="text-xs text-slate-400 mt-2">Local session storage</p>
            </div>
            <button 
              onClick={onClearHistory}
              disabled={history.length === 0}
              className="btn-primary bg-white/10 hover:bg-white/20 border-white/10 text-white px-4 py-2 text-xs"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Clear All
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-8 space-y-4">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-300 space-y-6">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center">
                <Clock className="w-10 h-10 opacity-20" />
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-slate-400">No History Found</p>
                <p className="text-sm text-slate-300">Run an analysis to start building your audit log.</p>
              </div>
            </div>
          ) : (
            <div className="grid gap-4">
              {history.map((item) => (
                <div 
                  key={item.id}
                  onClick={() => onSelectHistory(item)}
                  className="card-product group p-6 hover:border-primary/30 hover:bg-primary/5 transition-all cursor-pointer relative overflow-hidden"
                >
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest",
                        item.result.score >= 70 ? "bg-success/10 text-success" : 
                        item.result.score >= 40 ? "bg-warning/10 text-warning" : 
                        "bg-error/10 text-error"
                      )}>
                        Score: {item.result.score}%
                      </div>
                      <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 bg-slate-50 px-3 py-1 rounded-full uppercase tracking-widest group-hover:bg-white group-hover:text-primary transition-colors">
                      {item.provider} • {item.model}
                    </div>
                  </div>
                  
                  <p className="text-slate-900 font-bold text-lg line-clamp-2 group-hover:text-primary transition-colors mb-2">
                    {item.prompt}
                  </p>
                  
                  <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                     <span className="flex items-center gap-2">
                        <Zap className="w-3 h-3" />
                        Method: <span className="text-slate-600">{item.method}</span>
                     </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
