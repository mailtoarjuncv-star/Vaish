import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Heart, Shuffle } from 'lucide-react';
import { FUNNY_LOVING_QUOTES, SCENE_IMAGES } from '../data/morningData';
import { BurstKind } from './ParticleStage';
import { morningAudio } from '../audio/morningAudio';

interface QuotesDeckProps {
  favorites: number[];
  onToggleFavorite: (id: number, x: number, y: number) => void;
  onBurst: (x: number, y: number, kind: BurstKind, count?: number) => void;
}

export function QuotesDeck({
  favorites,
  onToggleFavorite,
  onBurst,
}: QuotesDeckProps) {
  const [filter, setFilter] = useState<'all' | 'favorites'>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const visibleQuotes = useMemo(() => {
    if (filter === 'favorites') {
      return FUNNY_LOVING_QUOTES.filter((q) => favorites.includes(q.id));
    }
    return FUNNY_LOVING_QUOTES;
  }, [filter, favorites]);

  const safeIndex = visibleQuotes.length > 0 ? activeIndex % visibleQuotes.length : 0;
  const currentQuote = visibleQuotes[safeIndex];

  const stepQuote = (delta: number) => {
    if (visibleQuotes.length <= 1) return;
    setDirection(delta >= 0 ? 1 : -1);
    setActiveIndex(
      (prev) => (prev + delta + visibleQuotes.length) % visibleQuotes.length
    );
    morningAudio.playPageTurn();
  };

  const shuffleQuote = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (visibleQuotes.length <= 1) return;
    let next = safeIndex;
    while (next === safeIndex) {
      next = Math.floor(Math.random() * visibleQuotes.length);
    }
    setDirection(1);
    setActiveIndex(next);
    morningAudio.playGigglePing();
    onBurst(e.clientX, e.clientY, 'sparkle', 10);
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
      stepQuote(dx < 0 ? 1 : -1);
    }
  };

  return (
    <section
      aria-label="Funny and loving morning quotes for Vaishu"
      className="mx-auto flex h-full w-full max-w-6xl flex-col px-3.5 py-2.5 sm:px-6 lg:py-6"
    >
      {/* Compact Header Row with Segmented Filter */}
      <div className="mb-3 flex shrink-0 items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#65547E] tabular-nums">
            {FUNNY_LOVING_QUOTES.length} Love Notes · Vaishu &amp; Vaichumba
          </p>
        </div>

        <div
          className="inline-flex rounded-xl border border-[#E7DCFA] bg-[#F3ECFD] p-0.5"
          role="group"
          aria-label="Filter quotes"
        >
          <button
            type="button"
            onClick={() => {
              setFilter('all');
              setActiveIndex(0);
            }}
            className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold whitespace-nowrap transition-colors ${
              filter === 'all'
                ? 'bg-white text-[#251838] shadow-xs'
                : 'text-[#65547E] hover:text-[#251838]'
            }`}
          >
            All {FUNNY_LOVING_QUOTES.length}
          </button>
          <button
            type="button"
            onClick={() => {
              setFilter('favorites');
              setActiveIndex(0);
            }}
            className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold whitespace-nowrap tabular-nums transition-colors ${
              filter === 'favorites'
                ? 'bg-white text-[#7C4DFF] shadow-xs'
                : 'text-[#65547E] hover:text-[#251838]'
            }`}
          >
            Saved ({favorites.length})
          </button>
        </div>
      </div>

      {visibleQuotes.length === 0 ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center rounded-3xl border border-[#E7DCFA] bg-white px-6 text-center">
          <Heart className="h-8 w-8 text-[#7C4DFF]/50" />
          <h3 className="mt-3 font-display text-xl font-semibold text-[#251838]">
            No favorite notes saved yet
          </h3>
          <p className="mt-1.5 max-w-xs text-sm text-[#65547E]">
            Tap the heart on any quote to keep your favorites right here, Vaishu.
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#7C4DFF] px-5 py-2 text-sm font-semibold whitespace-nowrap text-white hover:bg-[#6534EC]"
          >
            Browse All {FUNNY_LOVING_QUOTES.length} Notes
          </button>
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-8">
          {/* Featured Single-Screen Quote Card + Controls */}
          <div className="flex min-h-0 flex-1 flex-col justify-between rounded-2xl border border-[#E7DCFA] bg-white p-4 shadow-[0_14px_38px_-24px_rgba(124,77,255,0.22)] sm:rounded-3xl sm:p-6 lg:col-span-7">
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto"
            >
              <AnimatePresence mode="wait" custom={direction}>
                {currentQuote && (
                  <motion.div
                    key={currentQuote.id}
                    custom={direction}
                    initial={{ opacity: 0, x: direction * 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -20 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="flex h-full flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5 text-xs font-medium text-[#65547E] tabular-nums">
                          <span className="font-semibold text-[#7C4DFF]">
                            Note {String(currentQuote.id).padStart(2, '0')} / {FUNNY_LOVING_QUOTES.length}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{currentQuote.category}</span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) =>
                            onToggleFavorite(currentQuote.id, e.clientX, e.clientY)
                          }
                          aria-label={
                            favorites.includes(currentQuote.id)
                              ? 'Remove from favorites'
                              : 'Save to favorites'
                          }
                          aria-pressed={favorites.includes(currentQuote.id)}
                          className={`flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border transition-transform active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C4DFF] ${
                            favorites.includes(currentQuote.id)
                              ? 'border-[#F3B8DC] bg-[#FDF1F8] text-[#C93B88]'
                              : 'border-[#E7DCFA] bg-white text-[#7A649E] hover:text-[#C93B88]'
                          }`}
                        >
                          <Heart
                            className={`h-5 w-5 ${
                              favorites.includes(currentQuote.id) ? 'fill-current' : ''
                            }`}
                          />
                        </button>
                      </div>

                      {/* Couple Baby Vignette Banner */}
                      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-[#F7F2FE] p-2.5 sm:p-3">
                        <img
                          src={SCENE_IMAGES[currentQuote.scene]}
                          alt="Cute couple babies reaction"
                          referrerPolicy="no-referrer"
                          className="h-14 w-16 shrink-0 rounded-xl border border-[#E7DCFA] object-cover sm:h-16 sm:w-20"
                        />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-[#7C4DFF]">
                            Sleepy Boy’s Little Note
                          </p>
                          <p className="mt-0.5 text-xs leading-snug text-[#574570] sm:text-sm">
                            {currentQuote.babyNote}
                          </p>
                        </div>
                      </div>

                      <blockquote className="mt-4 font-display text-xl leading-relaxed font-medium text-[#251838] italic sm:mt-5 sm:text-2xl lg:text-3xl lg:leading-snug">
                        “{currentQuote.text}”
                      </blockquote>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Pinned Bottom Quote Controls */}
            <div className="mt-3 shrink-0 space-y-2.5 border-t border-[#F0E7FC] pt-3">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => stepQuote(-1)}
                  className="flex min-h-[46px] items-center justify-center gap-1 rounded-xl border border-[#E7DCFA] bg-white px-3 py-2 text-xs font-semibold whitespace-nowrap text-[#251838] transition-colors hover:bg-[#F3ECFD] active:scale-[0.97] sm:text-sm"
                >
                  <ChevronLeft className="h-4 w-4 shrink-0" />
                  <span>Prev</span>
                </button>

                <button
                  type="button"
                  onClick={shuffleQuote}
                  className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-[#7C4DFF] px-3 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-xs transition-transform hover:bg-[#6534EC] active:scale-[0.97] sm:text-sm"
                >
                  <Shuffle className="h-3.5 w-3.5 shrink-0" />
                  <span>Surprise</span>
                </button>

                <button
                  type="button"
                  onClick={() => stepQuote(1)}
                  className="flex min-h-[46px] items-center justify-center gap-1 rounded-xl bg-[#251838] px-3 py-2 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#3A2756] active:scale-[0.97] sm:text-sm"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>

          {/* Desktop Right Shelf (Contained Scroll — Never Scrolls Whole Page) */}
          <div className="hidden min-h-0 flex-col rounded-3xl border border-[#E7DCFA] bg-[#F7F2FE]/70 p-4 lg:col-span-5 lg:flex">
            <p className="mb-2.5 shrink-0 px-1 text-xs font-semibold text-[#65547E]">
              Jump to any morning note
            </p>
            <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
              {visibleQuotes.map((item, idx) => {
                const isSelected = currentQuote?.id === item.id;
                const isFav = favorites.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDirection(idx >= safeIndex ? 1 : -1);
                      setActiveIndex(idx);
                      morningAudio.playPageTurn();
                    }}
                    className={`flex w-full flex-col rounded-2xl border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C4DFF] ${
                      isSelected
                        ? 'border-[#7C4DFF] bg-white shadow-xs'
                        : 'border-[#E7DCFA] bg-white/75 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#65547E] tabular-nums">
                      <span className="font-semibold text-[#251838]">
                        {String(item.id).padStart(2, '0')} · {item.category}
                      </span>
                      {isFav && (
                        <Heart className="h-3.5 w-3.5 shrink-0 fill-[#C93B88] text-[#C93B88]" />
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-snug text-[#574570]">
                      “{item.text}”
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
