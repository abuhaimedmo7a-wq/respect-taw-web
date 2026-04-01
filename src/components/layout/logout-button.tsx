"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LogoutButtonProps = {
  variant?: "primary" | "secondary" | "ghost" | "nav";
};

export function LogoutButton({ variant = "ghost" }: LogoutButtonProps) {
  if (variant === "nav") {
    return (
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/" })}
        className={cn(
          "inline-flex items-center gap-2 text-lg font-semibold text-white/74 transition hover:text-white",
        )}
      >
        <LogOut className="h-4 w-4" />
        تسجيل الخروج
      </button>
    );
  }

  return (
    <Button
      variant={variant}
      onClick={() => signOut({ callbackUrl: "/" })}
      className="h-10 px-4"
    >
      <LogOut className="h-4 w-4" />
      تسجيل الخروج
    </Button>
  );
}
