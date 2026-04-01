import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type DashboardHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  aside?: ReactNode;
  className?: string;
};

export function DashboardHeader({
  eyebrow,
  title,
  description,
  aside,
  className,
}: DashboardHeaderProps) {
  return (
    <section className={cn("dashboard-panel relative overflow-hidden p-6 sm:p-8", className)}>
      <div className="dashboard-mesh pointer-events-none absolute inset-x-0 top-0 h-36 opacity-30" />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <span className="dashboard-chip">{eyebrow}</span>
          <div className="space-y-2">
            <h1 className="headline-display text-3xl font-bold text-white sm:text-4xl">{title}</h1>
            <p className="max-w-3xl text-sm leading-8 text-white/62">{description}</p>
          </div>
        </div>

        {aside ? <div className="shrink-0">{aside}</div> : null}
      </div>
    </section>
  );
}

type DashboardSectionProps = {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
};

export function DashboardSection({
  title,
  description,
  children,
  className,
}: DashboardSectionProps) {
  return (
    <section className={cn("dashboard-panel p-6 sm:p-7", className)}>
      <div className="mb-5">
        <h2 className="text-2xl font-bold text-white">{title}</h2>
        {description ? <p className="mt-2 text-sm leading-7 text-white/58">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

type DashboardMessageProps = {
  type: "error" | "success";
  text: string;
  className?: string;
};

export function DashboardMessage({ type, text, className }: DashboardMessageProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border px-4 py-3 text-sm",
        type === "error"
          ? "border-red-500/25 bg-red-500/10 text-red-100"
          : "border-teal/20 bg-teal/10 text-teal",
        className,
      )}
    >
      {text}
    </div>
  );
}
