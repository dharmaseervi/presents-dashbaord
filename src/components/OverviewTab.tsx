// src/components/dashboard/OverviewTab.tsx
"use client";
import { PlayCircle, ArrowUpRight } from "lucide-react";
import { formatTime } from "@/lib/utils";
import { SUBJECTS, type Classroom, type Session, type PastSession, type Nav } from "@/lib/dashboard";
import { StatCard, StatGrid } from "./StatCard";
import { LivePill, EndedPill } from "./StatusPill";

type Props = {
  now: Date;
  classrooms: Classroom[];
  selectedRoom: string;
  setSelectedRoom: (s: string) => void;
  subject: string;
  setSubject: (s: string) => void;
  sessionLoading: boolean;
  activeSession: Session | null;
  recordsCount: number;
  startSession: () => void;
  stopSession: () => void;
  pastSessions: PastSession[];
  todaysSessions: PastSession[];
  completedToday: number;
  avgAttendance: number;
  setNav: (n: Nav) => void;
  setActiveSession: (s: Session) => void;
};

export function OverviewTab({
  now, classrooms, selectedRoom, setSelectedRoom, subject, setSubject,
  sessionLoading, activeSession, recordsCount, startSession, stopSession,
  pastSessions, todaysSessions, completedToday, avgAttendance, setNav, setActiveSession,
}: Props) {
  const last7 = pastSessions.slice(0, 7).reverse();
  const sparkMax = Math.max(...last7.map(s => s.attendance_count), 1);

  return (
    <>
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight leading-tight">Overview</h1>
          <p className="text-[13px] text-[#737373] mt-0.5">
            {now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-3 h-8 border border-[#EAEAEA] text-[12px] text-[#525252] hover:bg-[#F5F5F5] rounded-md font-medium transition-colors">
            Export
          </button>
          <button onClick={() => setNav("live")} className="px-3 h-8 bg-[#171717] hover:bg-black text-white text-[12px] rounded-md font-medium transition-colors flex items-center gap-1.5">
            <PlayCircle size={12} strokeWidth={2} />
            Start session
          </button>
        </div>
      </div>

      <StatGrid>
        <StatCard label="Today" value={todaysSessions.length} sub={`${completedToday} done`} />
        <StatCard label="All sessions" value={pastSessions.length} sub="Lifetime" />
        <StatCard label="Avg students" value={avgAttendance} sub="Per session" delta={avgAttendance > 0 ? "+12%" : undefined} />
        <StatCard label="Classrooms" value={classrooms.length} sub="Active" />
      </StatGrid>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-6">
          <div className="bg-white border border-[#EAEAEA] rounded-lg overflow-hidden">
            <div className="px-5 py-3 border-b border-[#EAEAEA] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-[13px] font-semibold">Quick start</h2>
                {activeSession && <LivePill />}
              </div>
            </div>
            <div className="p-5">
              {activeSession ? (
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[18px] font-semibold tracking-tight">{activeSession.subject}</div>
                    <div className="text-[12px] text-[#737373] mt-0.5">
                      {activeSession.room_name} · Started {formatTime(activeSession.start_time)} · {recordsCount} students marked
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setNav("live")} className="px-3 h-8 bg-[#171717] text-white text-[12px] rounded-md font-medium flex items-center gap-1.5">
                      Open <ArrowUpRight size={11} />
                    </button>
                    <button onClick={stopSession} className="px-3 h-8 border border-[#FCA5A5] bg-[#FEF2F2] text-[#DC2626] text-[12px] rounded-md font-medium">
                      End
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
                  <select value={selectedRoom} onChange={e => setSelectedRoom(e.target.value)}
                    className="h-9 px-3 border border-[#EAEAEA] rounded-md text-[13px] focus:outline-none focus:border-[#171717] focus:ring-2 focus:ring-[#F5F5F5]">
                    <option value="">Select classroom…</option>
                    {classrooms.map(c => <option key={c.id} value={c.id}>{c.room_name} — {c.year}</option>)}
                  </select>
                  <input type="text" value={subject} onChange={e => setSubject(e.target.value)}
                    placeholder="Subject" list="subjects-list"
                    className="h-9 px-3 border border-[#EAEAEA] rounded-md text-[13px] focus:outline-none focus:border-[#171717] focus:ring-2 focus:ring-[#F5F5F5]" />
                  <datalist id="subjects-list">{SUBJECTS.map(s => <option key={s} value={s} />)}</datalist>
                  <button onClick={startSession} disabled={sessionLoading || !selectedRoom || !subject.trim()}
                    className="h-9 px-4 bg-[#171717] hover:bg-black text-white text-[12px] rounded-md font-medium disabled:opacity-30 disabled:cursor-not-allowed">
                    {sessionLoading ? "Starting…" : "Start"}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white border border-[#EAEAEA] rounded-lg overflow-hidden">
            <div className="px-5 py-3 border-b border-[#EAEAEA] flex items-center justify-between">
              <h2 className="text-[13px] font-semibold">Recent sessions</h2>
              <button onClick={() => setNav("history")} className="text-[11px] text-[#737373] hover:text-[#171717]">
                View all ({pastSessions.length}) →
              </button>
            </div>
            {pastSessions.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <div className="text-[13px] text-[#737373]">No sessions yet</div>
                <div className="text-[11px] text-[#A3A3A3] mt-1">Start one above to begin</div>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="text-[10px] uppercase tracking-wider text-[#737373] font-medium">
                    <th className="text-left px-5 py-2 border-b border-[#EAEAEA]">Subject</th>
                    <th className="text-left px-5 py-2 border-b border-[#EAEAEA]">Room</th>
                    <th className="text-left px-5 py-2 border-b border-[#EAEAEA]">Date</th>
                    <th className="text-right px-5 py-2 border-b border-[#EAEAEA]">Students</th>
                    <th className="text-right px-5 py-2 border-b border-[#EAEAEA]">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pastSessions.slice(0, 6).map(s => (
                    <tr key={s.id}
                      onClick={() => { setActiveSession({ id: s.id, subject: s.subject, room_name: s.room_name, active: s.active, start_time: s.start_time }); setNav("live"); }}
                      className="hover:bg-[#FAFAFA] cursor-pointer border-b border-[#F5F5F5] last:border-0">
                      <td className="px-5 py-2.5 text-[13px] font-medium">{s.subject}</td>
                      <td className="px-5 py-2.5 text-[13px] text-[#737373] font-mono">{s.room_name}</td>
                      <td className="px-5 py-2.5 text-[13px] text-[#737373]">
                        {new Date(s.start_time).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </td>
                      <td className="px-5 py-2.5 text-[13px] text-right tabular-nums">{s.attendance_count}</td>
                      <td className="px-5 py-2.5 text-right">
                        {s.active ? <LivePill /> : <EndedPill />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-[#EAEAEA] rounded-lg p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[13px] font-semibold">Last 7 sessions</h2>
              <span className="text-[11px] text-[#737373]">Attendance</span>
            </div>
            {last7.length === 0 ? (
              <div className="text-[11px] text-[#A3A3A3] text-center py-6">No data</div>
            ) : (
              <div className="flex items-end gap-1.5 h-20">
                {last7.map((s, i) => {
                  const h = Math.max((s.attendance_count / sparkMax) * 100, 8);
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                      <div className="w-full bg-[#171717] rounded-sm transition-all hover:bg-[#22C55E]"
                        style={{ height: `${h}%` }} title={`${s.subject}: ${s.attendance_count}`} />
                      <div className="text-[9px] text-[#A3A3A3]">{new Date(s.start_time).getDate()}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#EAEAEA] rounded-lg p-5">
            <h2 className="text-[13px] font-semibold mb-3">Shortcuts</h2>
            <div className="space-y-1 text-[12px]">
              {[
                { label: "Start session", keys: ["S"] },
                { label: "Open timetable", keys: ["G", "T"] },
                { label: "Search students", keys: ["⌘", "K"] },
                { label: "End session", keys: ["⌘", "E"] },
              ].map(s => (
                <div key={s.label} className="flex items-center justify-between py-1">
                  <span className="text-[#525252]">{s.label}</span>
                  <div className="flex items-center gap-0.5">
                    {s.keys.map(k => (
                      <kbd key={k} className="px-1.5 py-0.5 bg-[#F5F5F5] border border-[#EAEAEA] rounded text-[10px] text-[#525252]">{k}</kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
