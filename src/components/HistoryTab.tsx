// src/components/dashboard/HistoryTab.tsx
"use client";
import { RefreshCw } from "lucide-react";
import { formatTime } from "@/lib/utils";
import type { PastSession, Session, Nav } from "@/lib/dashboard";
import { LivePill, EndedPill } from "./StatusPill";

type Props = {
  pastSessions: PastSession[];
  historyLoading: boolean;
  fetchPastSessions: () => void;
  setActiveSession: (s: Session) => void;
  setNav: (n: Nav) => void;
};

export function HistoryTab({ pastSessions, historyLoading, fetchPastSessions, setActiveSession, setNav }: Props) {
  return (
    <>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight leading-tight">Sessions</h1>
          <p className="text-[13px] text-[#737373] mt-0.5">{pastSessions.length} total sessions</p>
        </div>
        <button onClick={fetchPastSessions} className="h-8 w-8 flex items-center justify-center border border-[#EAEAEA] hover:bg-[#F5F5F5] rounded-md">
          <RefreshCw size={13} className={historyLoading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="bg-white border border-[#EAEAEA] rounded-lg overflow-hidden">
        {historyLoading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw size={16} className="animate-spin text-[#A3A3A3]" />
          </div>
        ) : pastSessions.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-[13px] font-semibold">No sessions yet</div>
            <div className="text-[11px] text-[#737373] mt-1">Past sessions will appear here</div>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr>
                {["Subject", "Room", "Date", "Started", "Students", "Status"].map(h => (
                  <th key={h} className="text-left px-5 py-2.5 text-[10px] uppercase tracking-wider text-[#737373] font-medium border-b border-[#EAEAEA]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pastSessions.map(s => (
                <tr key={s.id}
                  onClick={() => { setActiveSession({ id: s.id, subject: s.subject, room_name: s.room_name, active: s.active, start_time: s.start_time }); setNav("live"); }}
                  className="hover:bg-[#FAFAFA] cursor-pointer border-b border-[#F5F5F5] last:border-0">
                  <td className="px-5 py-3 text-[13px] font-medium">{s.subject}</td>
                  <td className="px-5 py-3 text-[12px] text-[#737373] font-mono">{s.room_name}</td>
                  <td className="px-5 py-3 text-[12px] text-[#737373]">
                    {new Date(s.start_time).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </td>
                  <td className="px-5 py-3 text-[12px] text-[#737373] tabular-nums">{formatTime(s.start_time)}</td>
                  <td className="px-5 py-3 text-[13px] tabular-nums">{s.attendance_count}</td>
                  <td className="px-5 py-3">{s.active ? <LivePill /> : <EndedPill />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
