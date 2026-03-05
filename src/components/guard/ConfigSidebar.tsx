"use client";

import { UseFormReturn, Controller, useWatch } from "react-hook-form";
import { Key, Sliders, Activity, Zap, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ConfigFormData = {
  apiKey: string;
  provider: "google" | "openrouter" | "ollama" | "openai";
  model: string;
  customModel?: string;
  method: "black-box" | "white-box" | "llm-judge" | "ensemble" | "local-model";
  temperature: number;
  sampleCount: number;
  systemPrompt?: string;
  showLogs: boolean;
  compareMode: boolean;
  showCitations: boolean;
};

// --- Constants for Providers and Models ---
const PROVIDERS = [
  { id: "google", label: "Google AI Studio" },
  { id: "openai", label: "OpenAI" },
  { id: "openrouter", label: "OpenRouter" },
  { id: "ollama", label: "Ollama (Local)" },
] as const;

const MODELS = {
  google: [
    { value: "gemini-1.5-flash", label: "Gemini 1.5 Flash (Recommended)" },
    { value: "gemini-1.5-pro", label: "Gemini 1.5 Pro (Reasoning)" },
    { value: "gemini-2.0-flash", label: "Gemini 2.0 Flash (Experimental)" },
    { value: "gemini-pro", label: "Gemini 1.0 Pro (Legacy)" },
  ],
  openai: [
    { value: "gpt-4o", label: "GPT-4o (Omni)" },
    { value: "gpt-4o-mini", label: "GPT-4o Mini (Fast)" },
    { value: "gpt-4-turbo", label: "GPT-4 Turbo" },
    { value: "gpt-3.5-turbo", label: "GPT-3.5 Turbo" },
  ],
  openrouter: [
    { value: "google/gemini-pro-1.5", label: "Gemini Pro 1.5 (OpenRouter)" },
    { value: "google/gemini-flash-1.5", label: "Gemini Flash 1.5 (OpenRouter)" },
    { value: "google/gemini-2.0-flash-exp:free", label: "Gemini 2.0 Flash Exp (Free)" },
    { value: "openai/gpt-4o-mini", label: "GPT-4o Mini (OpenAI)" },
    { value: "deepseek/deepseek-chat", label: "DeepSeek V3 (DeepSeek)" },
    { value: "custom", label: "Enter Custom Model ID..." },
  ],
  ollama: [
    { value: "medllama2", label: "MedLlama2 (Medical)" },
    { value: "llama3.2:1b", label: "Llama 3.2 1B" },
    { value: "phi3:mini", label: "Phi-3 Mini" },
    { value: "qwen2.5:1.8b", label: "Qwen2.5 1.8B" },
  ],
} as const;

interface ConfigSidebarProps {
  form: UseFormReturn<ConfigFormData>;
  isOpen?: boolean;
  onClose?: () => void;
}

export function ConfigSidebar({ form, isOpen = true, onClose }: ConfigSidebarProps) {
  const { register, control, setValue } = form;
  
  // Use useWatch for reliable subscription to form updates
  const temperature = useWatch({ control, name: "temperature" });
  const selectedProvider = useWatch({ control, name: "provider" }) as keyof typeof MODELS;
  const selectedModel = useWatch({ control, name: "model" });
  const compareMode = useWatch({ control, name: "compareMode" });
  
  // Safe fallback if provider is undefined or invalid
  const currentModels = MODELS[selectedProvider] || MODELS.google;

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
        "sidebar-container w-full sm:w-80",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Header */}
        <div className="p-8 border-b border-border-subtle flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 text-slate-900 font-bold text-xl tracking-tight">
              <div className="p-2 bg-primary rounded-xl text-white shadow-lg shadow-primary/20">
                <Zap className="w-5 h-5 fill-current" />
              </div>
              <span>HalluGuard</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-2 font-bold tracking-widest uppercase pl-1">
              Configuration Engine
            </p>
          </div>
          {/* Mobile Close Button */}
          <button 
            onClick={onClose}
            className="lg:hidden btn-ghost"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-10">
          {/* API Key Section */}
          <div className="space-y-4">
            <label className="text-xs font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <Key className="w-3.5 h-3.5 text-primary" />
              Authentication
            </label>
            <input
              {...register("apiKey", { required: true })}
              type="password"
              placeholder={selectedProvider === "openrouter" ? "OpenRouter API Key" : "Provider API Key"}
              className="input-field"
              autoComplete="off"
              suppressHydrationWarning
            />
          </div>

          {/* Provider & Model Selection */}
          <div className="space-y-6">
            <div className="space-y-4">
              <label className="text-xs font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-primary" />
                Intelligence Layer
              </label>
              <div className="relative group">
                <Controller
                  name="provider"
                  control={control}
                  render={({ field }) => (
                    <select
                      {...field}
                      onChange={(e) => {
                        const newProvider = e.target.value as keyof typeof MODELS;
                        field.onChange(newProvider);
                        const defaultModel = MODELS[newProvider]?.[0]?.value;
                        if (defaultModel) {
                          setValue("model", defaultModel, { shouldValidate: true });
                        }
                      }}
                      className="input-field appearance-none cursor-pointer pr-10"
                      suppressHydrationWarning
                    >
                      {PROVIDERS.map((p) => (
                        <option key={p.id} value={p.id}>{p.label}</option>
                      ))}
                    </select>
                  )}
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-primary transition-colors">
                  <Sliders className="w-4 h-4" />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="relative group">
                <Controller
                  name="model"
                  control={control}
                  render={({ field }) => (
                    <select
                      {...field}
                      className="input-field appearance-none cursor-pointer pr-10"
                      suppressHydrationWarning
                    >
                      {currentModels.map((m) => (
                        <option key={m.value} value={m.value}>{m.label}</option>
                      ))}
                    </select>
                  )}
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-primary transition-colors">
                   <Activity className="w-4 h-4" />
                </div>
              </div>

              {selectedModel === "custom" && (
                <div className="mt-2 animate-in slide-in-from-top-1 duration-200">
                  <input
                    {...register("customModel", { required: true })}
                    placeholder="e.g. anthropic/claude-3-opus"
                    className="input-field bg-slate-50 border-primary/20 focus:border-primary"
                    autoComplete="off"
                    autoFocus
                    suppressHydrationWarning
                  />
                </div>
              )}
            </div>
          </div>

          {/* Detection Strategy */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 px-1">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Detection Strategy</h3>
            </div>
            <div className="grid gap-2">
              <Controller
                name="method"
                control={control}
                render={({ field }) => (
                  <>
                    {[
                      { id: "black-box", label: "Black-Box Verification", desc: "External consistency check" },
                      { id: "white-box", label: "Confidence Heatmap", desc: "Token probability analysis" },
                      { id: "llm-judge", label: "LLM-as-a-Judge", desc: "Deep semantic verification" },
                      { id: "local-model", label: "Local BERT Engine", desc: "Privacy-first verification" },
                      { id: "ensemble", label: "Ensemble Consensus", desc: "Multi-method voting" },
                    ].map((option) => (
                      <label
                        key={option.id}
                        className={cn(
                          "flex items-center gap-4 p-4 rounded-2xl cursor-pointer border transition-all duration-200 group",
                          field.value === option.id 
                            ? "bg-primary/5 border-primary/20 ring-1 ring-primary/20 shadow-sm" 
                            : "bg-white border-border-subtle hover:border-slate-300 hover:bg-slate-50/50"
                        )}
                      >
                        <input
                          type="radio"
                          className="w-4 h-4 text-primary border-slate-300 focus:ring-primary/20"
                          checked={field.value === option.id}
                          onChange={() => field.onChange(option.id)}
                        />
                        <div className="min-w-0">
                          <p className={cn(
                            "text-sm font-bold transition-colors",
                            field.value === option.id ? "text-primary" : "text-slate-700 group-hover:text-slate-900"
                          )}>
                            {option.label}
                          </p>
                          <p className="text-[10px] text-slate-400 font-medium mt-0.5">{option.desc}</p>
                        </div>
                      </label>
                    ))}
                  </>
                )}
              />
            </div>
          </div>

          {/* System Prompt & Temperature */}
          <div className="space-y-8 pt-8 border-t border-border-subtle">
             <div className="space-y-4">
                <label className="text-xs font-bold text-slate-900 uppercase tracking-widest">System Instruction</label>
                <textarea
                    {...register("systemPrompt")}
                    placeholder="Set global behavior..."
                    className="input-field min-h-[100px] text-xs leading-relaxed"
                />
             </div>

             <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-900 uppercase tracking-widest">Creativity (Temp)</label>
                    <span className="text-xs font-bold font-mono text-primary bg-primary/5 px-2 py-0.5 rounded">{temperature}</span>
                </div>
                <input
                    type="range"
                    min="0"
                    max="2"
                    step="0.1"
                    {...register("temperature", { valueAsNumber: true })}
                    className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-primary"
                />
             </div>
          </div>

          {/* Compare Mode Toggle */}
          <div className="space-y-4 pt-8 border-t border-border-subtle">
            <div className="flex items-center justify-between group cursor-pointer" onClick={() => setValue("compareMode", !compareMode, { shouldValidate: true })}>
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-900 uppercase tracking-widest flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-purple-500 fill-current" />
                  Stress Test Mode
                </label>
                <span className="text-[10px] text-slate-400 mt-1">Side-by-side comparison</span>
              </div>
              <div className={cn(
                "w-10 h-6 rounded-full transition-all duration-300 relative",
                compareMode ? "bg-purple-500 shadow-[0_0_12px_rgba(168,85,247,0.4)]" : "bg-slate-200"
              )}>
                <div className={cn(
                  "absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 shadow-sm",
                  compareMode ? "translate-x-4" : "translate-x-0"
                )} />
              </div>
            </div>
          </div>

        </div>
      </aside>
    </>
  );
}
