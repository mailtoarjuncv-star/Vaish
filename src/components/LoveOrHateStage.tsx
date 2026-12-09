import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, RotateCcw, Sparkles } from 'lucide-react';
import {
  HATE_ESCALATIONS,
  LiveOverlayEffect,
  LOVE_PROMPT_ROUNDS,
  SceneKey,
} from '../data/morningData';
import { AnimatedSceneFrame } from './AnimatedSceneFrame';
import { BurstKind } from './ParticleStage';
import { morningAudio } from '../audio/morningAudio';

interface LoveOrHateStageProps {
  loveCount: number;
  onLoveAccepted: () => void;
  onBurst: (x: number, y: number, kind: BurstKind, count?: number) => void;
}

// Strictly horizontal + tiny downward offsets so Hate NEVER overlaps Love above it
const SAFE_DODGE_OFFSETS = [
  { x: 0, y: 0, rotate: 0 },
  { x: 24, y: 2, rotate: 4 },
  { x: -26, y: 4, rotate: -5 },
  { x: 26, y: 2, rotate: 6 },
  { x: -24, y: 5, rotate: -6 },
  { x: 18, y: 3, rotate: 5 },
];

export function LoveOrHateStage({
  loveCount,
  onLoveAccepted,
  onBurst,
}: LoveOrHateStageProps) {
  const [roundIndex, setRoundIndex] = useState(0);
  const [status, setStatus] = useState<'asking' | 'pouting' | 'loved'>('asking');
  const [hateClicks, setHateClicks] = useState(0);

  const round = LOVE_PROMPT_ROUNDS[roundIndex % LOVE_PROMPT_ROUNDS.length];

  const activeScene: SceneKey =
    status === 'pouting'
      ? 'poutSad'
      : status === 'loved'
      ? roundIndex % 2 === 0
        ? 'bigHug'
        : 'happyDance'
      : roundIndex === 0
      ? 'sleepyMorning'
      : 'teaCare';

  const activeMood =
    status === 'pouting'
      ? 'pout'
      : status === 'loved'
      ? 'celebrate'
      : roundIndex === 0
      ? 'sleepy'
      : 'happy';

  const activeEffect: LiveOverlayEffect =
    status === 'pouting'
      ? 'none'
      : status === 'loved'
      ? 'sparkle'
      : roundIndex === 0
      ? 'zzz'
      : 'steam';

  const dodgeStep =
    SAFE_DODGE_OFFSETS[Math.min(hateClicks, SAFE_DODGE_OFFSETS.length - 1)];

  const loveScale = Math.min(1 + hateClicks * 0.015, 1.05);
  const hateScale = Math.max(1 - hateClicks * 0.035, 0.85);
  const hateSurrendered = hateClicks >= 6;

  const handleLoveClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setStatus('loved');
    onLoveAccepted();
    morningAudio.playLoveBurst();

    onBurst(e.clientX, e.clientY, 'love', 20);
    onBurst(window.innerWidth * 0.3, window.innerHeight * 0.32, 'petals', 12);
    onBurst(window.innerWidth * 0.7, window.innerHeight * 0.32, 'sparkle', 12);
  };

  const handleHateClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (hateSurrendered) {
      handleLoveClick(e);
      return;
    }
    const nextCount = hateClicks + 1;
    setHateClicks(nextCount);
    setStatus('pouting');
    morningAudio.playHateBoing();
    onBurst(e.clientX, e.clientY, 'teardrop', 10);
  };

  const handleNextRound = () => {
    morningAudio.playPageTurn();
    setRoundIndex((r) => (r + 1) % LOVE_PROMPT_ROUNDS.length);
    setStatus('asking');
    setHateClicks(0);
  };

  const handleShowerHugs = (e: React.MouseEvent<HTMLButtonElement>) => {
    morningAudio.playLoveBurst();
    onBurst(e.clientX, e.clientY, 'love', 18);
    onBurst(window.innerWidth * 0.5, window.innerHeight * 0.28, 'petals', 14);
  };

  const currentPoutLine =
    HATE_ESCALATIONS[Math.min(Math.max(hateClicks - 1, 0), HATE_ESCALATIONS.length - 1)];

  return (
    <section
      aria-label="Interactive Love or Hate Morning Question"
      className="mx-auto flex h-full w-full max-w-6xl flex-col px-3.5 py-2.5 sm:px-6 lg:py-6"
    >
      {/* Compact Top Meta Strip */}
      <div className="mb-2.5 flex shrink-0 items-center justify-between gap-2 text-xs font-medium text-[#65547E] tabular-nums">
        <span>
          Question {(roundIndex % LOVE_PROMPT_ROUNDS.length) + 1}/{LOVE_PROMPT_ROUNDS.length}
        </span>
        <span>
          Love taps today: <strong className="font-semibold text-[#C93B88]">{loveCount}</strong>
        </span>
      </div>

      {/* Single-Screen Stage: Baby Image + Love/Hate Buttons Visible Simultaneously */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-8">
        <div className="shrink-0 lg:col-span-7 lg:h-full">
          <AnimatedSceneFrame
            scene={activeScene}
            alt={
              status === 'pouting'
                ? 'Both cute babies sitting side by side making an adorable dramatic puppy-eye pout'
                : status === 'loved'
                ? 'Girl baby Vaishu and boy baby hugging and dancing happily together'
                : 'Cute couple babies waiting eagerly for Vaishu to choose Love or Hate'
            }
            mood={activeMood}
            liveEffect={activeEffect}
            onBurst={onBurst}
            tapLines={
              status === 'pouting'
                ? [
                    'Pretty please tap Love, Vaishu?',
                    'Even Teddy is sad now, Vaishumba!',
                    'Look at these double puppy eyes...',
                  ]
                : status === 'loved'
                ? [
                    'Yay!! I love you so much, Vaichumba!',
                    'You are the best thing in my life!',
                    'Sending 10,000 hugs to Vaishu!',
                  ]
                : [
                    'Tap the big heart, Vaishu!',
                    'Good morning, Vaishumba!',
                    'Zzz... love you so much...',
                  ]
            }
            captionHint={
              status === 'pouting'
                ? 'Double pout mode · Tap Love ❤️ to make us smile again!'
                : status === 'loved'
                ? 'Maximum happiness unlocked · Tap the babies for giggles!'
                : 'Watch our faces change live when you tap Love or Hate!'
            }
            className="h-full"
          />
        </div>

        {/* Interactive Decision Card */}
        <div className="flex min-h-0 flex-1 flex-col justify-between rounded-2xl border border-[#E7DCFA] bg-white p-4 shadow-[0_14px_38px_-24px_rgba(37,24,56,0.16)] sm:rounded-3xl sm:p-6 lg:col-span-5">
          <AnimatePresence mode="wait">
            {status !== 'loved' ? (
              <motion.div
                key={`ask-${roundIndex}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="flex h-full flex-col justify-between"
              >
                <div>
                  <p
                    className={`text-xs font-semibold ${
                      status === 'pouting' ? 'text-[#5D6BA3]' : 'text-[#7C4DFF]'
                    }`}
                  >
                    {status === 'pouting'
                      ? `Double Pout Alert · Try ${hateClicks}`
                      : 'Honest Answer Required'}
                  </p>

                  <h2 className="mt-1 font-display text-lg leading-snug font-semibold text-[#251838] sm:text-2xl lg:text-3xl">
                    {round.question}
                  </h2>

                  <AnimatePresence mode="wait">
                    <motion.p
                      key={status === 'pouting' ? `pout-${hateClicks}` : 'subtext'}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className={`mt-1.5 text-xs leading-relaxed sm:mt-2.5 sm:text-sm ${
                        status === 'pouting'
                          ? 'font-medium text-[#4A578A]'
                          : 'text-[#65547E]'
                      }`}
                    >
                      {status === 'pouting' ? currentPoutLine : round.subtext}
                    </motion.p>
                  </AnimatePresence>
                </div>

                {/* Isolated Zero-Overlap Button Zones */}
                <div className="mt-3 flex shrink-0 flex-col gap-3 sm:mt-5 sm:gap-4">
                  <div className="px-1 py-0.5">
                    <motion.button
                      type="button"
                      onClick={handleLoveClick}
                      animate={{ scale: loveScale }}
                      transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                      whileTap={{ scale: 0.96 }}
                      className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#C93B88] px-5 py-3 text-base font-bold whitespace-nowrap text-white shadow-[0_12px_26px_-10px_rgba(201,59,136,0.52)] transition-colors hover:bg-[#B22D75] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C93B88]"
                    >
                      <Heart className="h-5 w-5 shrink-0 fill-current" />
                      <span>{hateClicks >= 3 ? 'Yes, I Love You!' : 'Love'}</span>
                    </motion.button>
                  </div>

                  <div className="flex min-h-[60px] items-start justify-center pt-0.5">
                    <motion.button
                      type="button"
                      onClick={handleHateClick}
                      animate={{
                        x: hateSurrendered ? 0 : dodgeStep.x,
                        y: hateSurrendered ? 0 : dodgeStep.y,
                        rotate: hateSurrendered ? 0 : dodgeStep.rotate,
                        scale: hateSurrendered ? 1 : hateScale,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 400,
                        damping: 20,
                      }}
                      whileTap={{ scale: 0.93 }}
                      className={`flex min-h-[48px] w-full max-w-[220px] items-center justify-center gap-2 rounded-2xl border px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5D6BA3] sm:text-base ${
                        hateSurrendered
                          ? 'border-[#F3B8DC] bg-[#FDF1F8] text-[#C93B88]'
                          : 'border-[#DCE0F4] bg-[#F4F5FC] text-[#455182] hover:bg-[#EAEBF9]'
                      }`}
                    >
                      {hateSurrendered ? (
                        <>
                          <Heart className="h-4 w-4 shrink-0 fill-current text-[#C93B88]" />
                          <span>Okay fine, Love!</span>
                        </>
                      ) : (
                        <>
                          <span className="text-lg leading-none" role="img" aria-label="sad face">
                            😢
                          </span>
                          <span>Hate</span>
                        </>
                      )}
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={`loved-${roundIndex}`}
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className="flex h-full flex-col justify-between"
              >
                <div className="min-h-0 flex-1 overflow-y-auto">
                  <p className="text-xs font-semibold text-[#7C4DFF]">
                    {round.badgeText}
                  </p>
                  <h2 className="mt-1 font-display text-xl leading-snug font-semibold text-[#251838] sm:text-2xl">
                    {round.loveResponseTitle}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#574570] sm:text-sm">
                    {round.loveResponseMessage}
                  </p>

                  {hateClicks > 0 && (
                    <p className="mt-2.5 rounded-xl bg-[#F3ECFD] px-3.5 py-2 text-xs font-medium text-[#5B2EC4]">
                      P.S. Both babies noticed you poked Hate {hateClicks}{' '}
                      {hateClicks === 1 ? 'time' : 'times'} before smiling—we love you anyway, Vaishu!
                    </p>
                  )}
                </div>

                <div className="mt-3 flex shrink-0 flex-col gap-2 pt-1 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleShowerHugs}
                    className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#C93B88] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-xs transition-transform hover:bg-[#B22D75] active:scale-[0.97] sm:text-sm"
                  >
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>Extra Hearts</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNextRound}
                    className="flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E7DCFA] bg-white px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#251838] transition-colors hover:bg-[#F3ECFD] active:scale-[0.97] sm:text-sm"
                  >
                    <RotateCcw className="h-4 w-4 shrink-0" />
                    <span>Next Question</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
