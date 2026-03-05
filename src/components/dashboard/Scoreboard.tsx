import { ShieldCheck, AlertTriangle, FileText } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  subtext: string;
  icon: React.ElementType;
  color: "emerald" | "rose" | "blue";
}

function StatCard({ label: title, value, subtext, icon: Icon, color }: StatCardProps) {
  const colorStyles = {
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    rose: "bg-rose-50 text-rose-600 border-rose-100",
    blue: "bg-blue-50 text-blue-600 border-blue-100",
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-start justify-between">
      <div>
        <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-slate-900">{value}</h3>
        <p className="text-slate-400 text-xs mt-2">{subtext}</p>
      </div>
      <div className={`p-3 rounded-lg ${colorStyles[color]}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
  );
}

export function Scoreboard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <StatCard
        label="Trust Score"
        value="85%"
        subtext="High confidence based on ground truth"
        icon={ShieldCheck}
        color="emerald"
      />
      <StatCard
        label="Hallucinations"
        value="2"
        subtext="Critical contradictions found"
        icon={AlertTriangle}
        color="rose"
      />
      <StatCard
        label="Entity Accuracy"
        value="92%"
        subtext="Named entities matched correctly"
        icon={FileText}
        color="blue"
      />
    </div>
  );
}
