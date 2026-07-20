import type { AppSlug, LearningApp } from "@/types/learning";

export const learningApps: LearningApp[] = [
  {
    id: "math-rocket",
    slug: "math-rocket",
    name: "Math Rocket",
    shortName: "Rocket",
    description: "Blast through number and symbol math questions.",
    category: "Numbers",
    icon: "Rocket",
    accent: "text-sky-700",
    gradient: "from-sky-300 via-violet-200 to-yellow-200",
    sessionLength: 20,
    rewards: [
      { threshold: 15, label: "Red Rocket" },
      { threshold: 40, label: "Blue Rocket" },
      { threshold: 80, label: "Gold Rocket" }
    ]
  },
  {
    id: "food-fractions",
    slug: "food-fractions",
    name: "Food Fractions",
    shortName: "Fractions",
    description: "Learn halves, thirds, quarters, and more using tasty food.",
    category: "Fractions",
    icon: "Pizza",
    accent: "text-orange-700",
    gradient: "from-orange-200 via-yellow-100 to-emerald-100",
    sessionLength: 10,
    rewards: [
      { threshold: 10, label: "Pizza Pro" },
      { threshold: 25, label: "Cake Cutter" },
      { threshold: 55, label: "Fraction Chef" }
    ]
  },
  {
    id: "emotion-faces",
    slug: "emotion-faces",
    name: "Emotion Faces Game",
    shortName: "Feelings",
    description: "Learn feelings with faces, stories, and calming games.",
    category: "Feelings",
    icon: "Smile",
    accent: "text-pink-700",
    gradient: "from-pink-200 via-yellow-100 to-sky-100",
    sessionLength: 10,
    rewards: [
      { threshold: 5, label: "Feeling Finder" },
      { threshold: 15, label: "Face Matcher" },
      { threshold: 30, label: "Calm Breathing Hero" }
    ]
  },
  {
    id: "time-learning-clock",
    slug: "time-learning-clock",
    name: "Time Learning Clock",
    shortName: "Clock",
    description: "Learn clocks, daily routines, and time with fun games.",
    category: "Time",
    icon: "Clock3",
    accent: "text-indigo-700",
    gradient: "from-indigo-200 via-sky-100 to-yellow-100",
    sessionLength: 10,
    rewards: [
      { threshold: 5, label: "Learn Time Star" },
      { threshold: 15, label: "Clock Helper" },
      { threshold: 30, label: "Time Genius" }
    ]
  }
];

export const getLearningApp = (slug: string): LearningApp | undefined =>
  learningApps.find((app) => app.slug === slug);

export const isAppSlug = (value: string): value is AppSlug =>
  learningApps.some((app) => app.slug === value);

export const getRewardsForStars = (slug: AppSlug, stars: number) => {
  const app = getLearningApp(slug);
  return app?.rewards.filter((reward) => stars >= reward.threshold).map((reward) => reward.label) ?? [];
};
