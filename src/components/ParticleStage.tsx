import React from 'react';
import { AnimatePresence, motion } from 'motion/react';

export type BurstKind = 'love' | 'petals' | 'teardrop' | 'sparkle';

export interface ParticleItem {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  rotate: number;
  scale: number;
  kind: BurstKind;
  color: string;
  duration: number;
}

interface ParticleStageProps {
  particles: ParticleItem[];
  ambientActive?: boolean;
}

// Pure CSS-animated ambient petals (zero JS animation-frame overhead on mobile)
const AMBIENT_PETALS = [
  { id: 'p1', left: '10%', delay: '0s', duration: '12s', size: 11 },
  { id: 'p2', left: '34%', delay: '3.2s', duration: '14s', size: 10 },
  { id: 'p3', left: '64%', delay: '1.5s', duration: '11.5s', size: 12 },
  { id: 'p4', left: '86%', delay: '4.8s', duration: '13.5s', size: 11 },
];

export function ParticleStage({ particles, ambientActive = true }: ParticleStageProps) {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {ambientActive &&
        AMBIENT_PETALS.map((petal) => (
          <div
            key={petal.id}
            className="animate-petal-fall absolute -top-6 opacity-0"
            style={
              {
                left: petal.left,
                '--petal-dur': petal.duration,
                '--petal-delay': petal.delay,
              } as React.CSSProperties
            }
          >
            <svg
              width={petal.size}
              height={petal.size * 1.25}
              viewBox="0 0 16 20"
              fill="none"
            >
              <path
                d="M8 0C12.5 4.2 15.5 9.2 14.2 14.5C13.2 18.2 10.5 20 8 20C5.5 20 2.8 18.2 1.8 14.5C0.5 9.2 3.5 4.2 8 0Z"
                fill="#D4B8FF"
                fillOpacity="0.68"
              />
            </svg>
          </div>
        ))}

      <AnimatePresence>
        {particles.map((item) => (
          <motion.div
            key={item.id}
            className="absolute"
            style={{ left: item.x, top: item.y }}
            initial={{ opacity: 0, scale: 0.3, x: 0, y: 0, rotate: 0 }}
            animate={{
              opacity: [0, 1, 1, 0],
              scale: [0.35, item.scale * 1.1, item.scale, item.scale * 0.55],
              x: item.dx,
              y: item.dy,
              rotate: item.rotate,
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: item.duration,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {item.kind === 'love' && (
              <svg width="22" height="22" viewBox="0 0 24 24" fill={item.color}>
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            )}
            {item.kind === 'petals' && (
              <svg width="16" height="20" viewBox="0 0 16 20" fill={item.color}>
                <path d="M8 0C12.5 4.2 15.5 9.2 14.2 14.5C13.2 18.2 10.5 20 8 20C5.5 20 2.8 18.2 1.8 14.5C0.5 9.2 3.5 4.2 8 0Z" />
              </svg>
            )}
            {item.kind === 'teardrop' && (
              <svg width="16" height="22" viewBox="0 0 18 24" fill={item.color}>
                <path d="M9 1C9 1 17 10.8 17 15.6C17 20 13.4 23 9 23C4.6 23 1 20 1 15.6C1 10.8 9 1 9 1Z" />
                <ellipse cx="6.2" cy="14.5" rx="1.6" ry="2.8" fill="#FFFFFF" fillOpacity="0.65" />
              </svg>
            )}
            {item.kind === 'sparkle' && (
              <svg width="18" height="18" viewBox="0 0 24 24" fill={item.color}>
                <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" />
              </svg>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

let particleSeq = 1;

export function createBurstParticles(
  originX: number,
  originY: number,
  kind: BurstKind,
  count = 12
): ParticleItem[] {
  const palettes: Record<BurstKind, string[]> = {
    love: ['#8B5CF6', '#C93B88', '#A78BFA', '#EC4899'],
    petals: ['#D8B4FE', '#E9D5FF', '#F5B8E1', '#C084FC'],
    teardrop: ['#7C8CC4', '#A5B4FC', '#C7D2FE'],
    sparkle: ['#A855F7', '#F0ABFC', '#E9D5FF', '#F59E0B'],
  };
  const colors = palettes[kind];

  return Array.from({ length: count }).map((_, i) => {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const distance =
      kind === 'teardrop'
        ? 40 + Math.random() * 55
        : 55 + Math.random() * 95;

    const dx = Math.cos(angle) * distance;
    const dy =
      kind === 'teardrop'
        ? Math.abs(Math.sin(angle)) * 80 + 30
        : Math.sin(angle) * distance - 48;

    return {
      id: particleSeq++,
      x: originX,
      y: originY,
      dx,
      dy,
      rotate: (Math.random() - 0.5) * 160,
      scale: 0.72 + Math.random() * 0.55,
      kind,
      color: colors[i % colors.length],
      duration: 0.8 + Math.random() * 0.45,
    };
  });
}
