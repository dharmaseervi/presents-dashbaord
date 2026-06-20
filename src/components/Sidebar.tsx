// src/components/dashboard/Sidebar.tsx
"use client";
import {
  LayoutDashboard, Radar, CalendarDays, History as HistoryIcon,
  Search, LogOut, MoreHorizontal,
} from "lucide-react";
import { initials, type Nav } from "@/lib/dashboard";

type Props = {
  nav: Nav;
  setNav: (n: Nav) => void;
  profName: string;
  hasActiveSession: boolean;
  onLogout: () => void;
};

const NAV_ITEMS = [
  { key: "overview" as Nav, label: "Overview", icon: LayoutDashboard },
  { key: "live" as Nav, label: "Live session", icon: Radar },
  { key: "timetable" as Nav, label: "Timetable", icon: CalendarDays },
  { key: "history" as Nav, label: "Sessions", icon: HistoryIcon },
];

export function Sidebar({ nav, setNav, profName, hasActiveSession, onLogout }: Props) {
  return (
    <aside className="w-[220px] border-r border-[#EAEAEA] flex flex-col bg-white">
      <div className="px-4 py-4 flex items-center gap-2">
        <div className="w-6 h-6 rounded bg-[#171717] flex items-center justify-center">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <circle cx="6" cy="6" r="5" stroke="white" strokeWidth="1.5" />
            <circle cx="6" cy="6" r="2" fill="white" />
          </svg>
        </div>
        <div className="flex-1">
          <div className="text-[13px] font-medium tracking-tight">Presentsz</div>
        </div>
        <button className="text-[#737373] hover:text-[#171717] p-0.5">
          <MoreHorizontal size={14} />
        </button>
      </div>

      <div className="px-3 mb-3">
        <div className="flex items-center gap-2 px-2 py-1.5 text-[12px] text-[#737373] hover:bg-[#F5F5F5] rounded-md cursor-pointer">
          <Search size={13} />
          <span>Search…</span>
          <span className="ml-auto flex items-center gap-0.5 text-[10px] text-[#A3A3A3]">
            <kbd className="px-1 py-0.5 bg-[#F5F5F5] border border-[#EAEAEA] rounded text-[9px]">⌘</kbd>
            <kbd className="px-1 py-0.5 bg-[#F5F5F5] border border-[#EAEAEA] rounded text-[9px]">K</kbd>
          </span>
        </div>
      </div>

      <nav className="flex-1 px-3">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const isActive = nav === item.key;
          return (
            <button key={item.key} onClick={() => setNav(item.key)}
              className={[
                "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[13px] transition-colors mb-0.5",
                isActive
                  ? "bg-[#F5F5F5] text-[#171717] font-medium"
                  : "text-[#525252] hover:text-[#171717] hover:bg-[#F5F5F5]",
              ].join(" ")}>
              <Icon size={14} strokeWidth={1.75} />
              {item.label}
              {item.key === "live" && hasActiveSession && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
              )}
            </button>
          );
        })}

        <div className="mt-6 px-2 mb-2">
          <div className="text-[10px] uppercase tracking-wider text-[#A3A3A3] font-medium">Workspace</div>
        </div>

        <div className="px-2 py-1.5 flex items-center gap-2 text-[12px] text-[#525252]">
          <div className="w-1.5 h-1.5 rounded-full bg-[#22C55E]" />
          All systems normal
        </div>
        <div className="px-2 py-1.5 flex items-center justify-between text-[12px] text-[#737373]">
          <span>API status</span>
          <span className="text-[#22C55E]">● Live</span>
        </div>
      </nav>

      <div className="px-3 py-3 border-t border-[#EAEAEA]">
        <div className="group w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-[#F5F5F5] transition-colors">
          <div className="w-6 h-6 rounded bg-[#171717] text-white flex items-center justify-center text-[10px] font-medium">
            {initials(profName)}
          </div>
          <div className="flex-1 text-left min-w-0">
            <div className="text-[12px] font-medium truncate">{profName}</div>
            <div className="text-[10px] text-[#737373]">Professor</div>
          </div>
          <button onClick={onLogout}
            className="opacity-0 group-hover:opacity-100 p-1 text-[#737373] hover:text-[#171717] rounded">
            <LogOut size={11} />
          </button>
        </div>
      </div>
    </aside>
  );
}
