import { cn } from '../../utils/format';

/**
 * Animated liquid-purple AI orb mascot with blinking expressive eyes.
 * Pure CSS/SVG GPU-composited animations, zero heavy canvas loops.
 */
export function AiOrb({ size = 'md', thinking = false, float = true, className }) {
  const dims = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-14 h-14',
    lg: 'w-24 h-24',
  };

  const eyeSizes = {
    xs: { w: 2.5, h: 4.5, gap: 3.5 },
    sm: { w: 3.5, h: 6, gap: 4.5 },
    md: { w: 5.5, h: 10, gap: 8 },
    lg: { w: 9.5, h: 17, gap: 14 },
  };

  const eye = eyeSizes[size] || eyeSizes.md;

  return (
    <div
      className={cn(
        'relative inline-flex items-center justify-center shrink-0 select-none',
        dims[size] || dims.md,
        float && 'av-orb-float',
        thinking && 'av-orb-thinking',
        className
      )}
      aria-hidden="true"
    >
      {/* Outer luminous aura */}
      <div
        className="absolute -inset-[22%] rounded-full blur-md opacity-70"
        style={{
          background:
            'radial-gradient(circle, rgba(167, 139, 250, 0.72) 0%, rgba(124, 58, 237, 0.35) 52%, transparent 78%)',
        }}
      />

      {/* Morphing translucent outer shell 1 */}
      <div
        className="av-orb-shell-1 absolute inset-0 opacity-75"
        style={{
          background:
            'linear-gradient(135deg, rgba(196, 181, 253, 0.9) 0%, rgba(124, 58, 237, 0.85) 55%, rgba(99, 102, 241, 0.75) 100%)',
          boxShadow: 'inset 0 0 12px rgba(255, 255, 255, 0.45)',
        }}
      />

      {/* Morphing translucent shell 2 */}
      <div
        className="av-orb-shell-2 absolute inset-[6%] opacity-70"
        style={{
          background:
            'linear-gradient(225deg, rgba(125, 211, 252, 0.5) 0%, rgba(139, 92, 246, 0.85) 48%, rgba(192, 132, 252, 0.85) 100%)',
        }}
      />

      {/* Inner glossy core */}
      <div
        className="absolute inset-[13%] rounded-full"
        style={{
          background:
            'radial-gradient(circle at 35% 28%, rgba(233, 213, 255, 0.95) 0%, rgba(139, 92, 246, 0.92) 48%, rgba(76, 29, 149, 0.95) 100%)',
          boxShadow: 'inset 0 2px 6px rgba(255, 255, 255, 0.45)',
        }}
      />

      {/* Expressive blinking eyes */}
      <div
        className="av-eye-blink relative z-10 flex items-center justify-center"
        style={{ gap: eye.gap, transform: 'translateY(-4%)' }}
      >
        <span
          className="rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
          style={{ width: eye.w, height: eye.h, borderRadius: '50% 50% 42% 42%' }}
        />
        <span
          className="rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
          style={{ width: eye.w, height: eye.h, borderRadius: '50% 50% 42% 42%' }}
        />
      </div>
    </div>
  );
}
