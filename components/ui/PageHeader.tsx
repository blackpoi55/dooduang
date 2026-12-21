export default function PageHeader({ eyebrow, title, desc }: { eyebrow: string; title: string; desc?: string }) {
  return (
    <div className="text-center">
      <p className="font-cinzel text-xs tracking-[0.4em] text-gold-300/70">{eyebrow}</p>
      <h1 className="mt-2 font-charm text-5xl text-gold glow-text sm:text-6xl">{title}</h1>
      {desc && <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-violet-200/70">{desc}</p>}
    </div>
  );
}

export function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`glass gold-border rounded-3xl p-5 sm:p-7 ${className}`}>{children}</section>;
}

export function Stars({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <span className="tracking-[0.15em]" aria-label={`${value} จาก ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={i < value ? "text-gold-200" : "text-violet-300/25"}>
          ★
        </span>
      ))}
    </span>
  );
}
