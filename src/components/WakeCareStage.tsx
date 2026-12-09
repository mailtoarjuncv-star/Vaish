import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Coffee,
  Heart,
  Moon,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  CareAction,
  LiveOverlayEffect,
  SceneKey,
  WAKE_CARE_ACTIONS,
} from '../data/morningData';
import { AnimatedSceneFrame } from './AnimatedSceneFrame';
import { BurstKind } from './ParticleStage';
import { morningAudio } from '../audio/morningAudio';

interface WakeCareStageProps {
  initialCompleted?: boolean;
  onWokeUp: () => void;
  onBurst: (x: number, y: number, kind: BurstKind, count?: number) => void;
}

const ACTION_ICONS: Record<CareAction['id'], React.ReactNode> = {
  blanket: <Moon className="h-4 w-4 shrink-0" />,
  tea: <Coffee className="h-4 w-4 shrink-0" />,
  kiss: <Heart className="h-4 w-4 shrink-0" />,
  hug: <Sparkles className="h-4 w-4 shrink-0" />,
};

export function WakeCareStage({
  initialCompleted = false,
  onWokeUp,
  onBurst,
}: WakeCareStageProps) {
  const [completedIds, setCompletedIds] = useState<CareAction['id'][]>(
    initialCompleted ? ['blanket', 'tea', 'kiss', 'hug'] : []
  );
  const [lastReply, setLastReply] = useState<string>(
    initialCompleted
      ? 'Wide awake and wrapped in your warmth, my Vaishumba!'
      : 'Zzz... worked late into the night. Tap below to gently wake & care for your sleepy boy, Vaishu.'
  );
  const [bubble, setBubble] = useState<{ text: string; id: number } | null>(null);

  const progress = Math.min(completedIds.length * 25, 100);
  const isAwake = progress >= 100;
  const isStirring = progress >= 50 && progress < 100;

  const activeScene: SceneKey = isAwake
    ? 'bigHug'
    : isStirring
    ? 'teaCare'
    : 'sleepyMorning';

  const activeMood = isAwake ? 'celebrate' : isStirring ? 'happy' : 'sleepy';
  const activeEffect: LiveOverlayEffect = isAwake
    ? 'sparkle'
    : isStirring
    ? 'steam'
    : 'zzz';

  const phaseLabel = isAwake
    ? 'Wide Awake & Loving You'
    : isStirring
    ? 'Rubbing Sleepy Eyes'
    : 'Sleeping After Night Work';

  const handleCareAction = (
    action: CareAction,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    const alreadyDone = completedIds.includes(action.id);
    const nextIds = alreadyDone ? completedIds : [...completedIds, action.id];

    setCompletedIds(nextIds);
    setLastReply(action.boyReply);
    setBubble({ text: action.boyReply, id: Date.now() });

    const nextProgress = Math.min(nextIds.length * 25, 100);

    if (nextProgress >= 100 && !isAwake) {
      onWokeUp();
      morningAudio.playLoveBurst();
      onBurst(e.clientX, e.clientY, 'love', 18);
      onBurst(window.innerWidth * 0.5, window.innerHeight * 0.3, 'petals', 14);
    } else {
      morningAudio.playCareChime(nextIds.length);
      onBurst(
        e.clientX,
        e.clientY,
        action.id === 'kiss' || action.id === 'hug' ? 'love' : 'sparkle',
        11
      );
    }
  };

  const handleReplaySleep = () => {
    morningAudio.playSleepyBoop();
    setCompletedIds([]);
    setLastReply(
      'Zzz... back under the starry blanket. Wake me up again whenever you want, Vaishu!'
    );
    setBubble({ text: 'Zzz... five more minutes, Vaishu...', id: Date.now() });
  };

  const handleExtraLove = (e: React.MouseEvent<HTMLButtonElement>) => {
    morningAudio.playLoveBurst();
    onBurst(e.clientX, e.clientY, 'love', 18);
    onBurst(window.innerWidth * 0.45, window.innerHeight * 0.28, 'petals', 12);
    setBubble({
      text: 'I love you so much, Vaichumba—best thing in my life!',
      id: Date.now(),
    });
  };

  return (
    <section
      aria-label="Wake and care for your sleepy boy baby"
      className="mx-auto flex h-full w-full max-w-6xl flex-col px-3.5 py-2.5 sm:px-6 lg:py-6"
    >
      {/* Compact Top Status + Meter Strip */}
      <div className="mb-2.5 shrink-0 lg:mb-4">
        <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#65547E] tabular-nums">
          <span className="truncate">
            Sleepy Boy · <strong className="font-semibold text-[#251838]">{phaseLabel}</strong>
          </span>
          <span className="shrink-0">
            Warmth: <strong className="font-semibold text-[#7C4DFF]">{progress}%</strong>
          </span>
        </div>
        <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E7DCFA]">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#A78BFA] via-[#8B5CF6] to-[#C93B88]"
            initial={false}
            animate={{ width: `${progress}%` }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          />
        </div>
      </div>

      {/* Single-Screen Layout: Always Shows Live Couple Illustration + Controls Simultaneously */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-8">
        <div className="shrink-0 lg:col-span-7 lg:h-full">
          <AnimatedSceneFrame
            scene={activeScene}
            alt={
              isAwake
                ? 'Girl baby Vaishu and wide-awake boy baby hugging warmly in morning light'
                : isStirring
                ? 'Girl baby Vaishu tucking blanket around half-awake boy baby with morning tea'
                : 'Early-bird girl baby Vaishu smiling beside her sleeping boy baby'
            }
            mood={activeMood}
            liveEffect={activeEffect}
            onBurst={onBurst}
            externalBubble={bubble}
            tapLines={
              isAwake
                ? [
                    'You are the best thing in my life, Vaishumba!',
                    'I love you so much, Vaichumba!',
                    'Best morning hug ever, Vaishu!',
                  ]
                : isStirring
                ? [
                    'Mmm... one sip of Vaishu’s tea...',
                    'Waking up slowly for you...',
                    'Thank you for caring for me!',
                  ]
                : [
                    'Zzz... night work made me so sleepy...',
                    'Mmm... is my Vaishu awake already?',
                    'Zzz... dreaming of Vaichumba...',
                  ]
            }
            captionHint={
              isAwake
                ? 'Fully awake & hugging you · Tap the babies anytime!'
                : 'Tap care buttons below to watch him wake up live!'
            }
            className="h-full"
          />
        </div>

        {/* Interactive Controls / Unlocked Confession Card */}
        <div className="flex min-h-0 flex-1 flex-col justify-between rounded-2xl border border-[#E7DCFA] bg-white p-4 shadow-[0_12px_32px_-20px_rgba(37,24,56,0.14)] sm:rounded-3xl sm:p-6 lg:col-span-5">
          <AnimatePresence mode="wait">
            {!isAwake ? (
              <motion.div
                key="care-actions"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="flex h-full flex-col justify-between"
              >
                <div>
                  <h2 className="font-display text-lg leading-snug font-semibold text-[#251838] sm:text-2xl">
                    Care for your sleepy boy, Vaishu
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#574570] sm:mt-2 sm:line-clamp-none sm:text-sm">
                    {lastReply}
                  </p>
                </div>

                {/* Compact 2x2 Tactile Care Grid — Always Fits Same Screen */}
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:mt-5 sm:gap-3">
                  {WAKE_CARE_ACTIONS.map((action) => {
                    const done = completedIds.includes(action.id);
                    return (
                      <button
                        key={action.id}
                        type="button"
                        onClick={(e) => handleCareAction(action, e)}
                        className={`flex min-h-[56px] flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition-transform duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C4DFF] sm:min-h-[68px] sm:rounded-2xl sm:px-3.5 ${
                          done
                            ? 'border-[#C9B3FA] bg-[#F3ECFD] text-[#5B2EC4]'
                            : 'border-[#E7DCFA] bg-[#FAF7FE] text-[#251838] hover:border-[#D3C0FA] hover:bg-[#F5EEFF]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className={done ? 'text-[#7C4DFF]' : 'text-[#7A649E]'}>
                            {ACTION_ICONS[action.id]}
                          </span>
                          {done && (
                            <Check className="h-3.5 w-3.5 shrink-0 text-[#7C4DFF]" />
                          )}
                        </div>
                        <span className="mt-1 text-xs font-semibold whitespace-nowrap sm:text-sm">
                          {action.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="care-unlocked"
                initial={{ opacity: 0, scale: 0.97, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="flex h-full flex-col justify-between"
              >
                <div className="min-h-0 flex-1 overflow-y-auto">
                  <p className="text-xs font-semibold text-[#7C4DFF]">
                    A Promise from Your Sleepy Boy
                  </p>
                  <h2 className="mt-1 font-display text-lg leading-snug font-semibold text-[#251838] sm:text-2xl">
                    Thank you for caring for me, Vaishumba
                  </h2>
                  <p className="mt-2 rounded-2xl border border-[#E7DCFA] bg-[#F7F2FE] p-3 font-display text-[13.5px] leading-relaxed text-[#251838] italic sm:p-4 sm:text-base">
                    “Vaishumba, I work late and sleep past your sunrise—please keep caring for your sleepy boy when I wake up late. I love you so, so much, Vaichumba. You are truly the best thing I have ever gotten in my life.”
                  </p>
                </div>

                <div className="mt-3 flex shrink-0 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleExtraLove}
                    className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#7C4DFF] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white transition-transform hover:bg-[#6534EC] active:scale-[0.97] sm:text-sm"
                  >
                    <Heart className="h-4 w-4 shrink-0 fill-current" />
                    <span>Send Extra Hugs</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReplaySleep}
                    className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-[#E7DCFA] bg-white px-3.5 py-2 text-xs font-semibold whitespace-nowrap text-[#251838] transition-colors hover:bg-[#F3ECFD] sm:text-sm"
                  >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                    <span>Replay</span>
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
