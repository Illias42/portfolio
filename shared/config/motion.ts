const ease = {
  outExpo: [0.16, 1, 0.3, 1],
  inOutQuart: [0.76, 0, 0.24, 1],
} as const;

export const caseMotion = {
  open: 0.7,
  close: 0.25,
  closeScale: 0.985,
  closeEase: "easeIn",
  grace: 150,
  content: 0.45,
  contentDelay: 0.15,
  contentEase: "easeOut",
  ease: ease.inOutQuart,
} as const;

export const revealMotion = {
  ease: ease.outExpo,
  reveal: 0.9,
  stagger: 0.09,
  lift: 16,
  rise: 1.1,
  rule: 1.4,
  amount: 0.3,
} as const;

export const assistantMotion = {
  ease: ease.outExpo,
  panel: 0.45,
  fade: 0.2,
  lift: 16,
  panelScale: 0.98,
  progress: 1.4,
  sunRise: 1.2,
  wave: { speaking: 0.55, thinking: 1.2, stagger: 0.03 },
} as const;
