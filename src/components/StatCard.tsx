// src/components/dashboard/StatCard.tsx
type Props = {
  label: string;
  value: number | string;
  sub: string;
  delta?: string | null;
};

export function StatCard({ label, value, sub, delta }: Props) {
  return (
    <div className="bg-white px-5 py-4">
      <div className="text-[11px] text-[#737373] font-medium mb-1.5">{label}</div>
      <div className="flex items-baseline gap-2">
        <div className="text-[26px] font-semibold tracking-tight leading-none">{value}</div>
        {delta && <div className="text-[11px] text-[#22C55E] font-medium">{delta}</div>}
      </div>
      <div className="text-[11px] text-[#A3A3A3] mt-1">{sub}</div>
    </div>
  );
}

export function StatGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-4 gap-px bg-[#EAEAEA] border border-[#EAEAEA] rounded-lg overflow-hidden mb-8">
      {children}
    </div>
  );
}
