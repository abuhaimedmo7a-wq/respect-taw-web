import { PublicBackground } from "@/components/layout/public-background";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <PublicBackground />
      <main className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10">
        {children}
      </main>
    </div>
  );
}
