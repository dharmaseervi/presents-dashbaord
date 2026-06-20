// src/components/dashboard/LiveTab.tsx
"use client";
import { useState } from "react";
import { Radar, RefreshCw, StopCircle, Search, Edit3, Download } from "lucide-react";
import { formatTime } from "@/lib/utils";
import { LivePill, AttendanceStatusPill } from "./StatusPill";
import { OverrideModal } from "./OverrideModal";
import { AttendanceRecord, Nav, Session  } from "./types";
import { initials } from "@/lib/dashboard";


type Props = {
  activeSession: Session | null;
  records: AttendanceRecord[];
  attendanceLoading: boolean;
  searchQuery: string;
  setSearchQuery: (s: string) => void;
  fetchAttendance: (id: string) => void;
  stopSession: () => void;
  setNav: (n: Nav) => void;
};

export function LiveTab({
  activeSession, records, attendanceLoading, searchQuery, setSearchQuery,
  fetchAttendance, stopSession, setNav,
}: Props) {
  const [overrideOpen, setOverrideOpen] = useState(false);

  const filteredRecords = records.filter(r =>
    !searchQuery || r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.roll_number.toLowerCase().includes(searchQuery.toLowerCase())
  );


  return (
    <>
      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[22px] font-semibold tracking-tight leading-tight">
              {activeSession ? activeSession.subject : "Live session"}
            </h1>
            {activeSession && <LivePill size="md" />}
          </div>
          <p className="text-[13px] text-[#737373] mt-1">
            {activeSession ? `${activeSession.room_name} · Started ${formatTime(activeSession.start_time)}` : "No active session"}
          </p>
        </div>
        {activeSession && (
          <div className="flex items-center gap-2">
            <button onClick={() => setOverrideOpen(true)}
              className="h-8 px-3 border border-[#EAEAEA] hover:bg-[#F5F5F5] rounded-md text-[12px] font-medium flex items-center gap-1.5">
              <Edit3 size={12} /> Manual override
            </button>

            <button onClick={() => fetchAttendance(activeSession?.id)} className="h-8 w-8 flex items-center justify-center border border-[#EAEAEA] hover:bg-[#F5F5F5] rounded-md">
              <RefreshCw size={13} className={attendanceLoading ? "animate-spin" : ""} />
            </button>
            <button onClick={stopSession} className="px-3 h-8 border border-[#FCA5A5] bg-[#FEF2F2] text-[#DC2626] text-[12px] rounded-md font-medium flex items-center gap-1.5 hover:bg-[#FEE2E2]">
              <StopCircle size={12} /> End session
            </button>
          </div>
        )}
      </div>

      {!activeSession ? (
        <div className="bg-white border border-[#EAEAEA] rounded-lg p-12 text-center">
          <div className="w-10 h-10 bg-[#FAFAFA] rounded-lg mx-auto mb-3 flex items-center justify-center border border-[#EAEAEA]">
            <Radar size={16} className="text-[#A3A3A3]" />
          </div>
          <div className="text-[14px] font-semibold">No active session</div>
          <p className="text-[12px] text-[#737373] mt-1 mb-4">Start one from the Overview page</p>
          <button onClick={() => setNav("overview")} className="px-3 h-8 border border-[#EAEAEA] text-[12px] font-medium hover:bg-[#F5F5F5] rounded-md">
            Go to Overview
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-4 gap-px bg-[#EAEAEA] border border-[#EAEAEA] rounded-lg overflow-hidden mb-6">
            <div className="bg-white px-5 py-4">
              <div className="text-[11px] text-[#737373] font-medium mb-1.5">Subject</div>
              <div className="text-[15px] font-semibold truncate">{activeSession.subject}</div>
            </div>
            <div className="bg-white px-5 py-4">
              <div className="text-[11px] text-[#737373] font-medium mb-1.5">Room</div>
              <div className="text-[15px] font-semibold font-mono">{activeSession.room_name}</div>
            </div>
            <div className="bg-white px-5 py-4">
              <div className="text-[11px] text-[#737373] font-medium mb-1.5">Started</div>
              <div className="text-[15px] font-semibold tabular-nums">{formatTime(activeSession.start_time)}</div>
            </div>
            <div className="bg-white px-5 py-4">
              <div className="text-[11px] text-[#737373] font-medium mb-1.5">Marked</div>
              <div className="text-[15px] font-semibold text-[#22C55E] tabular-nums">{records.length}</div>
            </div>
          </div>

          <div className="bg-white border border-[#EAEAEA] rounded-lg overflow-hidden">
            <div className="px-5 py-3 border-b border-[#EAEAEA] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h2 className="text-[13px] font-semibold">Attendance log</h2>
                <span className="text-[11px] text-[#737373]">Polling every 5s</span>
              </div>
              <div className="relative">
                <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#A3A3A3]" />
                <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search name or roll number…"
                  className="pl-7 pr-2 h-7 text-[12px] border border-[#EAEAEA] rounded-md w-64 focus:outline-none focus:border-[#171717] focus:ring-2 focus:ring-[#F5F5F5]" />
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <div className="text-[13px] font-semibold">{searchQuery ? "No matches" : "Waiting for students"}</div>
                <div className="text-[11px] text-[#737373] mt-1">
                  {searchQuery ? "Try a different search" : "Attendance will appear here as students mark in. Use \"Manual override\" if needed."}
                </div>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="text-[10px] uppercase tracking-wider text-[#737373] font-medium">
                    <th className="text-left px-5 py-2 border-b border-[#EAEAEA]">Student</th>
                    <th className="text-left px-5 py-2 border-b border-[#EAEAEA]">Roll number</th>
                    <th className="text-left px-5 py-2 border-b border-[#EAEAEA]">Department</th>
                    <th className="text-left px-5 py-2 border-b border-[#EAEAEA]">Time</th>
                    <th className="text-right px-5 py-2 border-b border-[#EAEAEA]">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((r, i) => (
                    <tr key={i} className="hover:bg-[#FAFAFA] border-b border-[#F5F5F5] last:border-0">
                      <td className="px-5 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded bg-[#F5F5F5] border border-[#EAEAEA] text-[#525252] flex items-center justify-center text-[10px] font-medium">
                            {initials(r.name)}
                          </div>
                          <span className="text-[13px] font-medium">{r.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-2.5 text-[12px] text-[#737373] font-mono">{r.roll_number}</td>
                      <td className="px-5 py-2.5 text-[12px] text-[#737373]">{r.department}</td>
                      <td className="px-5 py-2.5 text-[12px] text-[#737373] tabular-nums">{formatTime(r.marked_at)}</td>
                      <td className="px-5 py-2.5 text-right">
                        <AttendanceStatusPill status={r.status} markedBy={r.marked_by} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {overrideOpen && activeSession && (
        <OverrideModal
          sessionId={activeSession.id}
          onClose={() => setOverrideOpen(false)}
          onMarked={() => fetchAttendance(activeSession.id)}
        />
      )}
    </>
  );
}