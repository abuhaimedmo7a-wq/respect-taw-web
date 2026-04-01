type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="chrome-card flex min-h-64 flex-col items-center justify-center gap-4 px-6 py-10 text-center">
      <span className="glass-strip inline-flex px-4 py-1 text-xs font-bold tracking-[0.16em] text-accent-strong">
        لا توجد عناصر حاليًا
      </span>
      <h3 className="headline-display text-2xl font-bold text-white">{title}</h3>
      <p className="max-w-2xl text-sm leading-7 text-white/60">{description}</p>
    </div>
  );
}
