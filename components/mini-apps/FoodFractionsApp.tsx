"use client";

import { CheckCircle2, Loader2, PartyPopper, RotateCcw, Star, Trophy, Volume2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { initializeSpeechVoices, speakText, stopSpeaking } from "@/lib/speech";
import { saveLearningSession } from "@/lib/supabase/progress-client";
import type { AppProgress, ChildProfile, LearningApp } from "@/types/learning";

type FoodVisualStyle = "circle" | "bar" | "cookie";

type FoodItem = {
  id: string;
  name: string;
  visual: FoodVisualStyle;
  baseColor: string;
  highlightColor: string;
  borderColor: string;
};

type FractionValue = {
  label: string;
  name: string;
  numerator: number;
  denominator: number;
};

type Lesson = FractionValue & {
  title: string;
  foodId: string;
  explanation: string;
};

type QuizQuestion = {
  id: string;
  question: string;
  options: QuizOption[];
  foodId: string;
  numerator: number;
  denominator: number;
  explanation: string;
};

type FoodFractionsSection = "menu" | "learn" | "visualizer" | "quiz";

type QuizQuestionTemplate = {
  id: string;
  question: string;
  correctAnswer: string;
  distractors: string[];
  foodId: string;
  numerator: number;
  denominator: number;
  explanation: string;
};

type QuizOption = {
  label: string;
  isCorrect: boolean;
};

const quizRoundLength = 10;

const foodItems: FoodItem[] = [
  {
    id: "pizza",
    name: "Pizza",
    visual: "circle",
    baseColor: "#fde68a",
    highlightColor: "#fb923c",
    borderColor: "#d97706"
  },
  {
    id: "cake",
    name: "Cake",
    visual: "bar",
    baseColor: "#fbcfe8",
    highlightColor: "#f472b6",
    borderColor: "#be185d"
  },
  {
    id: "chocolate",
    name: "Chocolate bar",
    visual: "bar",
    baseColor: "#c08457",
    highlightColor: "#7c2d12",
    borderColor: "#431407"
  },
  {
    id: "apple",
    name: "Apple slices",
    visual: "bar",
    baseColor: "#fecdd3",
    highlightColor: "#fb7185",
    borderColor: "#be123c"
  },
  {
    id: "sandwich",
    name: "Sandwich",
    visual: "bar",
    baseColor: "#fde68a",
    highlightColor: "#86efac",
    borderColor: "#ca8a04"
  },
  {
    id: "cookies",
    name: "Cookies",
    visual: "cookie",
    baseColor: "#fcd34d",
    highlightColor: "#d97706",
    borderColor: "#92400e"
  },
  {
    id: "watermelon",
    name: "Watermelon",
    visual: "circle",
    baseColor: "#bbf7d0",
    highlightColor: "#fb7185",
    borderColor: "#16a34a"
  },
  {
    id: "pie",
    name: "Pie",
    visual: "circle",
    baseColor: "#fed7aa",
    highlightColor: "#f97316",
    borderColor: "#9a3412"
  },
  {
    id: "dosa",
    name: "Dosa",
    visual: "circle",
    baseColor: "#fef3c7",
    highlightColor: "#f59e0b",
    borderColor: "#b45309"
  },
  {
    id: "chapati",
    name: "Chapati",
    visual: "circle",
    baseColor: "#fde68a",
    highlightColor: "#d97706",
    borderColor: "#92400e"
  },
  {
    id: "orange",
    name: "Orange slices",
    visual: "bar",
    baseColor: "#fed7aa",
    highlightColor: "#fb923c",
    borderColor: "#ea580c"
  },
  {
    id: "banana",
    name: "Banana pieces",
    visual: "bar",
    baseColor: "#fef9c3",
    highlightColor: "#facc15",
    borderColor: "#ca8a04"
  }
];

const fractionOptions: FractionValue[] = [
  { label: "1/2", name: "one half", numerator: 1, denominator: 2 },
  { label: "1/3", name: "one third", numerator: 1, denominator: 3 },
  { label: "1/4", name: "one quarter", numerator: 1, denominator: 4 },
  { label: "2/4", name: "two quarters", numerator: 2, denominator: 4 },
  { label: "3/4", name: "three quarters", numerator: 3, denominator: 4 }
];

const lessons: Lesson[] = [
  {
    title: "Whole",
    label: "1 whole",
    name: "one whole",
    numerator: 1,
    denominator: 1,
    foodId: "pizza",
    explanation: "One whole pizza means nothing is missing."
  },
  {
    title: "Half",
    label: "1/2",
    name: "one half",
    numerator: 1,
    denominator: 2,
    foodId: "sandwich",
    explanation: "Half means the sandwich is cut into 2 equal pieces and you choose 1."
  },
  {
    title: "Third",
    label: "1/3",
    name: "one third",
    numerator: 1,
    denominator: 3,
    foodId: "cake",
    explanation: "Third means the cake is cut into 3 equal pieces and you choose 1."
  },
  {
    title: "Quarter",
    label: "1/4",
    name: "one quarter",
    numerator: 1,
    denominator: 4,
    foodId: "chocolate",
    explanation: "Quarter means the chocolate bar is cut into 4 equal pieces and you choose 1."
  },
  {
    title: "Two Quarters",
    label: "2/4",
    name: "two quarters",
    numerator: 2,
    denominator: 4,
    foodId: "watermelon",
    explanation: "Two quarters means 2 of the 4 equal pieces are chosen."
  },
  {
    title: "Three Quarters",
    label: "3/4",
    name: "three quarters",
    numerator: 3,
    denominator: 4,
    foodId: "cookies",
    explanation: "Three quarters means 3 of the 4 equal pieces are chosen."
  }
];

const questionBank: QuizQuestionTemplate[] = [
  {
    id: "pizza-half-eaten",
    question: "If a pizza is cut into 2 equal pieces and you eat 1 piece, what fraction did you eat?",
    correctAnswer: "1/2",
    distractors: ["1/3", "1/4", "3/4"],
    foodId: "pizza",
    numerator: 1,
    denominator: 2,
    explanation: "A half means 1 out of 2 equal pieces."
  },
  {
    id: "cake-third-piece",
    question: "A cake is cut into 3 equal pieces. You choose 1 piece. What fraction is that?",
    correctAnswer: "1/3",
    distractors: ["1/2", "1/4", "3/4"],
    foodId: "cake",
    numerator: 1,
    denominator: 3,
    explanation: "One third means 1 out of 3 equal pieces."
  },
  {
    id: "chocolate-three-quarters",
    question: "A chocolate bar has 4 equal pieces. You eat 3 pieces. What fraction did you eat?",
    correctAnswer: "3/4",
    distractors: ["1/4", "2/4", "1/3"],
    foodId: "chocolate",
    numerator: 3,
    denominator: 4,
    explanation: "Three quarters means 3 out of 4 equal pieces."
  },
  {
    id: "cake-whole",
    question: "Which answer shows one whole cake?",
    correctAnswer: "Nothing missing",
    distractors: ["1 piece out of 4", "1 piece out of 3", "1 piece out of 2"],
    foodId: "cake",
    numerator: 1,
    denominator: 1,
    explanation: "One whole means all the pieces are still there."
  },
  {
    id: "sandwich-one-quarter",
    question: "If a sandwich is cut into 4 equal pieces and you take 1 piece, what is it called?",
    correctAnswer: "one quarter",
    distractors: ["one half", "one third", "three quarters"],
    foodId: "sandwich",
    numerator: 1,
    denominator: 4,
    explanation: "One quarter means 1 out of 4 equal pieces."
  },
  {
    id: "watermelon-two-quarters",
    question: "A watermelon is cut into 4 equal slices. You pick 2 slices. What fraction is that?",
    correctAnswer: "2/4",
    distractors: ["1/4", "3/4", "1/3"],
    foodId: "watermelon",
    numerator: 2,
    denominator: 4,
    explanation: "Two quarters means 2 out of 4 equal pieces."
  },
  {
    id: "cookies-one-third",
    question: "A cookie plate has 3 equal cookie parts. You choose 1 part. What fraction did you choose?",
    correctAnswer: "1/3",
    distractors: ["1/2", "1/4", "2/4"],
    foodId: "cookies",
    numerator: 1,
    denominator: 3,
    explanation: "One third means 1 out of 3 equal parts."
  },
  {
    id: "pizza-three-of-four",
    question: "Which fraction means 3 of 4 equal pizza pieces?",
    correctAnswer: "3/4",
    distractors: ["1/4", "2/4", "1/2"],
    foodId: "pizza",
    numerator: 3,
    denominator: 4,
    explanation: "Three of four equal pieces is three quarters."
  },
  {
    id: "apple-half-left",
    question: "An apple is cut into 2 equal slices. You eat 1 slice. What fraction is left for later?",
    correctAnswer: "1/2",
    distractors: ["1/3", "1/4", "3/4"],
    foodId: "apple",
    numerator: 1,
    denominator: 2,
    explanation: "One slice out of 2 equal slices is one half."
  },
  {
    id: "chocolate-two-quarters-half",
    question: "Which fraction is the same size as one half?",
    correctAnswer: "2/4",
    distractors: ["1/4", "3/4", "1/3"],
    foodId: "chocolate",
    numerator: 2,
    denominator: 4,
    explanation: "Two quarters cover the same amount as one half."
  },
  {
    id: "pie-one-quarter",
    question: "A pie is cut into 4 equal slices. You take 1 slice. What fraction did you take?",
    correctAnswer: "1/4",
    distractors: ["1/2", "1/3", "3/4"],
    foodId: "pie",
    numerator: 1,
    denominator: 4,
    explanation: "One quarter means 1 out of 4 equal slices."
  },
  {
    id: "dosa-half",
    question: "A dosa is folded into 2 equal parts. You eat 1 part. What fraction did you eat?",
    correctAnswer: "1/2",
    distractors: ["1/3", "1/4", "2/4"],
    foodId: "dosa",
    numerator: 1,
    denominator: 2,
    explanation: "A half means 1 out of 2 equal parts."
  },
  {
    id: "chapati-third",
    question: "A chapati is split into 3 equal pieces. You take 1 piece. What fraction is that?",
    correctAnswer: "1/3",
    distractors: ["1/2", "1/4", "3/4"],
    foodId: "chapati",
    numerator: 1,
    denominator: 3,
    explanation: "One third means 1 out of 3 equal pieces."
  },
  {
    id: "orange-three-quarters",
    question: "Orange slices are split into 4 equal groups. You choose 3 groups. What fraction did you choose?",
    correctAnswer: "3/4",
    distractors: ["1/4", "2/4", "1/3"],
    foodId: "orange",
    numerator: 3,
    denominator: 4,
    explanation: "Three quarters means 3 out of 4 equal groups."
  },
  {
    id: "banana-two-quarters",
    question: "Banana pieces are split into 4 equal groups. You choose 2 groups. What fraction is that?",
    correctAnswer: "2/4",
    distractors: ["1/4", "3/4", "1/3"],
    foodId: "banana",
    numerator: 2,
    denominator: 4,
    explanation: "Two quarters means 2 out of 4 equal groups."
  },
  {
    id: "cookies-whole",
    question: "All the cookies are still on the plate. What amount do you have?",
    correctAnswer: "one whole",
    distractors: ["one half", "one third", "one quarter"],
    foodId: "cookies",
    numerator: 1,
    denominator: 1,
    explanation: "One whole means nothing is missing."
  },
  {
    id: "cake-two-quarters",
    question: "A cake has 4 equal pieces. You put 2 pieces on a plate. What fraction is on the plate?",
    correctAnswer: "2/4",
    distractors: ["1/4", "3/4", "1/3"],
    foodId: "cake",
    numerator: 2,
    denominator: 4,
    explanation: "Two pieces out of 4 equal pieces is two quarters."
  },
  {
    id: "pizza-quarter-name",
    question: "A pizza is cut into 4 equal pieces. What do we call 1 piece?",
    correctAnswer: "one quarter",
    distractors: ["one half", "one third", "one whole"],
    foodId: "pizza",
    numerator: 1,
    denominator: 4,
    explanation: "One out of 4 equal pieces is called one quarter."
  },
  {
    id: "pie-one-third",
    question: "A pie is cut into 3 equal slices. You eat 1 slice. What fraction did you eat?",
    correctAnswer: "1/3",
    distractors: ["1/2", "1/4", "2/4"],
    foodId: "pie",
    numerator: 1,
    denominator: 3,
    explanation: "One third means 1 out of 3 equal slices."
  },
  {
    id: "sandwich-three-quarters",
    question: "A sandwich has 4 equal pieces. You pack 3 pieces for lunch. What fraction did you pack?",
    correctAnswer: "3/4",
    distractors: ["1/4", "2/4", "1/3"],
    foodId: "sandwich",
    numerator: 3,
    denominator: 4,
    explanation: "Three quarters means 3 out of 4 equal pieces."
  },
  {
    id: "dosa-share-half",
    question: "You share a dosa equally with one friend. What fraction does each person get?",
    correctAnswer: "1/2",
    distractors: ["1/3", "1/4", "3/4"],
    foodId: "dosa",
    numerator: 1,
    denominator: 2,
    explanation: "Sharing into 2 equal parts gives each person one half."
  },
  {
    id: "chocolate-eat-two",
    question: "A chocolate bar has 4 equal squares. You eat 2 squares. What fraction did you eat?",
    correctAnswer: "2/4",
    distractors: ["1/4", "3/4", "1/3"],
    foodId: "chocolate",
    numerator: 2,
    denominator: 4,
    explanation: "Two out of 4 equal squares is two quarters."
  },
  {
    id: "watermelon-whole",
    question: "Which answer means the whole watermelon is still there?",
    correctAnswer: "one whole",
    distractors: ["1/2", "1/3", "1/4"],
    foodId: "watermelon",
    numerator: 1,
    denominator: 1,
    explanation: "One whole means all the pieces are still there."
  },
  {
    id: "orange-one-quarter",
    question: "Orange slices are split into 4 equal groups. You take 1 group. What fraction is that?",
    correctAnswer: "1/4",
    distractors: ["1/2", "1/3", "3/4"],
    foodId: "orange",
    numerator: 1,
    denominator: 4,
    explanation: "One quarter means 1 out of 4 equal groups."
  },
  {
    id: "chapati-three-quarters",
    question: "A chapati is cut into 4 equal parts. You keep 3 parts. What fraction did you keep?",
    correctAnswer: "3/4",
    distractors: ["1/4", "2/4", "1/3"],
    foodId: "chapati",
    numerator: 3,
    denominator: 4,
    explanation: "Three quarters means 3 out of 4 equal parts."
  },
  {
    id: "banana-one-third",
    question: "Banana pieces are split into 3 equal groups. You eat 1 group. What fraction did you eat?",
    correctAnswer: "1/3",
    distractors: ["1/2", "1/4", "2/4"],
    foodId: "banana",
    numerator: 1,
    denominator: 3,
    explanation: "One third means 1 out of 3 equal groups."
  },
  {
    id: "pizza-half-left-four",
    question: "A pizza has 4 equal pieces. Two pieces are eaten. What fraction is left?",
    correctAnswer: "2/4",
    distractors: ["1/4", "3/4", "1/3"],
    foodId: "pizza",
    numerator: 2,
    denominator: 4,
    explanation: "Two out of 4 equal pieces are left, so that is two quarters."
  },
  {
    id: "cake-three-left",
    question: "A cake has 4 equal pieces. One piece is gone. What fraction is left?",
    correctAnswer: "3/4",
    distractors: ["1/4", "2/4", "1/3"],
    foodId: "cake",
    numerator: 3,
    denominator: 4,
    explanation: "Three out of 4 equal pieces are left, so that is three quarters."
  },
  {
    id: "pie-bigger-three-quarters",
    question: "Which is bigger: 3/4 of a pie or 1/4 of a pie?",
    correctAnswer: "3/4",
    distractors: ["1/4", "They are the same", "1/3"],
    foodId: "pie",
    numerator: 3,
    denominator: 4,
    explanation: "Three quarters is bigger because it has 3 pieces out of 4."
  },
  {
    id: "apple-whole",
    question: "All apple slices are still on the plate. What amount is shown?",
    correctAnswer: "one whole",
    distractors: ["one half", "one third", "one quarter"],
    foodId: "apple",
    numerator: 1,
    denominator: 1,
    explanation: "One whole means all the apple slices are still there."
  },
  {
    id: "sandwich-half",
    question: "A sandwich is cut into 2 equal pieces. You take 1 piece. What fraction is that?",
    correctAnswer: "1/2",
    distractors: ["1/3", "1/4", "3/4"],
    foodId: "sandwich",
    numerator: 1,
    denominator: 2,
    explanation: "One out of 2 equal pieces is one half."
  },
  {
    id: "cookies-two-quarters",
    question: "Cookies are split into 4 equal groups. Two groups are on the plate. What fraction is on the plate?",
    correctAnswer: "2/4",
    distractors: ["1/4", "3/4", "1/3"],
    foodId: "cookies",
    numerator: 2,
    denominator: 4,
    explanation: "Two out of 4 equal groups is two quarters."
  },
  {
    id: "dosa-quarter",
    question: "A dosa is cut into 4 equal pieces. One piece has chutney. What fraction has chutney?",
    correctAnswer: "1/4",
    distractors: ["1/2", "1/3", "3/4"],
    foodId: "dosa",
    numerator: 1,
    denominator: 4,
    explanation: "One out of 4 equal pieces is one quarter."
  },
  {
    id: "chapati-both-halves",
    question: "A chapati is cut into 2 equal pieces. You choose both pieces. What amount did you choose?",
    correctAnswer: "one whole",
    distractors: ["one half", "one third", "one quarter"],
    foodId: "chapati",
    numerator: 1,
    denominator: 1,
    explanation: "Choosing both halves gives you one whole chapati."
  },
  {
    id: "orange-all-thirds",
    question: "Orange slices are split into 3 equal groups. You choose all 3 groups. What amount did you choose?",
    correctAnswer: "one whole",
    distractors: ["1/2", "1/3", "1/4"],
    foodId: "orange",
    numerator: 1,
    denominator: 1,
    explanation: "All 3 groups together make one whole."
  },
  {
    id: "banana-three-quarters",
    question: "Banana pieces are split into 4 equal groups. You eat 3 groups. What fraction did you eat?",
    correctAnswer: "3/4",
    distractors: ["1/4", "2/4", "1/3"],
    foodId: "banana",
    numerator: 3,
    denominator: 4,
    explanation: "Three out of 4 equal groups is three quarters."
  }
];

const shuffleArray = <T,>(items: T[]) => {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  return shuffled;
};

const buildQuizQuestion = (template: QuizQuestionTemplate): QuizQuestion => ({
  id: template.id,
  question: template.question,
  foodId: template.foodId,
  numerator: template.numerator,
  denominator: template.denominator,
  explanation: template.explanation,
  options: shuffleArray([
    { label: template.correctAnswer, isCorrect: true },
    ...template.distractors.map((label) => ({ label, isCorrect: false }))
  ])
});

const getRandomQuizQuestions = () =>
  shuffleArray(questionBank)
    .slice(0, quizRoundLength)
    .map(buildQuizQuestion);

const fallbackQuizQuestion = buildQuizQuestion(questionBank[0]);

const getFood = (foodId: string) => foodItems.find((item) => item.id === foodId) ?? foodItems[0];

const spokenAnswers: Record<string, string> = {
  "1/2": "one half",
  "1/3": "one third",
  "1/4": "one quarter",
  "2/4": "two quarters",
  "3/4": "three quarters",
  "one whole": "one whole",
  "Nothing missing": "nothing missing"
};

const getSpokenAnswer = (answer: string) => spokenAnswers[answer] ?? answer;

function FoodVisual({
  food,
  numerator,
  denominator,
  compact = false
}: {
  food: FoodItem;
  numerator: number;
  denominator: number;
  compact?: boolean;
}) {
  const parts = Array.from({ length: denominator }, (_, index) => index);
  const highlightedPercent = Math.round((numerator / denominator) * 100);

  if (food.visual === "circle") {
    return (
      <div
        aria-label={`${food.name} showing ${numerator} of ${denominator} equal pieces`}
        className={`relative mx-auto aspect-square rounded-full border-[10px] shadow-[0_8px_0_rgba(20,33,61,0.10)] ${
          compact ? "w-28" : "w-full max-w-72"
        }`}
        role="img"
        style={{
          background: `conic-gradient(${food.highlightColor} 0 ${highlightedPercent}%, ${food.baseColor} ${highlightedPercent}% 100%)`,
          borderColor: food.borderColor
        }}
      >
        {denominator > 1
          ? parts.map((part) => (
              <span
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 h-1/2 w-1 rounded-full bg-white/85"
                key={part}
                style={{
                  transform: `translateX(-50%) rotate(${(360 / denominator) * part}deg)`,
                  transformOrigin: "50% 0"
                }}
              />
            ))
          : null}
        <span className="absolute inset-[37%] rounded-full bg-white/75" />
      </div>
    );
  }

  return (
    <div
      aria-label={`${food.name} showing ${numerator} of ${denominator} equal pieces`}
      className={`mx-auto grid gap-2 rounded-lg border-[6px] bg-white/75 p-2 shadow-[0_8px_0_rgba(20,33,61,0.10)] ${
        compact ? "w-32" : "w-full max-w-80"
      } ${food.visual === "cookie" ? "grid-flow-col" : ""}`}
      role="img"
      style={{
        borderColor: food.borderColor,
        gridTemplateColumns: `repeat(${denominator}, minmax(0, 1fr))`
      }}
    >
      {parts.map((part) => {
        const highlighted = part < numerator;
        return (
          <span
            aria-hidden="true"
            className={`${compact ? "min-h-12" : "min-h-24"} ${
              food.visual === "cookie" ? "aspect-square rounded-full" : "rounded-lg"
            }`}
            key={part}
            style={{
              backgroundColor: highlighted ? food.highlightColor : food.baseColor,
              boxShadow: "inset 0 -8px 0 rgba(20, 33, 61, 0.10)"
            }}
          />
        );
      })}
    </div>
  );
}

export function FoodFractionsApp({
  app,
  child,
  initialProgress
}: {
  app: LearningApp;
  child: ChildProfile;
  initialProgress?: AppProgress;
}) {
  const [activeSection, setActiveSection] = useState<FoodFractionsSection>("menu");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [selectedFoodId, setSelectedFoodId] = useState("pizza");
  const [selectedFractionLabel, setSelectedFractionLabel] = useState("1/2");
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [startedAt, setStartedAt] = useState(() => Date.now());

  const selectedFood = getFood(selectedFoodId);
  const selectedFraction =
    fractionOptions.find((fraction) => fraction.label === selectedFractionLabel) ?? fractionOptions[0];
  const quizQuestionCount = quizQuestions.length || quizRoundLength;
  const completed = activeSection === "quiz" && quizQuestions.length > 0 && quizIndex >= quizQuestions.length;
  const currentQuestion = quizQuestions[Math.min(quizIndex, Math.max(quizQuestions.length - 1, 0))] ?? fallbackQuizQuestion;
  const currentFood = getFood(currentQuestion.foodId);
  const quizCompletionNarration = "Great work! You finished the Food Fractions quiz.";
  const quizNarration = completed ? quizCompletionNarration : currentQuestion.question;
  const totalStarsAfterSession = (initialProgress?.stars ?? 0) + stars;
  const newlyUnlocked = useMemo(
    () =>
      app.rewards
        .filter(
          (reward) =>
            (initialProgress?.stars ?? 0) < reward.threshold && totalStarsAfterSession >= reward.threshold
        )
        .map((reward) => reward.label),
    [app.rewards, initialProgress?.stars, totalStarsAfterSession]
  );

  const narrate = useCallback(
    (text: string, force = false) => {
      if (force || voiceEnabled) {
        speakText(text);
      }
    },
    [voiceEnabled]
  );

  useEffect(() => {
    const cleanupVoices = initializeSpeechVoices();

    return () => {
      cleanupVoices();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (activeSection !== "quiz") {
      stopSpeaking();
      return;
    }

    if (!voiceEnabled) {
      stopSpeaking();
      return;
    }

    if (selectedAnswer && !completed) {
      return;
    }

    speakText(quizNarration);
  }, [activeSection, completed, quizNarration, selectedAnswer, voiceEnabled]);

  const chooseAnswer = (option: QuizOption) => {
    if (selectedAnswer || completed) {
      return;
    }

    const correct = option.isCorrect;
    const nextStreak = correct ? streak + 1 : 0;
    const correctAnswer = currentQuestion.options.find((item) => item.isCorrect)?.label ?? "";

    setSelectedAnswer(option.label);
    setFeedback(correct ? "correct" : "incorrect");
    setScore((current) => current + (correct ? 10 + Math.min(streak, 5) : 0));
    setStars((current) => current + (correct ? 1 : 0));
    setStreak(nextStreak);
    setBestStreak((current) => Math.max(current, nextStreak));
    narrate(
      correct
        ? `Great job! That is correct. ${currentQuestion.explanation}`
        : `Good try. The correct answer is ${getSpokenAnswer(correctAnswer)}. ${currentQuestion.explanation}`
    );
  };

  const goToNextQuestion = () => {
    setSelectedAnswer(null);
    setFeedback(null);
    setQuizIndex((current) => current + 1);
  };

  const startQuiz = () => {
    setQuizQuestions(getRandomQuizQuestions());
    setStartedAt(Date.now());
    setQuizIndex(0);
    setSelectedAnswer(null);
    setFeedback(null);
    setScore(0);
    setStars(0);
    setStreak(0);
    setBestStreak(0);
    setSaving(false);
    setSaved(false);
    setSaveError("");
    setActiveSection("quiz");
  };

  const saveSession = async () => {
    setSaving(true);
    setSaveError("");

    try {
      await saveLearningSession({
        childId: child.id,
        appId: app.slug,
        score,
        stars,
        streak: bestStreak,
        rewardsUnlocked: newlyUnlocked,
        questionsCorrect: stars,
        questionsAttempted: quizQuestionCount,
        durationSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
        metadata: {
          appName: app.name,
          topic: "food fractions"
        }
      });
      setSaved(true);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Progress could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const toggleVoice = () => {
    setVoiceEnabled((current) => {
      const next = !current;

      if (next && activeSection === "quiz") {
        speakText(quizNarration);
      } else {
        stopSpeaking();
      }

      return next;
    });
  };

  const renderVoiceControls = () => (
    <div className="flex flex-wrap gap-2">
      <button
        className={voiceEnabled ? "primary-button min-h-10 px-3 py-2 text-sm" : "secondary-button min-h-10 px-3 py-2 text-sm"}
        onClick={toggleVoice}
        type="button"
      >
        Voice: {voiceEnabled ? "On" : "Off"}
      </button>
      <button
        className="secondary-button min-h-10 px-3 py-2 text-sm"
        disabled={!voiceEnabled}
        onClick={() => narrate(quizNarration)}
        type="button"
      >
        <Volume2 className="size-4" strokeWidth={3} />
        Hear again
      </button>
    </div>
  );

  const backToMenuButton = (
    <button
      className="secondary-button justify-self-start"
      onClick={() => setActiveSection("menu")}
      type="button"
    >
      Back to Food Fractions Menu
    </button>
  );

  if (activeSection === "menu") {
    return (
      <section className="grid gap-5">
        <div className={`rounded-lg bg-gradient-to-br ${app.gradient} p-5 shadow-[0_10px_0_rgba(20,33,61,0.08)] sm:p-6`}>
          <div>
            <p className="font-black uppercase tracking-wide text-orange-700">Food Fractions</p>
            <h2 className="mt-1 text-4xl font-black text-slate-950 sm:text-5xl">Choose what you want to learn today.</h2>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <button
            className="app-card focus-ring grid min-h-52 content-between gap-4 p-5 text-left transition hover:-translate-y-1"
            onClick={() => setActiveSection("learn")}
            type="button"
          >
            <span className="text-5xl" aria-hidden="true">
              🍕
            </span>
            <span>
              <span className="block text-3xl font-black text-slate-950">Learn Fractions</span>
              <span className="mt-2 block text-lg font-bold leading-7 text-slate-600">
                Understand whole, half, thirds, and quarters with food.
              </span>
            </span>
          </button>

          <button
            className="app-card focus-ring grid min-h-52 content-between gap-4 p-5 text-left transition hover:-translate-y-1"
            onClick={() => setActiveSection("visualizer")}
            type="button"
          >
            <span className="text-5xl" aria-hidden="true">
              🍰
            </span>
            <span>
              <span className="block text-3xl font-black text-slate-950">Food Visualizer</span>
              <span className="mt-2 block text-lg font-bold leading-7 text-slate-600">
                See pizza, cake, chocolate, and fruits divided into parts.
              </span>
            </span>
          </button>

          <button
            className="app-card focus-ring grid min-h-52 content-between gap-4 p-5 text-left transition hover:-translate-y-1"
            onClick={startQuiz}
            type="button"
          >
            <span className="text-5xl" aria-hidden="true">
              ⭐
            </span>
            <span>
              <span className="block text-3xl font-black text-slate-950">Quiz</span>
              <span className="mt-2 block text-lg font-bold leading-7 text-slate-600">
                Answer fun questions and check what you learned.
              </span>
            </span>
          </button>
        </div>
      </section>
    );
  }

  if (activeSection === "quiz" && completed) {
    return (
      <section className="app-card grid gap-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {backToMenuButton}
          {renderVoiceControls()}
        </div>
        <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="font-black uppercase tracking-wide text-emerald-700">Fractions complete</p>
            <h2 className="mt-1 text-4xl font-black text-slate-950">Great food thinking, {child.name}!</h2>
          </div>
          <PartyPopper className="size-16 text-yellow-500" />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg bg-sky-100 p-4">
            <p className="text-4xl font-black">{score}</p>
            <p className="font-bold text-slate-600">Score</p>
          </div>
          <div className="rounded-lg bg-yellow-100 p-4">
            <p className="text-4xl font-black">{stars}</p>
            <p className="font-bold text-slate-600">Stars</p>
          </div>
          <div className="rounded-lg bg-rose-100 p-4">
            <p className="text-4xl font-black">{bestStreak}</p>
            <p className="font-bold text-slate-600">Best streak</p>
          </div>
        </div>

        {newlyUnlocked.length ? (
          <div className="rounded-lg bg-violet-100 p-4 font-black text-violet-800">
            New reward: {newlyUnlocked.join(", ")}
          </div>
        ) : null}

        {saveError ? <p className="rounded-lg bg-rose-100 p-3 font-bold text-rose-700">{saveError}</p> : null}
        {saved ? <p className="rounded-lg bg-emerald-100 p-3 font-bold text-emerald-700">Progress saved.</p> : null}

        <div className="flex flex-wrap gap-3">
          <button className="primary-button" disabled={saving || saved} onClick={saveSession} type="button">
            {saving ? <Loader2 className="size-5 animate-spin" /> : <CheckCircle2 className="size-5" strokeWidth={3} />}
            {saved ? "Saved" : "Save progress"}
          </button>
          <button className="secondary-button" onClick={startQuiz} type="button">
            <RotateCcw className="size-5" strokeWidth={3} />
            Replay quiz
          </button>
        </div>
      </section>
    );
  }

  const progressPercent = Math.round((quizIndex / quizQuestionCount) * 100);

  return (
    <section className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {backToMenuButton}
        {activeSection === "quiz" ? renderVoiceControls() : null}
      </div>

      {activeSection === "learn" ? (
      <section className="app-card grid gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-black uppercase tracking-wide text-orange-700">Learn fractions</p>
            <h2 className="text-3xl font-black text-slate-950">Food makes parts easy to see</h2>
          </div>
          <Trophy className="size-10 text-yellow-500" fill="currentColor" />
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {lessons.map((lesson) => {
            const food = getFood(lesson.foodId);
            return (
              <article className="rounded-lg bg-white/82 p-4" key={lesson.label}>
                <div>
                  <p className="text-sm font-black uppercase tracking-wide text-slate-500">{lesson.label}</p>
                  <h3 className="text-2xl font-black text-slate-950">{lesson.title}</h3>
                </div>
                <div className="my-4">
                  <FoodVisual compact denominator={lesson.denominator} food={food} numerator={lesson.numerator} />
                </div>
                <p className="font-bold leading-7 text-slate-600">{lesson.explanation}</p>
              </article>
            );
          })}
        </div>
      </section>
      ) : null}

      {activeSection === "visualizer" ? (
      <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="app-card grid gap-4 p-5 sm:p-6">
          <div>
            <p className="font-black uppercase tracking-wide text-emerald-700">Food visualizer</p>
            <h2 className="text-3xl font-black text-slate-950">Pick a food and a fraction</h2>
          </div>

          <div className="grid gap-3">
            <p className="font-black text-slate-700">Food</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {foodItems.map((food) => (
                <button
                  className={food.id === selectedFoodId ? "primary-button px-3 py-2 text-sm" : "secondary-button px-3 py-2 text-sm"}
                  key={food.id}
                  onClick={() => setSelectedFoodId(food.id)}
                  type="button"
                >
                  {food.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3">
            <p className="font-black text-slate-700">Fraction</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {fractionOptions.map((fraction) => (
                <button
                  className={fraction.label === selectedFractionLabel ? "primary-button px-3 py-2" : "secondary-button px-3 py-2"}
                  key={fraction.label}
                  onClick={() => setSelectedFractionLabel(fraction.label)}
                  type="button"
                >
                  {fraction.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={`rounded-lg bg-gradient-to-br ${app.gradient} p-5 shadow-[0_10px_0_rgba(20,33,61,0.08)] sm:p-6`}>
          <div>
            <p className="font-black uppercase tracking-wide text-slate-600">{selectedFood.name}</p>
            <h2 className="text-4xl font-black text-slate-950">{selectedFraction.name}</h2>
            <p className="mt-2 font-bold leading-7 text-slate-700">
              {selectedFraction.label} means {selectedFraction.numerator} of {selectedFraction.denominator} equal pieces
              are highlighted.
            </p>
          </div>
          <div className="mt-6 rounded-lg bg-white/75 p-5">
            <FoodVisual
              denominator={selectedFraction.denominator}
              food={selectedFood}
              numerator={selectedFraction.numerator}
            />
          </div>
        </div>
      </section>
      ) : null}

      {activeSection === "quiz" ? (
      <section className="grid gap-5">
        <div className="app-card p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg bg-yellow-100 p-3">
              <Star className="mb-1 size-5 text-yellow-500" fill="currentColor" />
              <p className="text-3xl font-black">{stars}</p>
              <p className="font-bold text-slate-600">Stars</p>
            </div>
            <div className="rounded-lg bg-sky-100 p-3">
              <p className="text-3xl font-black">{score}</p>
              <p className="font-bold text-slate-600">Score</p>
            </div>
            <div className="rounded-lg bg-rose-100 p-3">
              <p className="text-3xl font-black">{streak}</p>
              <p className="font-bold text-slate-600">Streak</p>
            </div>
          </div>
          <div className="mt-4 h-4 overflow-hidden rounded-full bg-white">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-300 to-yellow-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="mt-2 text-sm font-black text-slate-500">
            Question {quizIndex + 1} of {quizQuestionCount}
          </p>
        </div>

        <div className="app-card grid gap-5 p-5 sm:p-6">
          <div className="grid gap-5 lg:grid-cols-[18rem_1fr] lg:items-center">
            <div className={`rounded-lg bg-gradient-to-br ${app.gradient} p-4`}>
              <FoodVisual
                denominator={currentQuestion.denominator}
                food={currentFood}
                numerator={currentQuestion.numerator}
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-black uppercase tracking-wide text-orange-700">Interactive quiz</p>
                <button
                  className="secondary-button min-h-10 px-3 py-2"
                  disabled={!voiceEnabled}
                  onClick={() => narrate(currentQuestion.question)}
                  type="button"
                >
                  <Volume2 className="size-4" strokeWidth={3} />
                  Listen
                </button>
              </div>
              <h2 className="mt-3 text-3xl font-black leading-tight text-slate-950 sm:text-4xl">
                {currentQuestion.question}
              </h2>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {currentQuestion.options.map((choice) => {
              const isSelected = selectedAnswer === choice.label;
              const isCorrectAnswer = selectedAnswer && choice.isCorrect;
              const state = isCorrectAnswer
                ? "border-emerald-500 bg-emerald-200"
                : isSelected
                  ? "border-rose-500 bg-rose-300 text-slate-950"
                  : "border-sky-200 bg-white/90";

              return (
                <button
                  className={`focus-ring min-h-20 rounded-lg border-4 px-4 text-2xl font-black shadow-[0_7px_0_rgba(20,33,61,0.10)] transition active:translate-y-1 sm:min-h-24 sm:text-3xl ${state}`}
                  disabled={Boolean(selectedAnswer)}
                  key={choice.label}
                  onClick={() => chooseAnswer(choice)}
                  type="button"
                >
                  {choice.label}
                </button>
              );
            })}
          </div>

          {feedback ? (
            <div className={feedback === "correct" ? "rounded-lg bg-emerald-100 p-4" : "rounded-lg bg-yellow-100 p-4"}>
              <p className="text-xl font-black text-slate-950">
                {feedback === "correct" ? "Correct!" : "Good try."}
              </p>
              <p className="mt-1 font-bold leading-7 text-slate-700">{currentQuestion.explanation}</p>
              <button className="primary-button mt-4" onClick={goToNextQuestion} type="button">
                {quizIndex + 1 === quizQuestionCount ? "See score" : "Next question"}
              </button>
            </div>
          ) : null}
        </div>
      </section>
      ) : null}
    </section>
  );
}
