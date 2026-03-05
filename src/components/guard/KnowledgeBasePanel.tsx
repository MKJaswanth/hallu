"use client";

import { useState, useEffect } from "react";
import { BookOpen, Upload, Trash2, FileText, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { GuardConfig } from "@/lib/types";

interface KnowledgeBasePanelProps {
  isOpen: boolean;
  onClose: () => void;
  config: GuardConfig;
}

interface Document {
  id: string;
  source: string;
  count: number;
}

export function KnowledgeBasePanel({ isOpen, onClose, config }: KnowledgeBasePanelProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [newText, setNewText] = useState("");
  const [newSource, setNewSource] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchDocuments();
    }
  }, [isOpen]);

  const fetchDocuments = async () => {
    try {
      const res = await fetch("/api/knowledge");
      if (res.ok) {
        const data = await res.json();
        setDocuments(data);
      }
    } catch (e) {
      console.error("Failed to fetch documents", e);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setNewSource(selectedFile.name);
      setNewText(""); // Clear manual text
    }
  };

  const handleIngest = async () => {
    if ((!newText && !file) || !newSource) return;

    setIsLoading(true);
    try {
      let res;
      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("config", JSON.stringify(config));
        
        res = await fetch("/api/knowledge", {
          method: "POST",
          body: formData,
        });
      } else {
        res = await fetch("/api/knowledge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: newText,
            source: newSource,
            config
          })
        });
      }

      const contentType = res.headers.get("content-type") || "";
      if (res.ok) {
        const data = (contentType.includes("application/json") ? await res.json() : {}) as { success?: boolean; error?: string };
        if (data.success || !contentType.includes("application/json")) {
          setNewText("");
          setNewSource("");
          setFile(null);
          setIsAdding(false);
          fetchDocuments();
        } else {
          alert(`Ingestion failed: ${data.error || "Unknown error"}`);
        }
      } else {
        if (contentType.includes("application/json")) {
          const errorData = await res.json();
          alert(`Server error: ${errorData.error || res.statusText}`);
        } else {
          const text = await res.text();
          alert(`Server error: ${text || res.statusText}`);
        }
      }
    } catch (e) {
      console.error("Ingestion failed", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = async () => {
    if (!confirm("Are you sure you want to delete ALL documents?")) return;
    
    setIsLoading(true);
    try {
      await fetch("/api/knowledge", { method: "DELETE" });
      fetchDocuments();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={cn(
          "fixed inset-0 bg-black/20 z-40 transition-opacity duration-300",
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      <aside className={cn(
        "panel-container w-full sm:w-[400px]",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}>
        
        {/* Header */}
        <div className="flex-none p-8 border-b border-border-subtle flex justify-between items-center">
           <div className="flex items-center gap-4">
              <div className="p-3 bg-success/10 rounded-2xl text-success shadow-sm">
                  <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h2 className="heading-lg !text-xl">Context Engine</h2>
                <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">Knowledge Base</p>
              </div>
           </div>
           <button 
             onClick={onClose}
             className="btn-ghost"
           >
             <X className="w-5 h-5" />
           </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          
          {/* Add New Section */}
          <div className="card-product p-6 space-y-6">
             <div className="flex items-center justify-between">
               <h3 className="font-bold text-slate-900">Add Context</h3>
               <button 
                 onClick={() => setIsAdding(!isAdding)}
                 className={cn(
                   "text-xs px-3 py-1.5 rounded-full font-bold transition-all",
                   isAdding ? "bg-slate-100 text-slate-600 hover:bg-slate-200" : "bg-primary text-white hover:bg-primary-hover shadow-lg shadow-primary/20"
                 )}
               >
                 {isAdding ? "Cancel" : "New Document"}
               </button>
             </div>

             {isAdding && (
               <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
                 <div className="space-y-2">
                   <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Source Name</label>
                   <input 
                     className="input-field"
                     placeholder="e.g. Employee Handbook"
                     value={newSource}
                     onChange={(e) => setNewSource(e.target.value)}
                   />
                 </div>
                 
                 <div className="space-y-2">
                   <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Document File</label>
                   <div className="group relative border-2 border-dashed border-slate-200 rounded-2xl p-6 transition-all hover:border-primary/50 hover:bg-primary/5 cursor-pointer">
                     <input 
                       type="file" 
                       accept=".txt,.md,.pdf,.docx"
                       onChange={handleFileChange}
                       className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                     />
                     <div className="flex flex-col items-center text-center gap-2">
                       <div className="p-2 bg-slate-50 rounded-xl text-slate-400 group-hover:text-primary group-hover:bg-white transition-all">
                         <Upload className="w-6 h-6" />
                       </div>
                       <div className="text-xs font-semibold text-slate-600 group-hover:text-slate-900">
                         {file ? file.name : "Click or drag document"}
                       </div>
                       <p className="text-[10px] text-slate-400">PDF, DOCX, TXT (Max 10MB)</p>
                     </div>
                   </div>
                 </div>

                 <div className="relative flex items-center py-2">
                    <div className="flex-grow border-t border-slate-100"></div>
                    <span className="flex-shrink-0 mx-4 text-[10px] font-bold text-slate-300 tracking-widest">OR PASTE TEXT</span>
                    <div className="flex-grow border-t border-slate-100"></div>
                 </div>

                 <div className="space-y-2">
                   <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Manual Content</label>
                   <textarea
                     className="input-field min-h-[120px] py-4"
                     placeholder="Paste text content here..."
                     value={newText}
                     onChange={(e) => {
                        setNewText(e.target.value);
                        if (e.target.value) {
                           setFile(null);
                           const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
                           if (fileInput) fileInput.value = '';
                        }
                     }}
                   />
                 </div>

                 <div className="flex gap-3">
                   <button
                     onClick={() => setIsAdding(false)}
                     className="btn-secondary flex-1"
                   >
                     Cancel
                   </button>
                   <button
                     onClick={handleIngest}
                     disabled={isLoading || (!newText && !file) || !newSource}
                     className="btn-primary flex-1 flex items-center justify-center gap-2"
                   >
                     {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                     Index Source
                   </button>
                 </div>
               </div>
             )}
          </div>

          {/* Document List */}
          <div className="space-y-6">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Indexed Documents</h3>
              {documents.length > 0 && (
                <button 
                  onClick={handleClear}
                  className="text-[10px] font-bold text-error hover:text-red-600 flex items-center gap-1.5 transition-colors uppercase tracking-widest"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Clear All
                </button>
              )}
            </div>

            {documents.length === 0 ? (
              <div className="text-center py-16 card-product border-dashed bg-slate-50/50">
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <FileText className="w-6 h-6 text-slate-300" />
                </div>
                <p className="text-sm font-medium text-slate-500">No documents indexed yet.</p>
                <p className="text-xs text-slate-400 mt-1">Add context to enable RAG verification.</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {documents.map((doc) => (
                  <div key={doc.id} className="card-product p-4 flex items-center justify-between group hover:border-primary/30 transition-all">
                    <div className="flex items-center gap-4 overflow-hidden">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/5 transition-colors">
                        <FileText className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{doc.source}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-success" />
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{doc.count} indexed vectors</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
