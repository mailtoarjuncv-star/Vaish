import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useAnimationControls } from 'motion/react';
import {
  LiveOverlayEffect,
  SCENE_IMAGES,
  SceneKey,
} from '../data/morningData';
import { BurstKind } from './ParticleStage';
import { morningAudio } from '../audio/morningAudio';

interface AnimatedSceneFrameProps {
  scene: SceneKey;
  alt: string;
  tapLines?: string[];
  mood?: 'happy' | 'sleepy' | 'pout' | 'celebrate';
  liveEffect?: LiveOverlayEffect;
  onBurst?: (x: number, y: number, kind: BurstKind, count?: number) => void;
  onSceneTap?: () => void;
  className?: string;
  frameHeightClass?: string;
  captionHint?: string;
  externalBubble?: { text: string; id: number } | null;
}

const DEFAULT_TAP_LINES = [
  'Good morning, Vaishu!',
  'Sending squishy hugs, Vaishumba!',
  'Hehe, love you Vaichumba!',
];

const ALL_SCENE_KEYS = Object.keys(SCENE_IMAGES) as SceneKey[];

export function AnimatedSceneFrame({
  scene,
  alt,
  tapLines = DEFAULT_TAP_LINES,
  mood = 'happy',
  liveEffect = 'none',
  onBurst,
  onSceneTap,
  className = '',
  frameHeightClass = 'h-[31dvh] min-h-[190px] max-h-[270px] sm:h-[34dvh] sm:max-h-[300px] lg:h-full lg:max-h-none lg:min-h-[420px]',
  captionHint,
  externalBubble = null,
}: AnimatedSceneFrameProps) {
  const [failedKeys, setFailedKeys] = useState<Record<string, boolean>>({});
  const [giggleCount, setGiggleCount] = useState(0);
  const [speechText, setSpeechText] = useState<string | null>(null);
  const [speechKey, setSpeechKey] = useState(0);
  const controls = useAnimationControls();

  useEffect(() => {
    controls.start({
      scaleX: [1.02, 0.99, 1],
      scaleY: [0.98, 1.01, 1],
      rotate: mood === 'pout' ? [0, -1.2, 1.2, 0] : [0, 0],
      transition: {
        type: 'tween',
        duration: 0.34,
        ease: [0.22, 1, 0.36, 1],
      },
    });
  }, [scene, mood, controls]);

  useEffect(() => {
    if (externalBubble) {
      setSpeechText(externalBubble.text);
      setSpeechKey(externalBubble.id);
    }
  }, [externalBubble]);

  const handleTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    const nextLine = tapLines[giggleCount % tapLines.length];
    setGiggleCount((c) => c + 1);
    setSpeechText(nextLine);
    setSpeechKey((k) => k + 1);
    onSceneTap?.();

    controls.start({
      scaleX: [0.965, 1.03, 0.99, 1],
      scaleY: [1.035, 0.97, 1.01, 1],
      rotate: mood === 'pout' ? [0, -1.5, 1.5, 0] : [0, 0],
      transition: {
        type: 'tween',
        duration: 0.36,
        ease: [0.22, 1, 0.36, 1],
      },
    });

    if (mood === 'pout') {
      morningAudio.playHateBoing();
      onBurst?.(e.clientX, e.clientY, 'teardrop', 8);
    } else if (mood === 'sleepy') {
      morningAudio.playSleepyBoop();
      onBurst?.(e.clientX, e.clientY, 'sparkle', 9);
    } else if (mood === 'celebrate') {
      morningAudio.playGigglePing();
      onBurst?.(e.clientX, e.clientY, 'petals', 12);
      onBurst?.(e.clientX, e.clientY, 'love', 8);
    } else {
      morningAudio.playGigglePing();
      onBurst?.(e.clientX, e.clientY, 'love', 9);
    }
  };

  return (
    <div className={`relative select-none ${className}`}>
      <motion.button
        type="button"
        onClick={handleTap}
        animate={controls}
        aria-label={`${alt}. Tap for a cute interactive reaction`}
        className="group relative block h-full w-full overflow-hidden rounded-2xl border border-[#E7DCFA] bg-[#F3ECFD] text-left shadow-[0_14px_36px_-20px_rgba(124,77,255,0.28)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7C4DFF] sm:rounded-3xl"
      >
        <div className={`relative w-full overflow-hidden bg-[#F3ECFD] ${frameHeightClass}`}>
          {/* All 5 preloaded couple scenes stay mounted & crossfade smoothly — ZERO flicker */}
          {ALL_SCENE_KEYS.map((key) => {
            const isActive = key === scene;
            const hasFailed = failedKeys[key];
            return (
              <div
                key={key}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-350 ease-out ${
                  isActive ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
                }`}
              >
                {!hasFailed ? (
                  <img
                    src={SCENE_IMAGES[key]}
                    alt={isActive ? alt : ''}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedKeys((prev) => ({ ...prev, [key]: true }))
                    }
                    className={`h-full w-full object-cover object-center ${
                      isActive && mood !== 'pout' ? 'animate-ken-burns' : ''
                    }`}
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F3ECFD] via-[#FAF7FE] to-[#EDE4FF] p-4 text-center">
                    <p className="font-display text-base text-[#251838]">{alt}</p>
                  </div>
                )}
              </div>
            );
          })}

          {/* Soft Dreamy Lavender Glaze */}
          <div
            className={`pointer-events-none absolute inset-0 z-20 transition-opacity duration-500 ${
              mood === 'pout'
                ? 'bg-gradient-to-t from-[#362E63]/28 via-transparent to-[#C7D2FE]/16'
                : 'bg-gradient-to-tr from-[#7C4DFF]/6 via-transparent to-[#FFFDF5]/20'
            }`}
          />
          {mood !== 'pout' && (
            <div
              className="animate-sunbeam pointer-events-none absolute -top-1/2 -left-1/4 z-20 h-[180%] w-[70%] bg-gradient-to-r from-transparent via-white/26 to-transparent blur-2xl"
              aria-hidden="true"
            />
          )}

          {/* LIVE OVERLAY 1: Animated Floating Zzz Bubbles over the Sleeping Boy Baby */}
          {liveEffect === 'zzz' && (
            <div
              className="pointer-events-none absolute right-[15%] bottom-[38%] z-30"
              aria-hidden="true"
            >
              <span
                className="animate-zzz absolute font-display text-xl font-bold text-[#4B368A] drop-shadow-[0_1px_4px_rgba(255,255,255,0.95)]"
                style={{ animationDelay: '0s' }}
              >
                Z
              </span>
              <span
                className="animate-zzz absolute left-3 top-2 font-display text-base font-bold text-[#6D56B3] drop-shadow-[0_1px_4px_rgba(255,255,255,0.95)]"
                style={{ animationDelay: '1.1s' }}
              >
                z
              </span>
              <span
                className="animate-zzz absolute -left-2 top-3 font-display text-sm font-bold text-[#8E77D4] drop-shadow-[0_1px_4px_rgba(255,255,255,0.95)]"
                style={{ animationDelay: '2.2s' }}
              >
                z
              </span>
            </div>
          )}

          {/* LIVE OVERLAY 2: Rising Warm Heart-Steam Wisps */}
          {liveEffect === 'steam' && (
            <div
              className="pointer-events-none absolute right-[13%] bottom-[26%] z-30 flex gap-2"
              aria-hidden="true"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="#FFFFFF"
                className="animate-steam drop-shadow-xs"
                style={{ animationDelay: '0s' }}
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="#F3E8FF"
                className="animate-steam drop-shadow-xs"
                style={{ animationDelay: '1.3s' }}
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
          )}

          {/* LIVE OVERLAY 3: Soft Lavender Twinkling Glints */}
          {liveEffect === 'sparkle' && (
            <div className="pointer-events-none absolute inset-0 z-30" aria-hidden="true">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="#FFF8DC"
                className="animate-twinkle absolute top-[18%] left-[18%] drop-shadow-xs"
                style={{ animationDelay: '0s' }}
              >
                <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
              </svg>
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="#F3E8FF"
                className="animate-twinkle absolute top-[24%] right-[20%] drop-shadow-xs"
                style={{ animationDelay: '1.2s' }}
              >
                <path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z" />
              </svg>
            </div>
          )}

          {/* Bottom Compact Scrim Hint */}
          {captionHint && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#251838]/72 via-[#251838]/25 to-transparent px-3.5 pt-6 pb-2">
              <p className="truncate text-[11px] font-medium text-white/95 sm:text-xs">
                {captionHint}
              </p>
            </div>
          )}

          {/* Floating Speech Bubble */}
          <AnimatePresence mode="wait">
            {speechText && (
              <motion.div
                key={speechKey}
                initial={{ opacity: 0, y: 10, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                className="pointer-events-none absolute top-2.5 right-2.5 left-2.5 z-40 flex justify-center sm:justify-end"
              >
                <div className="max-w-[90%] rounded-2xl bg-white/95 px-3 py-1.5 text-center text-xs font-semibold text-[#251838] shadow-md backdrop-blur-xs">
                  {speechText}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.button>
    </div>
  );
}
