import { CheckCircle, Clock, X } from "lucide-react";

export function LivePill({ size = "sm" }: { size?: "sm" | "md" }) {
  return (
    <span className={[
      "inline-flex items-center gap-1.5",
      size === "md"
        ? "px-2 py-0.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-full text-[11px] text-[#15803D] font-medium"
        : "text-[11px] text-[#22C55E] font-medium",
    ].join(" ")}>
      <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] animate-pulse" />
      {size === "md" ? "LIVE" : "Live"}
    </span>
  );
}

export function EndedPill() {
  return <span className="text-[11px] text-[#A3A3A3]">Ended</span>;
}

export function AttendanceStatusPill({ status, markedBy }: { status: string; markedBy?: string }) {
  const isOverride = markedBy === "professor";

  if (status === "present") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-[#22C55E] font-medium">
        <CheckCircle size={10} strokeWidth={2.5} />
        Present
        {isOverride && <span className="text-[#A3A3A3] font-normal">(manual)</span>}
      </span>
    );
  }

  if (status === "late") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-[#CA8A04] font-medium">
        <Clock size={10} strokeWidth={2.5} />
        Late
        {isOverride && <span className="text-[#A3A3A3] font-normal">(manual)</span>}
      </span>
    );
  }

  if (status === "excused") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-[#6366F1] font-medium">
        <CheckCircle size={10} strokeWidth={2.5} />
        Excused
      </span>
    );
  }

  if (status === "absent") {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-[#DC2626] font-medium">
        <X size={10} strokeWidth={2.5} />
        Absent
      </span>
    );
  }

  return <span className="text-[11px] text-[#A3A3A3]">—</span>;
}

// Keep PresentPill as alias for backward compat
export function PresentPill() {
  return <AttendanceStatusPill status="present" />;
}