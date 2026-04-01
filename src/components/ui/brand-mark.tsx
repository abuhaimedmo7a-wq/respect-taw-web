import Image from "next/image";
import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
  priority?: boolean;
};

export function BrandMark({ className, priority = false }: BrandMarkProps) {
  return (
    <div className={cn("relative block h-12 w-12 shrink-0", className)}>
      <Image
        src="/assets/respect-taw-mark.png"
        alt="Respect Taw"
        fill
        priority={priority}
        className="object-contain"
        sizes="(max-width: 768px) 48px, 80px"
      />
    </div>
  );
}
