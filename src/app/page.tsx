"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { ConfigSidebar, ConfigFormData } from "@/components/guard/ConfigSidebar";
import { MainWorkspace } from "@/components/guard/MainWorkspace";
import { AnalyticsPanel } from "@/components/guard/AnalyticsPanel";
import { HistoryPanel } from "@/components/guard/HistoryPanel";
import { KnowledgeBasePanel } from "@/components/guard/KnowledgeBasePanel";
import { detectHallucination } from "@/lib/guard-service";
import { TokenData, HistoryItem, AnalysisResult } from "@/lib/types";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function Page() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedText, setGeneratedText] = useState<string | null>(null);
  const [tokens, setTokens] = useState<TokenData[]>([]);
  const [score, setScore] = useState(0);
  const [explanation, setExplanation] = useState<string | undefined>(undefined);
  const [breakdown, setBreakdown] = useState<{ label: string; score: number; color?: string }[] | undefined>(undefined);
  const [citations, setCitations] = useState<string[]>([]);
  const [academicMetrics, setAcademicMetrics] = useState<AnalysisResult['academicMetrics'] | undefined>(undefined);
  
  // Side-by-Side Comparison State
  const [comparisonResult, setComparisonResult] = useState<{ raw: string; guarded: string } | null>(null);

  // History State
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isKBOpen, setIsKBOpen] = useState(false);

  // Load History on Mount
  useEffect(() => {
    const saved = localStorage.getItem("hallu_history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const saveToHistory = (item: HistoryItem) => {
    const newHistory = [item, ...history];
    setHistory(newHistory);
    localStorage.setItem("hallu_history", JSON.stringify(newHistory));
  };

  const clearHistory = () => {
    if (confirm("Are you sure you want to clear your history?")) {
      setHistory([]);
      localStorage.removeItem("hallu_history");
    }
  };

  const restoreHistoryItem = (item: HistoryItem) => {
    setGeneratedText(item.result.text);
    setScore(item.result.score);
    setTokens(item.result.tokens || []);
    setExplanation(item.result.explanation);
    setBreakdown(item.result.breakdown);
    setCitations(item.result.citations || []);
    setAcademicMetrics(item.result.academicMetrics);
    form.setValue("method", item.method);
    setIsHistoryOpen(false);
  };

  // Mobile Drawer State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);

  const form = useForm<ConfigFormData>({
    defaultValues: {
      apiKey: "",
      provider: "google",
      model: "gemini-1.5-flash",
      customModel: "",
      method: "black-box",
      temperature: 0.7,
      sampleCount: 5,
      systemPrompt: "",
      showLogs: false,
      compareMode: false,
      showCitations: true,
    },
  });

  const method = form.watch("method");
  const compareMode = form.watch("compareMode");
  const showCitations = form.watch("showCitations");

  const handleGenerate = async (prompt: string) => {
    setIsGenerating(true);
    setScore(0);
    setGeneratedText(null);
    setComparisonResult(null);
    setTokens([]);
    setCitations([]);
    setAcademicMetrics(undefined);
    
    // Close mobile drawers on generate
    setIsSidebarOpen(false);
    
    try {
      // Collect config from form
      const apiKey = form.getValues("apiKey");
      const model = form.getValues("model");
      const customModel = form.getValues("customModel");

      // Validate Custom Model
      if (model === "custom" && (!customModel || customModel.trim() === "")) {
        setGeneratedText("[SYSTEM ERROR]: Please enter a valid Custom Model ID in the configuration sidebar.");
        setIsGenerating(false);
        setIsSidebarOpen(true);
        return;
      }

      const config = {
        apiKey: apiKey,
        provider: form.getValues("provider"),
        model: model,
        customModel: customModel,
        temperature: form.getValues("temperature"),
        sampleCount: form.getValues("sampleCount"),
      };

      let result;
      if (compareMode) {
        const rawConfig = { ...config, temperature: 1.0 }; 
        const guardConfig = config;
        
        const [guardResult, rawResult] = await Promise.all([
           detectHallucination(prompt, method, guardConfig),
           detectHallucination(prompt, method, rawConfig)
        ]);

        result = guardResult;
        setComparisonResult({
          raw: rawResult.text,
          guarded: guardResult.text
        });

      } else {
        result = await detectHallucination(prompt, method, config);
      }

      setGeneratedText(result.text);
      setScore(result.score);
      setTokens(result.tokens || []);
      setExplanation(result.explanation);
      setBreakdown(result.breakdown);
      setCitations(result.citations || []);
      setAcademicMetrics(result.academicMetrics);
      
      // Save to History
      saveToHistory({
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        prompt: prompt,
        result: result,
        provider: config.provider,
        model: config.model === "custom" ? (config.customModel || "custom") : config.model,
        method: method,
      });
      
    } catch (error: unknown) {
      console.error("Analysis Failed", error);
      const message = error instanceof Error ? error.message : String(error);
      setGeneratedText(`[SYSTEM ERROR]: An unexpected error occurred in the client application.\n\nDetails: ${message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = () => {
    if (!generatedText) return;

    const exportData = {
      timestamp: new Date().toISOString(),
      config: form.getValues(),
      result: {
        score,
        text: generatedText,
        explanation,
        breakdown,
        citations,
        academicMetrics
      }
    };

    // 1. Export JSON
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hallu-guard-analysis-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // 2. Export PDF (Academic Report)
    try {
      const doc = new jsPDF();
      const timestamp = new Date().toLocaleString();
      
      // Header
      doc.setFontSize(22);
      doc.setTextColor(30, 41, 59); // slate-800
      doc.text("Hallucination Guard: Academic Analysis Report", 20, 20);
      
      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139); // slate-500
      doc.text(`Generated on: ${timestamp}`, 20, 28);
      doc.text(`Detection Method: ${method.toUpperCase()}`, 20, 33);
      
      // Trust Score Section
      doc.setFontSize(16);
      doc.setTextColor(30, 41, 59);
      doc.text("1. Overall Trust Score", 20, 45);
      
      const scoreColor = score >= 80 ? [16, 185, 129] : score >= 50 ? [245, 158, 11] : [239, 68, 68];
      doc.setFillColor(scoreColor[0], scoreColor[1], scoreColor[2]);
      doc.rect(20, 48, 40, 15, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(24);
      doc.text(`${score}%`, 40, 59, { align: "center" });
      
      let currentY = 75;

      // Academic Metrics Table
      if (academicMetrics) {
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(16);
        doc.text("2. IEEE Academic Evaluation Metrics", 20, currentY);
        
        autoTable(doc, {
          startY: currentY + 5,
          head: [['Metric', 'Value', 'Academic Significance']],
          body: [
            ['Precision', `${(academicMetrics.precision * 100).toFixed(1)}%`, 'Accuracy of detected hallucinations.'],
            ['Recall', `${(academicMetrics.recall * 100).toFixed(1)}%`, 'Coverage of actual hallucinations.'],
            ['F1-Score', `${(academicMetrics.f1 * 100).toFixed(1)}%`, 'Harmonic mean of precision and recall.'],
            ['Latency', `${academicMetrics.latency}ms`, 'Processing time per request.'],
            ['Throughput', `${academicMetrics.tokensPerSec.toFixed(1)} t/s`, 'Tokens generated per second.'],
          ],
          theme: 'striped',
          headStyles: { fillColor: [79, 70, 229] } // indigo-600
        });
        
        // Update currentY based on table position
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        currentY = (doc as any).lastAutoTable.finalY + 15;
      } else {
        currentY += 15;
      }
      
      // Check for page overflow before sections
      const checkPageBreak = (neededHeight: number) => {
        if (currentY + neededHeight > 280) {
          doc.addPage();
          currentY = 20;
          return true;
        }
        return false;
      };

      // Reasoning Section
      checkPageBreak(30);
      doc.setFontSize(16);
      doc.setTextColor(30, 41, 59);
      doc.text("3. Analysis Reasoning", 20, currentY);
      doc.setFontSize(11);
      doc.setTextColor(51, 65, 85);
      
      const splitReasoning = doc.splitTextToSize(explanation || "No detailed reasoning provided.", 170);
      doc.text(splitReasoning, 20, currentY + 8);
      currentY += 15 + (splitReasoning.length * 5);
      
      // Generated Text
      checkPageBreak(40);
      doc.setFontSize(16);
      doc.setTextColor(30, 41, 59);
      doc.text("4. AI Generated Response", 20, currentY);
      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105);
      
      const splitText = doc.splitTextToSize(generatedText, 170);
      // Handle multi-page text manually for better control
      splitText.forEach((line: string) => {
        if (currentY > 280) {
          doc.addPage();
          currentY = 20;
        }
        doc.text(line, 20, currentY + 8);
        currentY += 5;
      });

      doc.save(`hallu-guard-report-${Date.now()}.pdf`);
    } catch (pdfError) {
      console.error("PDF Generation failed:", pdfError);
    }
  };

  return (
    <div className="flex min-h-screen bg-background overflow-hidden font-sans antialiased text-slate-900 selection:bg-primary/10 selection:text-primary">
      <ConfigSidebar 
        form={form} 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />
      
      <MainWorkspace 
        onGenerate={handleGenerate}
        isGenerating={isGenerating}
        generatedText={generatedText}
        comparisonResult={comparisonResult}
        tokens={tokens}
        citations={citations.map(c => typeof c === 'string' ? { source: 'Unknown', content: c } : c)}
        score={score}
        method={method}
        showCitations={showCitations}
        onToggleSidebar={() => setIsSidebarOpen(true)}
        onToggleAnalytics={() => setIsAnalyticsOpen(true)}
        onToggleHistory={() => setIsHistoryOpen(true)}
        onToggleKB={() => setIsKBOpen(true)}
        onExport={handleExport}
        config={form.getValues()}
      />
      
      <AnalyticsPanel 
        score={score} 
        isAnalyzing={isGenerating} 
        isOpen={isAnalyticsOpen}
        onClose={() => setIsAnalyticsOpen(false)}
        explanation={explanation}
        breakdown={breakdown}
        onExport={handleExport}
        method={method}
        academicMetrics={academicMetrics}
      />

      <HistoryPanel
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onClearHistory={clearHistory}
        onSelectHistory={restoreHistoryItem}
      />

      <KnowledgeBasePanel
        isOpen={isKBOpen}
        onClose={() => setIsKBOpen(false)}
        config={form.getValues()}
      />
    </div>
  );
}
