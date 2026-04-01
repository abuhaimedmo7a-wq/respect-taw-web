import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variantStyles: Record<Variant, string> = {
  primary:
    "bg-[linear-gradient(135deg,#7d4fff_0%,#9f67ff_48%,#ff58c7_100%)] text-white shadow-[0_20px_44px_rgba(125,79,255,0.34)] hover:-translate-y-0.5",
  secondary:
    "border border-white/10 bg-white/[0.05] text-white hover:border-accent/30 hover:bg-white/[0.09]",
  ghost:
    "text-white/72 hover:bg-white/[0.06] hover:text-white",
  danger:
    "border border-red-500/20 bg-red-500/10 text-red-100 hover:border-red-400/40 hover:bg-red-500/20",
};

export function buttonStyles(variant: Variant = "primary") {
  return cn(
    "inline-flex h-12 items-center justify-center gap-2 rounded-2xl px-5 text-sm font-semibold transition duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 disabled:pointer-events-none disabled:opacity-60",
    variantStyles[variant],
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: ButtonProps) {
  return <button className={cn(buttonStyles(variant), className)} type={type} {...props} />;
}
