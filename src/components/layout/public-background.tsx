export function PublicBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_14%_16%,rgba(143,88,255,0.28),transparent_22%),radial-gradient(circle_at_86%_12%,rgba(255,88,199,0.16),transparent_18%),radial-gradient(circle_at_50%_78%,rgba(100,58,255,0.12),transparent_28%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.02),transparent_18%,transparent_82%,rgba(0,0,0,0.28))]" />
      <div className="absolute left-[-8%] top-[18%] h-[26rem] w-[26rem] rounded-full border border-white/6 bg-accent/10 blur-3xl" />
      <div className="absolute right-[-7%] top-[10%] h-[20rem] w-[20rem] rounded-full border border-white/6 bg-teal/8 blur-3xl" />
      <div className="absolute inset-x-0 top-0 h-[640px] hero-grid opacity-35" />
      <div className="absolute left-[12%] top-0 h-60 w-px bg-gradient-to-b from-accent/55 to-transparent" />
      <div className="absolute left-[50%] top-0 h-40 w-px -translate-x-1/2 bg-gradient-to-b from-white/24 to-transparent" />
      <div className="absolute right-[18%] top-0 h-56 w-px bg-gradient-to-b from-teal/44 to-transparent" />
      <div className="absolute inset-x-0 top-36 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="absolute inset-x-[8%] top-[34%] h-px rotate-[0.8deg] bg-gradient-to-r from-transparent via-white/6 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-72 bg-gradient-to-t from-[#040309] via-[#040309]/76 to-transparent" />
    </div>
  );
}
