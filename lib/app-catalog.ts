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
