const STARS = [
  { top: '8%', left: '14%', size: 2, delay: '0s', dur: '3.8s' },
  { top: '16%', left: '72%', size: 2.5, delay: '0.7s', dur: '4.4s' },
  { top: '28%', left: '36%', size: 2, delay: '1.2s', dur: '3.6s' },
  { top: '22%', left: '88%', size: 2, delay: '0.3s', dur: '4.9s' },
  { top: '44%', left: '12%', size: 2.5, delay: '1.8s', dur: '4.1s' },
  { top: '52%', left: '64%', size: 2, delay: '0.9s', dur: '3.9s' },
  { top: '62%', left: '84%', size: 2.5, delay: '2.1s', dur: '4.6s' },
  { top: '38%', left: '54%', size: 1.5, delay: '1.4s', dur: '3.4s' },
  { top: '12%', left: '46%', size: 2, delay: '2.4s', dur: '4.3s' },
  { top: '70%', left: '26%', size: 2, delay: '0.5s', dur: '5.1s' },
];

export function AmbientBackdrop({ showGrid = true }) {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 overflow-hidden pointer-events-none z-0 select-none"
    >
      {/* Top-left drifting violet nebula */}
      <div
        className="absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full opacity-35 dark:opacity-30 blur-[110px]"
        style={{
          background: 'radial-gradient(circle, #7c3aed 0%, rgba(124, 58, 237, 0) 70%)',
          animation: 'av-drift-a 16s ease-in-out infinite',
        }}
      />

      {/* Mid-right magenta / indigo glow orb (echoing the reference scene) */}
      <div
        className="absolute top-[18%] -right-28 w-[440px] h-[440px] rounded-full opacity-20 dark:opacity-25 blur-[115px]"
        style={{
          background: 'radial-gradient(circle, #c026d3 0%, rgba(192, 38, 211, 0) 70%)',
          animation: 'av-drift-b 19s ease-in-out infinite',
        }}
      />

      {/* Lower soft cyan-indigo ambient aura */}
      <div
        className="absolute -bottom-36 left-1/3 w-[520px] h-[380px] rounded-full opacity-20 dark:opacity-22 blur-[120px]"
        style={{
          background: 'radial-gradient(circle, #6366f1 0%, rgba(99, 102, 241, 0) 72%)',
          animation: 'av-drift-a 22s ease-in-out infinite reverse',
        }}
      />

      {/* Twinkling starfield dots */}
      {STARS.map((s, idx) => (
        <span
          key={idx}
          className="absolute rounded-full bg-violet-300/75 dark:bg-violet-200/80"
          style={{
            top: s.top,
            left: s.left,
            width: s.size,
            height: s.size,
            animation: `av-twinkle ${s.dur} ease-in-out ${s.delay} infinite`,
          }}
        />
      ))}

      {/* Subtle animated perspective grid floor */}
      {showGrid && (
        <div className="absolute inset-x-0 bottom-0 h-[260px] overflow-hidden opacity-75">
          <div className="av-grid-floor w-full h-full" />
        </div>
      )}
    </div>
  );
}
