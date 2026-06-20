// src/components/dashboard/TimetableTab.tsx
"use client";
import { DAYS, fmtHeader, FULL_DAYS, GridData, SLOTS, toStr, YEARS } from "@/lib/dashboard";
import { ChevronLeft, ChevronRight, RefreshCw, Plus, X } from "lucide-react";


type Props = {
  ttYear: string;
  setTtYear: (s: string) => void;
  weekMonday: Date;
  weekDates: Date[];
  prevWeek: () => void;
  nextWeek: () => void;
  goToday: () => void;
  isThisWeek: boolean;
  copyFrom: string;
  setCopyFrom: (s: string) => void;
  copyTo: string;
  setCopyTo: (s: string) => void;
  copyLoading: boolean;
  copyMsg: string;
  copyWeek: () => void;
  grid: GridData;
  gridLoading: boolean;
  todayStr: string;
  openModal: (date: string, slot: string, day: string) => void;
  deleteCell: (date: string, slot: string) => void;
};

export function TimetableTab({
  ttYear, setTtYear, weekDates, prevWeek, nextWeek, goToday, isThisWeek,
  copyFrom, setCopyFrom, copyTo, setCopyTo, copyLoading, copyMsg, copyWeek,
  grid, gridLoading, todayStr, openModal, deleteCell,
}: Props) {
  return (
    <>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight leading-tight">Timetable</h1>
          <p className="text-[13px] text-[#737373] mt-0.5">Weekly class schedule</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <select value={ttYear} onChange={e => setTtYear(e.target.value)}
          className="h-8 px-3 border border-[#EAEAEA] rounded-md text-[12px] font-medium focus:outline-none focus:border-[#171717] bg-white">
          {YEARS.map(y => <option key={y}>{y}</option>)}
        </select>

        <div className="flex items-center bg-white border border-[#EAEAEA] rounded-md h-8">
          <button onClick={prevWeek} className="px-2 h-full hover:bg-[#F5F5F5] rounded-l-md"><ChevronLeft size={13} /></button>
          <span className="px-3 text-[12px] font-medium border-x border-[#EAEAEA] h-full flex items-center">
            {fmtHeader(weekDates[0])} – {fmtHeader(weekDates[5])}
          </span>
          <button onClick={nextWeek} className="px-2 h-full hover:bg-[#F5F5F5] rounded-r-md"><ChevronRight size={13} /></button>
        </div>

        {!isThisWeek && (
          <button onClick={goToday} className="h-8 px-3 border border-[#EAEAEA] text-[12px] font-medium hover:bg-[#F5F5F5] rounded-md bg-white">
            This week
          </button>
        )}

        <div className="ml-auto flex items-center gap-1.5 bg-white border border-[#EAEAEA] rounded-md p-1 h-8">
          <span className="text-[11px] text-[#737373] px-2">Copy</span>
          <input type="date" value={copyFrom} onChange={e => setCopyFrom(e.target.value)}
            className="border-0 px-1 text-[11px] focus:outline-none w-28" />
          <span className="text-[#D4D4D4] text-[11px]">→</span>
          <input type="date" value={copyTo} onChange={e => setCopyTo(e.target.value)}
            className="border-0 px-1 text-[11px] focus:outline-none w-28" />
          <button onClick={copyWeek} disabled={!copyFrom || !copyTo || copyLoading}
            className="bg-[#171717] text-white rounded px-2 h-6 text-[11px] font-medium hover:bg-black disabled:opacity-30">
            {copyLoading ? "…" : "Go"}
          </button>
        </div>
        {copyMsg && <span className="text-[#22C55E] text-[11px] font-medium">✓ {copyMsg}</span>}
      </div>

      <div className="bg-white border border-[#EAEAEA] rounded-lg overflow-hidden">
        {gridLoading ? (
          <div className="flex items-center justify-center py-20">
            <RefreshCw size={16} className="animate-spin text-[#A3A3A3]" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse" style={{ minWidth: "900px" }}>
              <thead>
                <tr>
                  <th className="px-3 py-2 text-left text-[10px] uppercase tracking-wider text-[#737373] font-medium border-b border-[#EAEAEA] w-16">Time</th>
                  {weekDates.map((d, i) => {
                    const ds = toStr(d);
                    const isToday = ds === todayStr;
                    return (
                      <th key={ds} className={["px-2 py-2 text-center border-b border-[#EAEAEA] border-l border-[#F5F5F5]", isToday ? "bg-[#FAFAFA]" : ""].join(" ")}>
                        <div className={["text-[10px] uppercase font-medium tracking-wider", isToday ? "text-[#171717]" : "text-[#737373]"].join(" ")}>
                          {DAYS[i]}
                        </div>
                        <div className={["text-[13px] font-semibold mt-0.5 tabular-nums", isToday ? "text-[#171717]" : "text-[#525252]"].join(" ")}>
                          {d.getDate()}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {SLOTS
                .map(slot => (
                  <tr key={slot}>
                    <td className="px-3 py-1.5 text-[11px] font-medium text-[#737373] tabular-nums whitespace-nowrap border-b border-[#F5F5F5]">{slot}</td>
                    {weekDates.map((d, di) => {
                      const ds = toStr(d);
                      const entry = grid[ds]?.[slot];
                      const isToday = ds === todayStr;
                      return (
                        <td key={ds} className={["px-1 py-1 border-b border-[#F5F5F5] border-l border-[#F5F5F5]", isToday ? "bg-[#FAFAFA]" : ""].join(" ")}>
                          {entry ? (
                            <div onClick={() => openModal(ds, slot, FULL_DAYS[di])}
                              className="group relative bg-white border border-[#171717] rounded-md px-2 py-1.5 cursor-pointer hover:shadow-sm transition-shadow">
                              <span onClick={e => { e.stopPropagation(); deleteCell(ds, slot); }}
                                className="absolute top-0.5 right-0.5 opacity-0 group-hover:opacity-100 transition-opacity text-[#A3A3A3] hover:text-[#DC2626] p-0.5 cursor-pointer">
                                <X size={9} />
                              </span>
                              <p className="text-[11px] font-medium leading-tight pr-2 truncate">{entry.subject}</p>
                              <p className="text-[10px] text-[#737373] mt-0.5 font-mono">{entry.room_name}</p>
                            </div>
                          ) : (
                            <button onClick={() => openModal(ds, slot, FULL_DAYS[di])}
                              className="w-full h-8 rounded-md border border-dashed border-[#EAEAEA] text-[#D4D4D4] hover:border-[#A3A3A3] hover:text-[#737373] transition-colors flex items-center justify-center">
                              <Plus size={10} />
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
