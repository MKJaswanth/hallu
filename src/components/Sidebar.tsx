import { FileText, History, Settings, Key, PlusCircle } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "New Analysis", icon: PlusCircle, href: "/", active: true },
  { label: "History", icon: History, href: "/history", active: false },
  { label: "Settings", icon: Settings, href: "/settings", active: false },
  { label: "API Keys", icon: Key, href: "/api-keys", active: false },
];

export function Sidebar() {
  return (
    <aside className="w-64 bg-navy-900 text-slate-300 flex flex-col h-screen fixed left-0 top-0 border-r border-slate-800">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-2 text-white font-bold text-xl">
          <FileText className="w-6 h-6 text-emerald-500" />
          <span>HalluDetect</span>
        </div>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
              item.active 
                ? "bg-slate-800 text-white" 
                : "hover:bg-slate-800/50 hover:text-white"
            )}
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-lg p-4">
          <p className="text-xs text-slate-400 font-medium mb-1">Current Plan</p>
          <p className="text-sm text-white font-bold">Enterprise</p>
        </div>
      </div>
    </aside>
  );
}
