"use client";
import { useState, useEffect } from "react";
import { X, Search, Check, Clock, UserX } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { EligibleStudent } from "./types";
import { initials } from "@/lib/dashboard";


type Props = {
  sessionId: string;
  onClose: () => void;
  onMarked: () => void;
};

export function OverrideModal({ sessionId, onClose, onMarked }: Props) {
  const [students, setStudents] = useState<EligibleStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    fetch();
  }, []);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await apiFetch(`/sessions/${sessionId}/students`);
      const data = await res.json();
      if (res.ok) setStudents(data.students ?? []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const override = async (studentId: string, status: string) => {
    setUpdating(studentId);
    try {
      await apiFetch(`/sessions/${sessionId}/override`, {
        method: "POST",
        body: JSON.stringify({ student_id: studentId, status }),
      });
      await fetch();
      onMarked();
    } catch (e: any) { alert(e.message); }
    finally { setUpdating(null); }
  };

  const remove = async (studentId: string) => {
    if (!confirm("Remove this attendance mark?")) return;
    setUpdating(studentId);
    try {
      await apiFetch(`/sessions/${sessionId}/attendance/${studentId}`, { method: "DELETE" });
      await fetch();
      onMarked();
    } catch (e: any) { alert(e.message); }
    finally { setUpdating(null); }
  };

  const filtered = students.filter(s =>
    !query ||
    s.name.toLowerCase().includes(query.toLowerCase()) ||
    s.roll_number.toLowerCase().includes(query.toLowerCase())
  );

  const markedCount = students.filter(s => s.marked).length;

  return (
    <div className="fixed inset-0 bg-[#171717]/40 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-lg w-[640px] max-h-[80vh] flex flex-col border border-[#EAEAEA]"
        onClick={e => e.stopPropagation()}
        style={{ boxShadow: "0 10px 40px rgba(0,0,0,0.1)" }}>

        <div className="px-5 py-4 border-b border-[#EAEAEA] flex items-center justify-between">
          <div>
            <div className="text-[14px] font-semibold">Manual attendance override</div>
            <div className="text-[11px] text-[#737373] mt-0.5">
              {markedCount} of {students.length} students marked
            </div>
          </div>
          <button onClick={onClose} className="text-[#737373] hover:text-[#171717] p-1">
            <X size={14} />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-[#EAEAEA]">
          <div className="relative">
            <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#A3A3A3]" />
            <input value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Search name or roll number…" autoFocus
              className="w-full pl-7 pr-2 h-8 text-[12px] border border-[#EAEAEA] rounded-md focus:outline-none focus:border-[#171717] focus:ring-2 focus:ring-[#F5F5F5]" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="text-center py-8 text-[12px] text-[#737373]">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8 text-[12px] text-[#737373]">No students found</div>
          ) : (
            <table className="w-full">
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id} className="border-b border-[#F5F5F5] last:border-0">
                    <td className="px-5 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-6 h-6 rounded bg-[#F5F5F5] border border-[#EAEAEA] text-[#525252] flex items-center justify-center text-[10px] font-medium">
                          {initials(s.name)}
                        </div>
                        <div>
                          <div className="text-[13px] font-medium">{s.name}</div>
                          <div className="text-[10px] text-[#737373] font-mono">{s.roll_number} · {s.department}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-[11px]">
                      {s.marked ? (
                        <span className={[
                          "inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium",
                          s.status === "present" ? "bg-[#F0FDF4] text-[#15803D]" :
                          s.status === "late" ? "bg-[#FEF9C3] text-[#854D0E]" :
                          s.status === "excused" ? "bg-[#EEF2FF] text-[#4338CA]" :
                          "bg-[#FEF2F2] text-[#991B1B]",
                        ].join(" ")}>
                          {s.status}
                          {s.marked_by === "professor" && <span className="opacity-60">(manual)</span>}
                        </span>
                      ) : (
                        <span className="text-[#A3A3A3]">Not marked</span>
                      )}
                    </td>
                    <td className="px-5 py-2.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button onClick={() => override(s.id, "present")}
                          disabled={updating === s.id}
                          className="h-7 px-2 border border-[#EAEAEA] rounded text-[11px] hover:bg-[#F0FDF4] hover:border-[#BBF7D0] hover:text-[#15803D] disabled:opacity-30"
                          title="Mark Present">
                          <Check size={11} />
                        </button>
                        <button onClick={() => override(s.id, "late")}
                          disabled={updating === s.id}
                          className="h-7 px-2 border border-[#EAEAEA] rounded text-[11px] hover:bg-[#FEF9C3] hover:border-[#FDE68A] hover:text-[#854D0E] disabled:opacity-30"
                          title="Mark Late">
                          <Clock size={11} />
                        </button>
                        <button onClick={() => override(s.id, "excused")}
                          disabled={updating === s.id}
                          className="h-7 px-2 border border-[#EAEAEA] rounded text-[11px] hover:bg-[#EEF2FF] hover:border-[#C7D2FE] hover:text-[#4338CA] disabled:opacity-30"
                          title="Mark Excused">
                          E
                        </button>
                        {s.marked && (
                          <button onClick={() => remove(s.id)}
                            disabled={updating === s.id}
                            className="h-7 px-2 border border-[#EAEAEA] rounded text-[11px] hover:bg-[#FEF2F2] hover:border-[#FCA5A5] hover:text-[#991B1B] disabled:opacity-30"
                            title="Remove">
                            <UserX size={11} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="px-5 py-3 border-t border-[#EAEAEA] bg-[#FAFAFA] flex items-center justify-between">
          <span className="text-[10px] text-[#A3A3A3]">All changes are logged · esc to close</span>
          <button onClick={onClose}
            className="h-8 px-3 border border-[#EAEAEA] bg-white rounded-md text-[12px] font-medium hover:bg-[#F5F5F5]">
            Done
          </button>
        </div>
      </div>
    </div>
  );
}