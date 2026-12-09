import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, Volume2, VolumeX } from 'lucide-react';
import { SCENE_IMAGES } from '../data/morningData';
import { morningAudio } from '../audio/morningAudio';

interface MorningOpeningProps {
  onOpen: (withMusic: boolean) => void;
}

export function MorningOpening({ onOpen }: MorningOpeningProps) {
  const [opening, setOpening] = useState(false);

  const triggerOpen = (withMusic: boolean) => {
    if (opening) return;
    setOpening(true);

    // Unlock & start Web Audio synchronously inside the user tap gesture
    morningAudio.unlockSync();
    morningAudio.playEnvelopeOpen();
    if (withMusic) {
      morningAudio.startMusic('cute_glockenspiel');
    }

    window.setTimeout(() => {
      onOpen(withMusic);
    }, 360);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: opening ? 0 : 1, scale: opening ? 1.03 : 1 }}
      transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#F5EEFF] via-[#FAF7FE] to-[#F1E7FE] px-4 py-4"
    >
      <div
        className="pointer-events-none absolute top-0 left-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-[#DFC8FF]/45 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute right-0 bottom-0 h-[280px] w-[280px] translate-x-1/4 translate-y-1/4 rounded-full bg-[#F5C6E8]/40 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[360px] text-center">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.06 }}
          className="text-xs font-medium tracking-wide text-[#6E5696]"
        >
          For My Vaishumba · Open This Morning
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.96 }}
          animate={{
            opacity: 1,
            y: opening ? -12 : 0,
            scale: opening ? 1.03 : 1,
          }}
          transition={{ type: 'spring', stiffness: 250, damping: 22, delay: 0.12 }}
          className="mt-3.5 w-full"
        >
          <div className="relative overflow-hidden rounded-[1.75rem] border border-[#E7DCFA] bg-white p-2 shadow-[0_22px_50px_-22px_rgba(124,77,255,0.28)]">
            <div className="relative h-[32dvh] min-h-[185px] max-h-[250px] overflow-hidden rounded-[1.35rem] bg-[#F3ECFD]">
              <img
                src={SCENE_IMAGES.sleepyMorning}
                alt="Early-bird girl baby Vaishu smiling warmly over her sleeping boy baby"
                referrerPolicy="no-referrer"
                className="animate-ken-burns h-full w-full object-cover"
              />
              <div
                className="pointer-events-none absolute right-[16%] bottom-[36%]"
                aria-hidden="true"
              >
                <span
                  className="animate-zzz absolute font-display text-lg font-bold text-[#4B368A] drop-shadow-[0_1px_3px_rgba(255,255,255,0.95)]"
                  style={{ animationDelay: '0s' }}
                >
                  Z
                </span>
                <span
                  className="animate-zzz absolute left-3 top-1 font-display text-sm font-bold text-[#6D56B3] drop-shadow-[0_1px_3px_rgba(255,255,255,0.95)]"
                  style={{ animationDelay: '1.2s' }}
                >
                  z
                </span>
              </div>
              <div
                className="animate-sunbeam pointer-events-none absolute -top-1/2 -left-1/4 h-[180%] w-[75%] bg-gradient-to-r from-transparent via-white/28 to-transparent blur-2xl"
                aria-hidden="true"
              />
            </div>

            <motion.div
              animate={opening ? { scale: 1.3, opacity: 0, rotate: 16 } : { scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="animate-heartbeat relative z-10 mx-auto -mt-6 flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-[#7C4DFF] text-white shadow-lg shadow-[#7C4DFF]/35"
            >
              <Heart className="h-5 w-5 fill-current" />
            </motion.div>

            <div className="px-3 pt-2 pb-3 text-center">
              <h1 className="font-display text-2xl leading-tight font-semibold tracking-tight text-[#251838] sm:text-3xl">
                Good Morning, Vaishu
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-[#65547E] sm:text-sm">
                Your sleepy boy is still dreaming after late-night work—tap open for our cute story, sleepy wake-up care, and 15 love notes for my Vaichumba.
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mt-4 flex flex-col items-center gap-2"
        >
          <button
            type="button"
            onClick={() => triggerOpen(true)}
            className="flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-2xl bg-[#7C4DFF] px-5 py-3 text-sm font-semibold whitespace-nowrap text-white shadow-[0_12px_28px_-10px_rgba(124,77,255,0.55)] transition-transform duration-150 hover:bg-[#6534EC] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7C4DFF] sm:text-base"
          >
            <Volume2 className="h-5 w-5 shrink-0" />
            <span>Open Surprise with Cute Music</span>
          </button>

          <button
            type="button"
            onClick={() => triggerOpen(false)}
            className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-medium whitespace-nowrap text-[#6E5696] transition-colors hover:text-[#251838] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C4DFF]"
          >
            <VolumeX className="h-3.5 w-3.5 shrink-0" />
            <span>Open quietly for now</span>
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
