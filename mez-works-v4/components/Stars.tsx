export default function Stars({ value, label }: { value: number; label?: string }) {
  const pct = Math.max(0, Math.min(5, value)) * 20;
  return (
    <span className="relative inline-block whitespace-nowrap text-base leading-none text-slate-300" role="img" aria-label={label ?? `${value.toFixed(1)} / 5`}>
      ★★★★★
      <span className="absolute inset-y-0 left-0 overflow-hidden text-amber-400" style={{ width: `${pct}%` }} aria-hidden="true">
        ★★★★★
      </span>
    </span>
  );
}
