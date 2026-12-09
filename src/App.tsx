import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Coffee,
  Heart,
  MessageCircleHeart,
  Music,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { MorningOpening } from './components/MorningOpening';
import { StoryExperience } from './components/StoryExperience';
import { WakeCareStage } from './components/WakeCareStage';
import { QuotesDeck } from './components/QuotesDeck';
import { LoveOrHateStage } from './components/LoveOrHateStage';
import {
  BurstKind,
  createBurstParticles,
  ParticleItem,
  ParticleStage,
} from './components/ParticleStage';
import { morningAudio, MusicTrackId } from './audio/morningAudio';
import { preloadAllScenes } from './data/morningData';

type AppTab = 'story' | 'care' | 'quotes' | 'ask';

const STORAGE_FAV_KEY = 'vaishu_morning_favorites_v2';
const STORAGE_LOVE_KEY = 'vaishu_morning_love_count_v2';
const STORAGE_WOKE_KEY = 'vaishu_morning_woke_boy_v2';

export default function App() {
  const [opened, setOpened] = useState(false);
  const [activeTab, setActiveTab] = useState<AppTab>('story');
  const [musicOn, setMusicOn] = useState(false);
  const [track, setTrack] = useState<MusicTrackId>('cute_glockenspiel');
  const [particles, setParticles] = useState<ParticleItem[]>([]);

  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_FAV_KEY);
      return saved ? (JSON.parse(saved) as number[]) : [1, 3];
    } catch {
      return [1, 3];
    }
  });

  const [loveCount, setLoveCount] = useState<number>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_LOVE_KEY);
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });

  const [boyWokenToday, setBoyWokenToday] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_WOKE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    preloadAllScenes();
    return () => {
      morningAudio.stopMusic();
    };
  }, []);

  const triggerBurst = useCallback(
    (x: number, y: number, kind: BurstKind, count = 12) => {
      const next = createBurstParticles(x, y, kind, count);
      setParticles((prev) => [...prev.slice(-32), ...next]);
      window.setTimeout(() => {
        const ids = new Set(next.map((p) => p.id));
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 1400);
    },
    []
  );

  const handleOpenMorning = (withMusic: boolean) => {
    setOpened(true);
    setMusicOn(withMusic && morningAudio.getIsPlaying());
    triggerBurst(window.innerWidth * 0.5, window.innerHeight * 0.36, 'love', 16);
    triggerBurst(window.innerWidth * 0.5, window.innerHeight * 0.36, 'petals', 12);
  };

  const handleToggleMusic = () => {
    if (musicOn) {
      morningAudio.stopMusic();
      setMusicOn(false);
    } else {
      const started = morningAudio.startMusic(track);
      setMusicOn(started);
    }
  };

  const handleSwitchMelody = () => {
    const nextTrack: MusicTrackId =
      track === 'cute_glockenspiel' ? 'sleepy_kalimba' : 'cute_glockenspiel';
    setTrack(nextTrack);
    morningAudio.switchTrack(nextTrack);
    if (!musicOn) {
      const started = morningAudio.startMusic(nextTrack);
      setMusicOn(started);
    }
  };

  const handleToggleFavorite = (id: number, x: number, y: number) => {
    setFavorites((prev) => {
      const exists = prev.includes(id);
      const updated = exists ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem(STORAGE_FAV_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage restrictions
      }
      if (!exists) {
        morningAudio.playGigglePing();
        triggerBurst(x, y, 'love', 10);
      }
      return updated;
    });
  };

  const handleLoveAccepted = () => {
    setLoveCount((prev) => {
      const next = prev + 1;
      try {
        window.localStorage.setItem(STORAGE_LOVE_KEY, String(next));
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  const handleWokeUpBoy = () => {
    setBoyWokenToday(true);
    try {
      window.localStorage.setItem(STORAGE_WOKE_KEY, 'true');
    } catch {
      // Ignore storage restrictions
    }
  };

  const switchTab = (tab: AppTab) => {
    if (tab === activeTab) return;
    setActiveTab(tab);
    morningAudio.playPageTurn();
  };

  return (
    <div className="h-[100dvh] overflow-hidden bg-[#FAF7FE] text-[#251838]">
      <ParticleStage particles={particles} ambientActive={opened} />

      <AnimatePresence mode="wait">
        {!opened ? (
          <MorningOpening key="opening" onOpen={handleOpenMorning} />
        ) : (
          <motion.div
            key="main-app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-[100dvh] flex-col overflow-hidden"
          >
            {/* Slim Top Bar (Strict 3-Zone Contract on Desktop, Compact Mobile Bar) */}
            <header className="shrink-0 border-b border-[#E7DCFA] bg-[#FAF7FE]/95 backdrop-blur-md">
              <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-3 px-3.5 sm:px-6 md:h-14 md:gap-8">
                {/* Zone 1: Single-line Brand Wordmark */}
                <button
                  type="button"
                  onClick={() => switchTab('story')}
                  className="shrink-0 font-display text-base font-semibold tracking-tight whitespace-nowrap text-[#251838] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C4DFF] sm:text-lg"
                >
                  Good Morning, Vaishu
                </button>

                {/* Zone 2: 4 Clean Single-Line Desktop Nav Links */}
                <nav
                  aria-label="Primary navigation"
                  className="hidden items-center gap-7 text-sm font-medium md:flex"
                >
                  <button
                    type="button"
                    onClick={() => switchTab('story')}
                    className={`shrink-0 whitespace-nowrap transition-colors ${
                      activeTab === 'story'
                        ? 'font-semibold text-[#7C4DFF] underline decoration-[#7C4DFF]/50 decoration-2 underline-offset-8'
                        : 'text-[#65547E] hover:text-[#251838]'
                    }`}
                  >
                    Our Story
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab('care')}
                    className={`shrink-0 whitespace-nowrap transition-colors ${
                      activeTab === 'care'
                        ? 'font-semibold text-[#7C4DFF] underline decoration-[#7C4DFF]/50 decoration-2 underline-offset-8'
                        : 'text-[#65547E] hover:text-[#251838]'
                    }`}
                  >
                    Wake &amp; Care
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab('quotes')}
                    className={`shrink-0 whitespace-nowrap transition-colors ${
                      activeTab === 'quotes'
                        ? 'font-semibold text-[#7C4DFF] underline decoration-[#7C4DFF]/50 decoration-2 underline-offset-8'
                        : 'text-[#65547E] hover:text-[#251838]'
                    }`}
                  >
                    15 Quotes
                  </button>
                  <button
                    type="button"
                    onClick={() => switchTab('ask')}
                    className={`shrink-0 whitespace-nowrap transition-colors ${
                      activeTab === 'ask'
                        ? 'font-semibold text-[#7C4DFF] underline decoration-[#7C4DFF]/50 decoration-2 underline-offset-8'
                        : 'text-[#65547E] hover:text-[#251838]'
                    }`}
                  >
                    Love or Hate
                  </button>
                </nav>

                {/* Zone 3: Single Primary Audio Action */}
                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={handleToggleMusic}
                    aria-label={musicOn ? 'Pause cute morning music' : 'Play cute morning music'}
                    className={`flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C4DFF] ${
                      musicOn
                        ? 'bg-[#7C4DFF] text-white hover:bg-[#6534EC]'
                        : 'border border-[#E7DCFA] bg-white text-[#251838] hover:bg-[#F3ECFD]'
                    }`}
                  >
                    {musicOn ? (
                      <>
                        <Volume2 className="h-3.5 w-3.5 shrink-0" />
                        <span>Music On</span>
                      </>
                    ) : (
                      <>
                        <VolumeX className="h-3.5 w-3.5 shrink-0" />
                        <span>Play Music</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </header>

            {/* Single-Screen Flex Main Stage (Zero Page Scroll) */}
            <main className="min-h-0 flex-1 overflow-hidden">
              <AnimatePresence mode="wait">
                {activeTab === 'story' && (
                  <motion.div
                    key="tab-story"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full"
                  >
                    <StoryExperience
                      onBurst={triggerBurst}
                      onJumpToCare={() => switchTab('care')}
                      onJumpToLoveGame={() => switchTab('ask')}
                      onJumpToQuotes={() => switchTab('quotes')}
                    />
                  </motion.div>
                )}

                {activeTab === 'care' && (
                  <motion.div
                    key="tab-care"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full"
                  >
                    <WakeCareStage
                      initialCompleted={boyWokenToday}
                      onWokeUp={handleWokeUpBoy}
                      onBurst={triggerBurst}
                    />
                  </motion.div>
                )}

                {activeTab === 'quotes' && (
                  <motion.div
                    key="tab-quotes"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full"
                  >
                    <QuotesDeck
                      favorites={favorites}
                      onToggleFavorite={handleToggleFavorite}
                      onBurst={triggerBurst}
                    />
                  </motion.div>
                )}

                {activeTab === 'ask' && (
                  <motion.div
                    key="tab-ask"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full"
                  >
                    <LoveOrHateStage
                      loveCount={loveCount}
                      onLoveAccepted={handleLoveAccepted}
                      onBurst={triggerBurst}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </main>

            {/* Desktop Quiet Slim Footer (Hidden on Mobile to Maximize Single-Screen Stage) */}
            <footer className="hidden shrink-0 border-t border-[#E7DCFA] bg-[#FAF7FE] md:block">
              <div className="mx-auto flex h-10 max-w-6xl items-center justify-between px-6 text-xs text-[#65547E]">
                <span>
                  For Vaishnovi (my Vaishu &amp; Vaichumba) · Best thing in my life
                </span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={handleSwitchMelody}
                    className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap text-[#65547E] transition-colors hover:text-[#7C4DFF]"
                  >
                    <Music className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      Melody:{' '}
                      {track === 'cute_glockenspiel'
                        ? 'Cute Glockenspiel'
                        : 'Sleepy Kalimba'}
                    </span>
                  </button>
                  <span aria-hidden="true" className="text-[#D8CCF0]">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpened(false)}
                    className="font-medium whitespace-nowrap text-[#65547E] transition-colors hover:text-[#7C4DFF]"
                  >
                    Replay Intro
                  </button>
                </div>
              </div>
            </footer>

            {/* Mobile Compact 4-Tab Bottom Navigation Bar */}
            <nav
              aria-label="Mobile navigation"
              className="pb-safe shrink-0 border-t border-[#E7DCFA] bg-white/95 backdrop-blur-md md:hidden"
            >
              <div className="grid h-14 grid-cols-4 items-center">
                <button
                  type="button"
                  onClick={() => switchTab('story')}
                  className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
                    activeTab === 'story' ? 'text-[#7C4DFF]' : 'text-[#65547E]'
                  }`}
                >
                  <BookOpen
                    className={`h-5 w-5 ${activeTab === 'story' ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
                  />
                  <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                    Story
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => switchTab('care')}
                  className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
                    activeTab === 'care' ? 'text-[#7C4DFF]' : 'text-[#65547E]'
                  }`}
                >
                  <Coffee
                    className={`h-5 w-5 ${activeTab === 'care' ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
                  />
                  <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                    Care
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => switchTab('quotes')}
                  className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
                    activeTab === 'quotes' ? 'text-[#7C4DFF]' : 'text-[#65547E]'
                  }`}
                >
                  <MessageCircleHeart
                    className={`h-5 w-5 ${activeTab === 'quotes' ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
                  />
                  <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                    Quotes
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => switchTab('ask')}
                  className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors ${
                    activeTab === 'ask' ? 'text-[#C93B88]' : 'text-[#65547E]'
                  }`}
                >
                  <Heart
                    className={`h-5 w-5 ${
                      activeTab === 'ask'
                        ? 'fill-[#C93B88] stroke-[2.4]'
                        : 'stroke-[1.9]'
                    }`}
                  />
                  <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap">
                    Love / Hate
                  </span>
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
