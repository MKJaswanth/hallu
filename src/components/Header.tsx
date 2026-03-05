import { Bell, ChevronRight } from "lucide-react";

export function Header() {
  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10">
      {/* Breadcrumbs */}
      <div className="flex items-center text-sm text-slate-500">
        <span className="hover:text-slate-700 cursor-pointer">Dashboard</span>
        <ChevronRight className="w-4 h-4 mx-2" />
        <span className="font-semibold text-navy-900">New Analysis</span>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-6">
        {/* Model Status */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 rounded-full border border-emerald-100">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wide">
            Model Online
          </span>
        </div>

        <div className="h-6 w-px bg-slate-200" />

        {/* User Actions */}
        <div className="flex items-center gap-4">
          <button className="text-slate-500 hover:text-navy-900 relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-0 right-0 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
          </button>
          
          <div className="flex items-center gap-3 pl-2 cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-navy-900 flex items-center justify-center text-white text-xs font-bold">
              JS
            </div>
            <div className="hidden md:block text-sm">
              <p className="font-semibold text-navy-900 leading-none">John Smith</p>
              <p className="text-slate-500 text-xs mt-0.5">Senior Editor</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
