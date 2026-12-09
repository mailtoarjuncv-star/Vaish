import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Coffee,
  Heart,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import { STORY_CHAPTERS } from '../data/morningData';
import { AnimatedSceneFrame } from './AnimatedSceneFrame';
import { BurstKind } from './ParticleStage';
import { morningAudio } from '../audio/morningAudio';

interface StoryExperienceProps {
  onBurst: (x: number, y: number, kind: BurstKind, count?: number) => void;
  onJumpToCare: () => void;
  onJumpToLoveGame: () => void;
  onJumpToQuotes: () => void;
}

export function StoryExperience({
  onBurst,
  onJumpToCare,
  onJumpToLoveGame,
  onJumpToQuotes,
}: StoryExperienceProps) {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [autoPlay, setAutoPlay] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const chapter = STORY_CHAPTERS[chapterIndex];
  const isFirst = chapterIndex === 0;
  const isLast = chapterIndex === STORY_CHAPTERS.length - 1;

  useEffect(() => {
    if (!autoPlay) return;
    if (isLast) {
      setAutoPlay(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setDirection(1);
      setChapterIndex((prev) => Math.min(prev + 1, STORY_CHAPTERS.length - 1));
      morningAudio.playPageTurn();
    }, 6800);
    return () => window.clearTimeout(timer);
  }, [autoPlay, chapterIndex, isLast]);

  const goToChapter = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= STORY_CHAPTERS.length || nextIdx === chapterIndex) return;
    setDirection(nextIdx > chapterIndex ? 1 : -1);
    setChapterIndex(nextIdx);
    morningAudio.playPageTurn();
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (touch) {
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const touch = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;

    if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      if (dx < 0 && !isLast) {
        setAutoPlay(false);
        goToChapter(chapterIndex + 1);
      } else if (dx > 0 && !isFirst) {
        setAutoPlay(false);
        goToChapter(chapterIndex - 1);
      }
    }
  };

  const triggerFinaleCelebration = (e: React.MouseEvent<HTMLButtonElement>) => {
    morningAudio.playLoveBurst();
    onBurst(e.clientX, e.clientY, 'love', 18);
    onBurst(window.innerWidth * 0.35, window.innerHeight * 0.32, 'petals', 14);
    onBurst(window.innerWidth * 0.65, window.innerHeight * 0.32, 'sparkle', 12);
  };

  return (
    <section
      aria-label="Vaishu and Sleepy Boy Morning Story"
      className="mx-auto flex h-full w-full max-w-6xl flex-col px-3.5 py-2.5 sm:px-6 lg:py-6"
    >
      {/* Compact Top Meta + Auto-Play */}
      <div className="mb-2 flex shrink-0 items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#65547E] tabular-nums">
          <span className="font-semibold text-[#251838]">{chapter.number}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{chapter.label}</span>
          <span aria-hidden="true">·</span>
          <span>
            {chapterIndex + 1}/{STORY_CHAPTERS.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setAutoPlay((v) => !v)}
          className="flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#E7DCFA] bg-white px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-[#251838] transition-colors hover:bg-[#F3ECFD] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C4DFF]"
        >
          {autoPlay ? (
            <>
              <Pause className="h-3.5 w-3.5 text-[#7C4DFF]" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 text-[#7C4DFF]" />
              <span>Auto-Play</span>
            </>
          )}
        </button>
      </div>

      {/* Slim Chapter Scrub Segments */}
      <div
        className="mb-2.5 grid shrink-0 grid-cols-5 gap-1.5 lg:mb-5"
        role="tablist"
        aria-label="Story chapters"
      >
        {STORY_CHAPTERS.map((item, idx) => {
          const active = idx === chapterIndex;
          const passed = idx < chapterIndex;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Jump to ${item.number}: ${item.label}`}
              onClick={() => {
                setAutoPlay(false);
                goToChapter(idx);
              }}
              className="group flex h-5 items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C4DFF]"
            >
              <span className="block h-1.5 w-full overflow-hidden rounded-full bg-[#E7DCFA]">
                <motion.span
                  className="block h-full rounded-full bg-[#7C4DFF]"
                  initial={false}
                  animate={{
                    scaleX: active || passed ? 1 : 0,
                    opacity: active ? 1 : passed ? 0.55 : 0,
                  }}
                  style={{ originX: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                />
              </span>
            </button>
          );
        })}
      </div>

      {/* Single-Screen Fitted Stage (Image + Story + Buttons Visible Together) */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-8"
      >
        {/* Couple Character Viewport */}
        <div className="shrink-0 lg:col-span-7 lg:h-full">
          <AnimatedSceneFrame
            scene={chapter.scene}
            alt={chapter.sceneAlt}
            tapLines={chapter.tapLines}
            liveEffect={chapter.liveEffect}
            mood={
              chapter.isFinale
                ? 'celebrate'
                : chapter.liveEffect === 'zzz'
                ? 'sleepy'
                : 'happy'
            }
            onBurst={onBurst}
            captionHint={chapter.whisper}
            className="h-full"
          />
        </div>

        {/* Story Card — Fits Remaining Screen Height Cleanly */}
        <div className="flex min-h-0 flex-1 flex-col justify-between rounded-2xl border border-[#E7DCFA] bg-white p-4 shadow-[0_12px_32px_-20px_rgba(37,24,56,0.14)] sm:rounded-3xl sm:p-6 lg:col-span-5">
          <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={chapter.id}
                custom={direction}
                initial={{ opacity: 0, x: direction * 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -18 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                <h2 className="font-display text-xl leading-snug font-semibold text-[#251838] sm:text-2xl lg:text-3xl">
                  {chapter.title}
                </h2>

                <p className="mt-2 text-[13.5px] leading-relaxed text-[#574570] sm:mt-3 sm:text-[15px]">
                  {chapter.narration}
                </p>

                {chapter.isCareBeat && (
                  <button
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      morningAudio.playPageTurn();
                      onJumpToCare();
                    }}
                    className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#7C4DFF] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-xs transition-transform hover:bg-[#6534EC] active:scale-[0.98] sm:text-sm"
                  >
                    <Coffee className="h-4 w-4 shrink-0" />
                    <span>Open Interactive Wake &amp; Care</span>
                  </button>
                )}

                {chapter.isQuestionBeat && (
                  <button
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      morningAudio.playPageTurn();
                      onJumpToLoveGame();
                    }}
                    className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#C93B88] px-4 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-xs transition-transform hover:bg-[#B12B74] active:scale-[0.98] sm:text-sm"
                  >
                    <Heart className="h-4 w-4 shrink-0 fill-current" />
                    <span>Answer Love or Hate Now</span>
                  </button>
                )}

                {chapter.isFinale && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={triggerFinaleCelebration}
                      className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#7C4DFF] px-3 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-xs transition-transform hover:bg-[#6534EC] active:scale-[0.98]"
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      <span>Petal Shower</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        morningAudio.playPageTurn();
                        onJumpToQuotes();
                      }}
                      className="flex min-h-[44px] items-center justify-center rounded-xl border border-[#E7DCFA] bg-[#FAF7FE] px-3 py-2 text-xs font-semibold whitespace-nowrap text-[#251838] transition-colors hover:bg-[#F3ECFD]"
                    >
                      15 Love Notes
                    </button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Pinned Bottom Navigation Inside Card */}
          <div className="mt-3 flex shrink-0 items-center justify-between gap-2.5 border-t border-[#F0E7FC] pt-3">
            <button
              type="button"
              onClick={() => {
                setAutoPlay(false);
                goToChapter(chapterIndex - 1);
              }}
              disabled={isFirst}
              className="flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-[#E7DCFA] bg-white px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-[#251838] transition-colors hover:bg-[#F3ECFD] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C4DFF]"
            >
              <ChevronLeft className="h-4 w-4 shrink-0" />
              <span>Back</span>
            </button>

            {!isLast ? (
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  goToChapter(chapterIndex + 1);
                }}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-xl bg-[#251838] px-4 py-2 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#3A2756] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C4DFF]"
              >
                <span>Next Chapter</span>
                <ChevronRight className="h-4 w-4 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  goToChapter(0);
                }}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-xl bg-[#251838] px-4 py-2 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#3A2756] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C4DFF]"
              >
                <span>Replay Story</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
