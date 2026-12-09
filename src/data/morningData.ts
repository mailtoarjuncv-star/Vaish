export const SCENE_IMAGES = {
  sleepyMorning: '/src/assets/images/couple_sleepy_morning_1796850631547.jpg',
  teaCare: '/src/assets/images/couple_tea_care_1796850635106.jpg',
  bigHug: '/src/assets/images/couple_big_hug_1796850635876.jpg',
  poutSad: '/src/assets/images/couple_pout_sad_1796850635443.jpg',
  happyDance: '/src/assets/images/couple_happy_dance_1796850635856.jpg',
} as const;

export type SceneKey = keyof typeof SCENE_IMAGES;
export type LiveOverlayEffect = 'zzz' | 'steam' | 'sparkle' | 'none';

let preloadStarted = false;

/**
 * Eagerly preloads and decodes all 5 couple illustrations into GPU memory
 * so switching chapters, care phases, or Love/Hate reactions has 0ms flicker.
 */
export function preloadAllScenes(): void {
  if (preloadStarted || typeof window === 'undefined') return;
  preloadStarted = true;

  Object.values(SCENE_IMAGES).forEach((src) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  });
}

export interface StoryChapter {
  id: string;
  number: string;
  label: string;
  title: string;
  narration: string;
  whisper: string;
  scene: SceneKey;
  sceneAlt: string;
  liveEffect: LiveOverlayEffect;
  tapLines: string[];
  isCareBeat?: boolean;
  isQuestionBeat?: boolean;
  isFinale?: boolean;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'early-sunshine',
    number: 'Chapter 01',
    label: 'Early Bird & Sleepy Owl',
    title: 'Good morning, my sweet Vaishu',
    narration:
      'Every morning starts the exact same adorable way: you wake up early looking like pure morning sunshine, while your sleepy boy is still curled up deep under the blanket recovering from late-night work. Even while I am dreaming, my favorite thought is always you.',
    whisper: 'Tap the two babies to hear a sleepy morning murmur!',
    scene: 'sleepyMorning',
    sceneAlt: 'Early-bird girl baby Vaishu smiling over her peacefully sleeping boy baby',
    liveEffect: 'zzz',
    tapLines: [
      'Zzz... love you, Vaishu...',
      'Five more minutes, Vaishumba...',
      'Good morning, sunshine!',
      'Dreaming of my Vaichumba...',
    ],
  },
  {
    id: 'gentle-care',
    number: 'Chapter 02',
    label: 'When I Wake Up Late',
    title: 'Will you take care of your sleepy boy today?',
    narration:
      'After working late into the night, waking up slow feels like climbing a mountain—until I see your smiling face, Vaishu. Please spoil me a tiny bit when I finally rub my eyes awake, tuck me in with patience, and save me a warm morning sip.',
    whisper: 'Try the interactive Wake & Care tab to wake him up yourself!',
    scene: 'teaCare',
    sceneAlt: 'Girl baby Vaishu tucking a warm quilt around her yawning sleepy boy baby beside morning tea',
    liveEffect: 'steam',
    tapLines: [
      'Wait... is that warm tea, Vaishu?',
      'Best caretaker in the universe!',
      'Thank you for being so sweet to me!',
      'Mmm... waking up slowly now...',
    ],
    isCareBeat: true,
  },
  {
    id: 'best-thing',
    number: 'Chapter 03',
    label: 'From My Whole Heart',
    title: 'Vaishumba, you are the best thing in my life',
    narration:
      'Let me say this clearly without any jokes for a second: I love you so, so much, Vaichumba. Your kindness, your laugh, the way you care for me even when I sleep late after night work—having you by my side is truly the greatest blessing I have ever gotten in my entire life.',
    whisper: 'Tap for a giant, never-letting-go couple hug!',
    scene: 'bigHug',
    sceneAlt: 'Girl baby Vaishu and boy baby wrapping each other in a radiant sunlit morning hug',
    liveEffect: 'sparkle',
    tapLines: [
      'I love you so much, Vaishumba!',
      'You are the best thing in my life!',
      'Tightest hug for my Vaichumba!',
      'Forever grateful for you, Vaishu!',
    ],
  },
  {
    id: 'morning-survey',
    number: 'Chapter 04',
    label: 'The Cute Couple Question',
    title: 'Before your happy day begins, Vaishu...',
    narration:
      'Both little babies have one tiny, super-important morning question for you. Choose with your whole heart—one button starts a happy meadow dance, and the other unlocks maximum double puppy-eye pouting!',
    whisper: 'Ready to test Love ❤️ or Hate 😢?',
    scene: 'bigHug',
    sceneAlt: 'Both babies waiting eagerly for Vaishu to answer the Love or Hate question',
    liveEffect: 'sparkle',
    tapLines: [
      'Tap the big red heart, Vaishu!',
      'Please don’t make us pout!',
      'Vaichumba knows the right answer!',
    ],
    isQuestionBeat: true,
  },
  {
    id: 'happy-day',
    number: 'Chapter 05',
    label: 'Vaishu’s Happy Day',
    title: 'Have the brightest, happiest day, Vaichumba',
    narration:
      'May today bring you easy hours, sweet laughs, warm moments, and zero stress, Vaishu. Go shine bright like you always do—and know that your sleepy husband is cheering for you and loving you endlessly every single minute.',
    whisper: 'Tap the meadow babies to shower petals & hearts!',
    scene: 'happyDance',
    sceneAlt: 'Girl baby Vaishu and boy baby holding hands and twirling in a sunlit wildflower meadow',
    liveEffect: 'sparkle',
    tapLines: [
      'Happiest day to my Vaishu!',
      'Love you endlessly, Vaishumba!',
      'Best wife in the whole world!',
      'Twirling with joy for Vaichumba!',
    ],
    isFinale: true,
  },
];

export interface CareAction {
  id: 'blanket' | 'tea' | 'kiss' | 'hug';
  label: string;
  shortHint: string;
  boyReply: string;
  progressGain: number;
}

export const WAKE_CARE_ACTIONS: CareAction[] = [
  {
    id: 'blanket',
    label: 'Tuck Blanket',
    shortHint: 'Keep him cozy',
    boyReply: 'Mmm... thank you, Vaishu. You always tuck the blanket in the warmest way...',
    progressGain: 25,
  },
  {
    id: 'tea',
    label: 'Bring Warm Tea',
    shortHint: 'Wake his sleepy eyes',
    boyReply: 'Wait... I smell warm morning tea! Only my sweet Vaichumba spoils me like this.',
    progressGain: 25,
  },
  {
    id: 'kiss',
    label: 'Forehead Kiss',
    shortHint: 'Instant happy blush',
    boyReply: 'Hehe, okay okay—I am smiling with my eyes closed now, Vaishumba!',
    progressGain: 25,
  },
  {
    id: 'hug',
    label: 'Big Morning Hug',
    shortHint: 'Wake up completely',
    boyReply: 'Wide awake now! Coming straight into your arms, my Vaishu—I love you so much!',
    progressGain: 25,
  },
];

export interface MorningQuote {
  id: number;
  category: string;
  text: string;
  babyNote: string;
  scene: SceneKey;
}

export const FUNNY_LOVING_QUOTES: MorningQuote[] = [
  {
    id: 1,
    category: 'My Whole Heart',
    text: 'Good morning, Vaishumba! Just in case I did not say it loud enough yesterday: I love you so much, and you are truly the best thing I have ever gotten in my life.',
    babyNote: '100% truth from your sleepy husband.',
    scene: 'bigHug',
  },
  {
    id: 2,
    category: 'Early Bird & Night Owl',
    text: 'Good morning, Vaishu! Thank you for being my bright sunrise while I am still fighting gravity under the blanket after late-night work.',
    babyNote: 'Zzz... please keep loving your sleepy boy.',
    scene: 'sleepyMorning',
  },
  {
    id: 3,
    category: 'Official Care Request',
    text: 'Dear Vaichumba, when I finally stumble out of bed late today with wild bedhead, kindly handle with warm tea, soft hugs, and zero judgment.',
    babyNote: 'Fragile husband—requires extra Vaishu care.',
    scene: 'teaCare',
  },
  {
    id: 4,
    category: 'Sunrise Competition',
    text: 'Scientifically speaking, Vaishu, the morning sun only shows up to compete with your smile—and honestly, the sun loses every single day.',
    babyNote: 'Baby verdict: Vaishu wins 1st place again.',
    scene: 'happyDance',
  },
  {
    id: 5,
    category: 'Night Work Fuel',
    text: 'Even during the longest late-night work hours, knowing I get to wake up to my Vaishumba makes every tired minute completely worth it.',
    babyNote: 'You are my favorite recharge battery.',
    scene: 'bigHug',
  },
  {
    id: 6,
    category: 'Blanket Negotiations',
    text: 'Good morning to my soulmate, my best friend, and the sweetest human who somehow still lets me sleep in after late nights without throwing cold water on me.',
    babyNote: 'Elite-level wife patience unlocked.',
    scene: 'sleepyMorning',
  },
  {
    id: 7,
    category: 'Forecast for Vaishu',
    text: 'Today’s official forecast for Vaishu: 100% chance of being ridiculously adored, followed by sweet laughs and strictly zero stress.',
    babyNote: 'Only sunshine and hugs allowed today.',
    scene: 'happyDance',
  },
  {
    id: 8,
    category: 'Dessert Treaty',
    text: 'Vaichumba, you are the only person in the universe I will gladly hand the last bite of dessert to—okay fine, you can have the last three bites.',
    babyNote: 'Signed and sealed by your boy baby.',
    scene: 'teaCare',
  },
  {
    id: 9,
    category: 'Overtime Love',
    text: 'If loving you were a job, Vaishu, I would happily pull double shifts, weekend overtime, and politely reject every single day off.',
    babyNote: 'Still obsessed with you every morning.',
    scene: 'bigHug',
  },
  {
    id: 10,
    category: 'Breaking News',
    text: 'Breaking morning news: Vaishu woke up early and instantly boosted global cuteness by 500%. Her sleepy husband remains deeply proud from under his pillow.',
    babyNote: 'Confirmed by two tiny chubby babies.',
    scene: 'sleepyMorning',
  },
  {
    id: 11,
    category: 'Double Pout Shield',
    text: 'If anything tries to annoy you today, Vaishu, send it straight to us—me and the baby will deploy emergency double puppy-eye pouts immediately.',
    babyNote: 'Protected by maximum cute security.',
    scene: 'poutSad',
  },
  {
    id: 12,
    category: 'Wake-Up Magic',
    text: 'Forget alarm clocks—the sound of my Vaishumba calling my name softly in the morning is the only alarm I ever want to wake up to.',
    babyNote: 'Snooze button permanently retired for you.',
    scene: 'teaCare',
  },
  {
    id: 13,
    category: 'Best Blessing',
    text: 'Out of every good thing life has ever handed me, marrying you, Vaishu, sits miles ahead at number one. Thank you for being mine.',
    babyNote: 'Forever lucky to call you my Vaichumba.',
    scene: 'bigHug',
  },
  {
    id: 14,
    category: 'Cheesy Poetry',
    text: 'Roses are red, night shifts run late, waking up to my Vaishu makes every single day great.',
    babyNote: 'Poetry level: super cheesy, 1000% true.',
    scene: 'happyDance',
  },
  {
    id: 15,
    category: 'Every Single Day',
    text: 'Have the happiest, softest, brightest morning, Vaishumba. I love you more than words can fit on a screen—always and forever.',
    babyNote: 'Sending 10,000 hugs from your sleepy boy.',
    scene: 'happyDance',
  },
];

export interface LovePromptRound {
  question: string;
  subtext: string;
  loveResponseTitle: string;
  loveResponseMessage: string;
  badgeText: string;
}

export const LOVE_PROMPT_ROUNDS: LovePromptRound[] = [
  {
    question: 'Vaishu, do you love your sleepy husband this morning?',
    subtext: 'Choose gently—both little babies are watching with very big eyes.',
    loveResponseTitle: 'Yay! I love you so much, Vaishumba!',
    loveResponseMessage:
      'You just made my whole day before I even finished rubbing my sleepy eyes! Thank you for being the best thing in my life, Vaichumba—sending endless kisses and hugs.',
    badgeText: 'Certified Couple Love · 100% Pure Joy',
  },
  {
    question: 'Will you take care of your sleepy boy when I wake up late today?',
    subtext: 'Night work was long—one warm smile from Vaishu fixes everything.',
    loveResponseTitle: 'Best caretaker in the universe!',
    loveResponseMessage:
      'Sleepy husband officially rescued by Vaishu! I promise to wake up with the biggest hug just for you, my sweet Vaichumba.',
    badgeText: 'Sleepy Boy Care Promise · Accepted',
  },
  {
    question: 'Do you promise to have the happiest, brightest day today, Vaishu?',
    subtext: 'Zero stress, big smiles, and lots of love all day long.',
    loveResponseTitle: 'Happy Day officially activated!',
    loveResponseMessage:
      'Go shine bright, Vaishumba! Remember you are loved beyond measure every single hour of the day.',
    badgeText: 'Vaishu’s Happy Day · Unlocked',
  },
];

export const HATE_ESCALATIONS: string[] = [
  'Wait Vaishu... did your thumb slip?! Look at both of us pouting now 😢',
  'Oh no! Even the teddy bear is heartbroken, Vaishumba! Reconsider immediately!',
  'Error 404: Hate is strictly forbidden before your sleepy boy wakes up!',
  'Okay Vaichumba, what if I promise extra hugs, favorite snacks, and foot massages?',
  'Look! The Hate button is getting shy and hopping away from you!',
  'Nice try, Vaishu—double puppy-eye pout has 999% cute persuasion power!',
  'Officially overruled by the Baby Court of Love! Tap that warm heart, Vaichumba!',
];
