import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "right" | "center";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "right",
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn("space-y-4", align === "center" && "mx-auto max-w-3xl text-center", className)}>
      {eyebrow ? (
        <span className="glass-strip inline-flex px-4 py-1.5 text-xs font-bold tracking-[0.18em] text-accent-strong">
          {eyebrow}
        </span>
      ) : null}
      <h2 className="headline-display text-3xl font-bold leading-[1.16] text-white sm:text-4xl lg:text-[2.8rem]">
        {title}
      </h2>
      {description ? <p className="muted-copy max-w-3xl text-base sm:text-lg">{description}</p> : null}
    </div>
  );
}
