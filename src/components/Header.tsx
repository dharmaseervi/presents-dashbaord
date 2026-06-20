// src/components/dashboard/Header.tsx
"use client";
import { Bell, Settings } from "lucide-react";

type Props = { breadcrumb: string };

export function Header({ breadcrumb }: Props) {
  return (
    <header className="h-12 border-b border-[#EAEAEA] bg-white flex items-center px-6 gap-3">
      <div className="text-[12px] text-[#737373] flex items-center gap-2">
        <span>Presentsz</span>
        <span className="text-[#D4D4D4]">/</span>
        <span className="text-[#171717] font-medium">{breadcrumb}</span>
      </div>
      <div className="ml-auto flex items-center gap-1">
        <button className="p-1.5 text-[#737373] hover:text-[#171717] hover:bg-[#F5F5F5] rounded-md transition-colors">
          <Bell size={14} strokeWidth={1.75} />
        </button>
        <button className="p-1.5 text-[#737373] hover:text-[#171717] hover:bg-[#F5F5F5] rounded-md transition-colors">
          <Settings size={14} strokeWidth={1.75} />
        </button>
      </div>
    </header>
  );
}
