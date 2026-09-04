export function GridBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="animated-grid absolute inset-0 opacity-50" />
      <div className="absolute inset-x-0 top-0 h-80 bg-[radial-gradient(circle_at_top,oklch(0.58_0.2_264/0.18),transparent_65%)]" />
      <div className="orb-float absolute left-[12%] top-24 size-48 rounded-full bg-primary/10 blur-3xl" />
      <div className="orb-float-delayed absolute bottom-20 right-[8%] size-64 rounded-full bg-violet-500/10 blur-3xl" />
    </div>
  )
}
