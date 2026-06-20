// src/components/dashboard/TimetableModal.tsx
"use client";
import { X } from "lucide-react";
import { SUBJECTS, type Classroom, type GridData } from "@/lib/dashboard";

type Props = {
  modal: { date: string; slot: string; day: string };
  mSubject: string;
  setMSubject: (s: string) => void;
  mRoomId: string;
  setMRoomId: (s: string) => void;
  mSaving: boolean;
  classrooms: Classroom[];
  grid: GridData;
  saveCell: () => void;
  closeModal: () => void;
};

export function TimetableModal({
  modal, mSubject, setMSubject, mRoomId, setMRoomId, mSaving, classrooms, grid, saveCell, closeModal,
}: Props) {
  return (
    <div className="fixed inset-0 bg-[#171717]/40 flex items-center justify-center z-50" onClick={closeModal}>
      <div className="bg-white rounded-lg w-[400px] border border-[#EAEAEA]" onClick={e => e.stopPropagation()} style={{ boxShadow: "0 10px 40px rgba(0,0,0,0.1)" }}>
        <div className="px-5 py-4 border-b border-[#EAEAEA] flex items-center justify-between">
          <div>
            <div className="text-[14px] font-semibold">{modal.day}</div>
            <div className="text-[11px] text-[#737373] mt-0.5">
              {new Date(modal.date + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · {modal.slot}
            </div>
          </div>
          <button onClick={closeModal} className="text-[#737373] hover:text-[#171717] p-1">
            <X size={14} />
          </button>
        </div>
        <div className="p-5 space-y-3">
          <div>
            <label className="block text-[11px] font-medium text-[#525252] mb-1.5">Subject</label>
            <input type="text" value={mSubject} onChange={e => setMSubject(e.target.value)}
              placeholder="Type or select…" autoFocus list="subjects-list"
              className="w-full h-9 px-3 border border-[#EAEAEA] rounded-md text-[13px] focus:outline-none focus:border-[#171717] focus:ring-2 focus:ring-[#F5F5F5]" />
            <datalist id="subjects-list">{SUBJECTS.map(s => <option key={s} value={s} />)}</datalist>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[#525252] mb-1.5">Classroom</label>
            <select value={mRoomId} onChange={e => setMRoomId(e.target.value)}
              className="w-full h-9 px-3 border border-[#EAEAEA] rounded-md text-[13px] focus:outline-none focus:border-[#171717] focus:ring-2 focus:ring-[#F5F5F5]">
              {classrooms.map(c => <option key={c.id} value={c.id}>{c.room_name}</option>)}
            </select>
          </div>
        </div>
        <div className="px-5 py-3 border-t border-[#EAEAEA] flex items-center justify-between gap-2 bg-[#FAFAFA]">
          <span className="text-[10px] text-[#A3A3A3]">↵ to save · esc to cancel</span>
          <div className="flex gap-2">
            <button onClick={closeModal}
              className="h-8 px-3 border border-[#EAEAEA] bg-white rounded-md text-[12px] font-medium hover:bg-[#F5F5F5]">
              Cancel
            </button>
            <button onClick={saveCell} disabled={!mSubject.trim() || mSaving}
              className="h-8 px-3 bg-[#171717] hover:bg-black text-white rounded-md text-[12px] font-medium disabled:opacity-30">
              {mSaving ? "Saving…" : grid[modal.date]?.[modal.slot] ? "Update" : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
