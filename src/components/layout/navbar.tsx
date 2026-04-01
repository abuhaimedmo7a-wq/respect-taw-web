"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LockKeyhole, Menu, ShieldCheck, UserPlus, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BrandMark } from "@/components/ui/brand-mark";
import { buttonStyles } from "@/components/ui/button";
import type { Role } from "@/generated/prisma/client";
import { cn } from "@/lib/utils";
import { LogoutButton } from "./logout-button";

type NavbarProps = {
  serverName: string;
  brandArabic: string;
  discordUrl?: string | null;
  user:
    | {
        username: string;
        role: Role;
      }
    | null;
};

type NavItem = {
  href: string;
  label: string;
  external?: boolean;
};

const memberLinks: NavItem[] = [
  { href: "/", label: "الرئيسية" },
  { href: "/rules", label: "القوانين" },
  { href: "/streamers", label: "صناع المحتوى" },
  { href: "/profile", label: "الملف الشخصي" },
];

export function Navbar({ serverName, brandArabic, discordUrl, user }: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  const links: NavItem[] = user
    ? [
        ...memberLinks,
        ...(isAdmin ? [{ href: "/dashboard", label: "لوحة التحكم" }] : []),
        ...(discordUrl ? [{ href: discordUrl, label: "الديسكورد", external: true }] : []),
      ]
    : [];

  return (
    <header className="sticky top-0 z-50 border-b border-white/6 bg-[rgba(8,6,14,0.62)] backdrop-blur-xl">
      <div className="container-shell">
        <div className="flex h-20 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/6 text-white lg:hidden"
              onClick={() => setOpen((value) => !value)}
              aria-label="فتح القائمة"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <div className="hidden items-center gap-3 lg:flex">
              {user ? (
                <>
                  <LogoutButton variant="nav" />
                  <Link
                    href="/profile"
                    className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/78 transition hover:border-accent/30 hover:bg-white/[0.08] hover:text-white"
                  >
                    <ShieldCheck className="h-4 w-4 text-accent-strong" />
                    {user.username}
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" className={buttonStyles("ghost")}>
                    <LockKeyhole className="h-4 w-4" />
                    تسجيل الدخول
                  </Link>
                  <Link href="/register" className={buttonStyles("primary")}>
                    <UserPlus className="h-4 w-4" />
                    إنشاء حساب
                  </Link>
                </>
              )}
            </div>
          </div>

          {links.length > 0 ? (
            <nav className="hidden items-center gap-10 lg:flex">
              {links.map((link) =>
                link.external ? (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-lg font-semibold text-white/74 transition hover:text-white"
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "text-lg font-semibold transition",
                      pathname === link.href ? "text-accent" : "text-white/74 hover:text-white",
                    )}
                  >
                    {link.label}
                  </Link>
                ),
              )}
            </nav>
          ) : (
            <div className="hidden text-sm font-semibold text-white/62 lg:block">البوابة الرسمية للمجتمع</div>
          )}

          <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
            <div className="space-y-0.5 text-left">
              <div className="headline-display text-lg font-bold text-white">{serverName}</div>
              <div className="text-sm text-white/48">{brandArabic}</div>
            </div>
            <BrandMark priority className="h-14 w-14" />
          </Link>
        </div>

        <AnimatePresence>
          {open ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-white/8 py-4 lg:hidden"
            >
              <div className="flex flex-col gap-3">
                {links.length > 0 ? (
                  links.map((link) =>
                    link.external ? (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-2xl bg-white/[0.04] px-4 py-3 text-sm font-semibold text-white/74 transition hover:bg-white/8 hover:text-white"
                        onClick={() => setOpen(false)}
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "rounded-2xl px-4 py-3 text-sm font-semibold transition",
                          pathname === link.href
                            ? "bg-white text-black"
                            : "bg-white/[0.04] text-white/74 hover:bg-white/8 hover:text-white",
                        )}
                      >
                        {link.label}
                      </Link>
                    ),
                  )
                ) : (
                  <div className="rounded-2xl border border-accent/18 bg-accent/10 px-4 py-4 text-sm leading-7 text-white/74">
                    المحتوى الداخلي لا يظهر إلا بعد تسجيل الدخول أو إنشاء حساب.
                  </div>
                )}

                {user ? (
                  <div className="space-y-3">
                    <Link
                      href="/profile"
                      onClick={() => setOpen(false)}
                      className="block rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/78 transition hover:border-accent/30 hover:bg-white/[0.08] hover:text-white"
                    >
                      الحساب الحالي: {user.username}
                    </Link>
                    <LogoutButton variant="secondary" />
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link href="/login" className={buttonStyles("secondary")} onClick={() => setOpen(false)}>
                      تسجيل الدخول
                    </Link>
                    <Link href="/register" className={buttonStyles("primary")} onClick={() => setOpen(false)}>
                      إنشاء حساب
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
