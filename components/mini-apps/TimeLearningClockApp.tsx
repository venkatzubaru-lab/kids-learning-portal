"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Gift,
  HelpCircle,
  PartyPopper,
  RotateCcw,
  Settings,
  Sparkles,
  Star,
  Trophy,
  Volume2
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { initializeSpeechVoices, speakText, speakTextAndWait, stopSpeaking } from "@/lib/speech";
import type { AppProgress, ChildProfile, LearningApp } from "@/types/learning";

type Screen = "home" | "learn" | "clock" | "routine" | "quiz" | "rewards" | "settings";
type Difficulty = "easy" | "medium" | "hard";
type BadgeKey = "learnTimeStar" | "clockHelper" | "routineHero" | "quizChamp" | "timeGenius";

type TimeValue = {
  hour: number;
  minute: number;
};

type LearnCard = {
  id: string;
  title: string;
  emoji: string;
  text: string;
  example: string;
};

type ClockQuestion = TimeValue & {
  id: string;
  prompt: string;
  answerText: string;
};

type RoutinePeriod = "morning" | "school" | "afternoon" | "evening" | "night";

type Routine = TimeValue & {
  id: string;
  activity: string;
  timeLabel: string;
  period: RoutinePeriod;
  icon: string;
  sequence: number;
};

type ChoiceQuestion = {
  id: string;
  prompt: string;
  correct: string;
  options: string[];
  icon: string;
  correctMessage: string;
};

type DailyRoutineQuestionType =
  | "activity-at-time"
  | "time-for-activity"
  | "before"
  | "after"
  | "period"
  | "next"
  | "first";

type DailyRoutineQuestion = ChoiceQuestion & {
  routineId: string;
  questionType: DailyRoutineQuestionType;
};

const sessionLength = 10;

const learnCards: LearnCard[] = [
  {
    id: "morning",
    title: "Morning",
    emoji: "🌅",
    text: "Morning is when we wake up.",
    example: "We brush teeth in the morning."
  },
  {
    id: "afternoon",
    title: "Afternoon",
    emoji: "☀️",
    text: "Afternoon is after lunch time.",
    example: "We may study or play in the afternoon."
  },
  {
    id: "evening",
    title: "Evening",
    emoji: "🌇",
    text: "Evening is when the sun goes down.",
    example: "We play or eat dinner in the evening."
  },
  {
    id: "night",
    title: "Night",
    emoji: "🌙",
    text: "Night is when we sleep.",
    example: "We go to bed at night."
  },
  {
    id: "oclock",
    title: "O'clock",
    emoji: "🕘",
    text: "O'clock means the minute hand points to 12.",
    example: "7 o'clock means the hour hand is on 7."
  },
  {
    id: "half-past",
    title: "Half past",
    emoji: "🕧",
    text: "Half past means the minute hand points to 6.",
    example: "Half past 7 means 7:30."
  }
];

const routines: Routine[] = [
  { id: "wake-up", activity: "Wake Up", timeLabel: "7:00", hour: 7, minute: 0, period: "morning", icon: "🌅", sequence: 1 },
  { id: "brush-teeth", activity: "Brush Teeth", timeLabel: "7:30", hour: 7, minute: 30, period: "morning", icon: "🪥", sequence: 2 },
  { id: "wash-face", activity: "Wash Face", timeLabel: "7:40", hour: 7, minute: 40, period: "morning", icon: "🧼", sequence: 3 },
  { id: "get-dressed", activity: "Get Dressed", timeLabel: "7:50", hour: 7, minute: 50, period: "morning", icon: "👕", sequence: 4 },
  { id: "eat-breakfast", activity: "Eat Breakfast", timeLabel: "8:00", hour: 8, minute: 0, period: "morning", icon: "🍽️", sequence: 5 },
  { id: "pack-school-bag", activity: "Pack School Bag", timeLabel: "8:20", hour: 8, minute: 20, period: "morning", icon: "🎒", sequence: 6 },
  { id: "leave-for-school", activity: "Leave for School", timeLabel: "8:30", hour: 8, minute: 30, period: "morning", icon: "🚌", sequence: 7 },
  { id: "morning-assembly", activity: "Morning Assembly", timeLabel: "9:00", hour: 9, minute: 0, period: "school", icon: "🏫", sequence: 8 },
  { id: "reading-time", activity: "Reading Time", timeLabel: "10:00", hour: 10, minute: 0, period: "school", icon: "📖", sequence: 9 },
  { id: "snack-time", activity: "Snack Time", timeLabel: "10:30", hour: 10, minute: 30, period: "school", icon: "🍎", sequence: 10 },
  { id: "drawing-class", activity: "Drawing Class", timeLabel: "11:00", hour: 11, minute: 0, period: "school", icon: "🎨", sequence: 11 },
  { id: "lunch-time", activity: "Lunch Time", timeLabel: "12:00", hour: 12, minute: 0, period: "school", icon: "🍱", sequence: 12 },
  { id: "return-home", activity: "Return Home", timeLabel: "3:30", hour: 3, minute: 30, period: "afternoon", icon: "🏠", sequence: 13 },
  { id: "wash-hands", activity: "Wash Hands", timeLabel: "3:45", hour: 3, minute: 45, period: "afternoon", icon: "🧴", sequence: 14 },
  { id: "homework", activity: "Homework", timeLabel: "4:00", hour: 4, minute: 0, period: "afternoon", icon: "✏️", sequence: 15 },
  { id: "play-time", activity: "Play Time", timeLabel: "5:00", hour: 5, minute: 0, period: "afternoon", icon: "🧸", sequence: 16 },
  { id: "bath-time", activity: "Bath Time", timeLabel: "6:00", hour: 6, minute: 0, period: "evening", icon: "🛁", sequence: 17 },
  { id: "eat-dinner", activity: "Eat Dinner", timeLabel: "7:00", hour: 7, minute: 0, period: "evening", icon: "🍛", sequence: 18 },
  { id: "story-time", activity: "Story Time", timeLabel: "8:00", hour: 8, minute: 0, period: "evening", icon: "📚", sequence: 19 },
  { id: "bedtime", activity: "Bedtime", timeLabel: "8:30", hour: 8, minute: 30, period: "night", icon: "🛏️", sequence: 20 }
];

const quizBank: ChoiceQuestion[] = [
  {
    id: "wake-up-when",
    prompt: "When do we wake up?",
    correct: "Morning",
    options: ["Morning", "Night", "Evening"],
    icon: "🌅",
    correctMessage: "Correct! We wake up in the morning."
  },
  {
    id: "sleep-when",
    prompt: "When do we sleep?",
    correct: "Night",
    options: ["Afternoon", "Morning", "Night"],
    icon: "🌙",
    correctMessage: "Correct! We sleep at night."
  },
  {
    id: "oclock-meaning",
    prompt: "What does o'clock mean?",
    correct: "Minute hand points to 12",
    options: ["Minute hand points to 12", "Minute hand points to 6", "Clock has no hands"],
    icon: "🕘",
    correctMessage: "Correct! O'clock means the minute hand points to 12."
  },
  {
    id: "half-past-meaning",
    prompt: "What does half past mean?",
    correct: "Minute hand points to 6",
    options: ["Minute hand points to 3", "Minute hand points to 6", "Minute hand points to 12"],
    icon: "🕧",
    correctMessage: "Correct! Half past means the minute hand points to 6."
  },
  {
    id: "breakfast-time",
    prompt: "What time is breakfast?",
    correct: "8:00",
    options: ["8:00", "12:00", "8:30"],
    icon: "🍽️",
    correctMessage: "Correct! Breakfast is at 8:00."
  },
  {
    id: "bedtime-time",
    prompt: "What time is bedtime?",
    correct: "8:30",
    options: ["7:00", "8:30", "12:00"],
    icon: "🛏️",
    correctMessage: "Correct! Bedtime is at 8:30."
  },
  {
    id: "lunch-at-noon",
    prompt: "Which activity happens at 12 o'clock?",
    correct: "Eat Lunch",
    options: ["Eat Lunch", "Wake Up", "Bedtime"],
    icon: "🍱",
    correctMessage: "Correct! We eat lunch at 12 o'clock."
  },
  {
    id: "half-past-seven",
    prompt: "Which time shows half past 7?",
    correct: "7:30",
    options: ["7:00", "7:30", "8:00"],
    icon: "🕢",
    correctMessage: "Correct! Half past 7 is 7:30."
  },
  {
    id: "sun-going-down",
    prompt: "Which part of the day has the sun going down?",
    correct: "Evening",
    options: ["Evening", "Morning", "Night"],
    icon: "🌇",
    correctMessage: "Correct! Evening is when the sun goes down."
  },
  {
    id: "after-lunch",
    prompt: "Which part of the day is after lunch?",
    correct: "Afternoon",
    options: ["Night", "Afternoon", "Morning"],
    icon: "☀️",
    correctMessage: "Correct! Afternoon is after lunch."
  }
];

const badgeLabels: Record<BadgeKey, { title: string; icon: string }> = {
  learnTimeStar: { title: "Learn Time Star Badge", icon: "⭐" },
  clockHelper: { title: "Clock Helper Badge", icon: "🕒" },
  routineHero: { title: "Routine Hero Badge", icon: "🌅" },
  quizChamp: { title: "Time Quiz Champ Badge", icon: "🏆" },
  timeGenius: { title: "Time Genius Badge", icon: "✨" }
};

const defaultBadges: Record<BadgeKey, number> = {
  learnTimeStar: 0,
  clockHelper: 0,
  routineHero: 0,
  quizChamp: 0,
  timeGenius: 0
};

const defaultSettings = {
  difficulty: "medium" as Difficulty,
  voiceEnabled: true
};

const randomInt = (minimum: number, maximum: number) =>
  Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;

const shuffleArray = <T,>(items: T[]) => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(0, index);
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
};

const wrapHour = (hour: number) => {
  if (hour < 1) return 12;
  if (hour > 12) return 1;
  return hour;
};

const formatTime = ({ hour, minute }: TimeValue) => `${hour}:${String(minute).padStart(2, "0")}`;

const timeToWords = ({ hour, minute }: TimeValue) => {
  if (minute === 0) return `${hour} o'clock`;
  if (minute === 15) return `quarter past ${hour}`;
  if (minute === 30) return `half past ${hour}`;
  if (minute === 45) return `quarter to ${wrapHour(hour + 1)}`;
  return formatTime({ hour, minute });
};

const minuteStepForDifficulty = (difficulty: Difficulty) => (difficulty === "hard" ? 15 : 30);

const allowedMinutesForDifficulty = (difficulty: Difficulty) => {
  if (difficulty === "easy") return [0];
  if (difficulty === "medium") return [0, 30];
  return [0, 15, 30, 45];
};

const createClockSession = (difficulty: Difficulty) => {
  const minutes = allowedMinutesForDifficulty(difficulty);
  const times: TimeValue[] = [];

  for (let hour = 1; hour <= 12; hour += 1) {
    minutes.forEach((minute) => times.push({ hour, minute }));
  }

  return shuffleArray(times)
    .slice(0, sessionLength)
    .map((time, index) => {
      const answerText = timeToWords(time);
      return {
        ...time,
        id: `clock-${time.hour}-${time.minute}-${index}`,
        prompt: `Set the clock to ${answerText}.`,
        answerText
      };
    });
};

const orderedRoutines = [...routines].sort((first, second) => first.sequence - second.sequence);

const timeLabelsUsedMoreThanOnce = new Set(
  routines
    .filter((routine) => routines.some((otherRoutine) => otherRoutine.id !== routine.id && otherRoutine.timeLabel === routine.timeLabel))
    .map((routine) => routine.timeLabel)
);

const routineActionText = (routine: Routine) => {
  const actionTextByRoutineId: Partial<Record<string, string>> = {
    "bath-time": "take a bath",
    bedtime: "go to bed",
    "brush-teeth": "brush our teeth",
    "drawing-class": "have drawing class",
    "eat-breakfast": "eat breakfast",
    "eat-dinner": "eat dinner",
    "get-dressed": "get dressed",
    homework: "do homework",
    "leave-for-school": "leave for school",
    "lunch-time": "eat lunch",
    "morning-assembly": "go to morning assembly",
    "pack-school-bag": "pack our school bag",
    "play-time": "play",
    "return-home": "return home",
    "snack-time": "eat a snack",
    "story-time": "read a story",
    "reading-time": "read",
    "wash-face": "wash our face",
    "wash-hands": "wash our hands",
    "wake-up": "wake up"
  };

  return actionTextByRoutineId[routine.id] ?? routine.activity.toLowerCase();
};

const routinePeriodPhrase = (period: RoutinePeriod) => {
  if (period === "night") return "at night";
  if (period === "school") return "at school";
  return `in the ${period}`;
};

const getRoutineTimePrompt = (routine: Routine) =>
  timeLabelsUsedMoreThanOnce.has(routine.timeLabel) ? `${routine.timeLabel} ${routinePeriodPhrase(routine.period)}` : routine.timeLabel;

const createUniqueOptions = (correct: string, incorrectOptions: string[], count = 4) => {
  const uniqueIncorrectOptions = Array.from(new Set(incorrectOptions.filter((option) => option !== correct)));
  return shuffleArray([correct, ...shuffleArray(uniqueIncorrectOptions).slice(0, count - 1)]);
};

const getActivityOptions = (correct: Routine, count = 4) =>
  createUniqueOptions(
    correct.activity,
    routines.filter((routine) => routine.id !== correct.id).map((routine) => routine.activity),
    count
  );

const getTimeOptions = (correct: Routine, count = 4) =>
  createUniqueOptions(
    correct.timeLabel,
    routines.filter((routine) => routine.timeLabel !== correct.timeLabel).map((routine) => routine.timeLabel),
    count
  );

const periodPromptText = (period: RoutinePeriod) => {
  if (period === "night") return "What do we usually do at night?";
  if (period === "school") return "What do we usually do at school?";
  return `What do we usually do in the ${period}?`;
};

const createDailyRoutineQuestionBank = (difficulty: Difficulty): DailyRoutineQuestion[] => {
  const questions: DailyRoutineQuestion[] = [];

  orderedRoutines.forEach((routine) => {
    questions.push({
      id: `routine-activity-at-time-${routine.id}`,
      routineId: routine.id,
      questionType: "activity-at-time",
      prompt: `What do we do at ${getRoutineTimePrompt(routine)}?`,
      correct: routine.activity,
      options: getActivityOptions(routine),
      icon: routine.icon,
      correctMessage: `Correct! We ${routineActionText(routine)} at ${routine.timeLabel}.`
    });

    questions.push({
      id: `routine-time-for-activity-${routine.id}`,
      routineId: routine.id,
      questionType: "time-for-activity",
      prompt: `What time do we ${routineActionText(routine)}?`,
      correct: routine.timeLabel,
      options: getTimeOptions(routine),
      icon: routine.icon,
      correctMessage: `Correct! We ${routineActionText(routine)} at ${routine.timeLabel}.`
    });
  });

  if (difficulty === "medium" || difficulty === "hard") {
    orderedRoutines.forEach((routine, index) => {
      const previousRoutine = orderedRoutines[index - 1];
      const nextRoutine = orderedRoutines[index + 1];

      if (previousRoutine) {
        questions.push({
          id: `routine-before-${routine.id}`,
          routineId: previousRoutine.id,
          questionType: "before",
          prompt: `Which activity happens before ${routine.activity}?`,
          correct: previousRoutine.activity,
          options: getActivityOptions(previousRoutine),
          icon: previousRoutine.icon,
          correctMessage: `Correct! ${previousRoutine.activity} happens before ${routine.activity}.`
        });
      }

      if (nextRoutine) {
        questions.push({
          id: `routine-after-${routine.id}`,
          routineId: nextRoutine.id,
          questionType: "after",
          prompt: `Which activity happens after ${routine.activity}?`,
          correct: nextRoutine.activity,
          options: getActivityOptions(nextRoutine),
          icon: nextRoutine.icon,
          correctMessage: `Correct! ${nextRoutine.activity} happens after ${routine.activity}.`
        });
      }
    });
  }

  if (difficulty === "hard") {
    orderedRoutines.forEach((routine) => {
      const wrongPeriodActivities = routines
        .filter((otherRoutine) => otherRoutine.period !== routine.period)
        .map((otherRoutine) => otherRoutine.activity);

      questions.push({
        id: `routine-period-${routine.period}-${routine.id}`,
        routineId: routine.id,
        questionType: "period",
        prompt: periodPromptText(routine.period),
        correct: routine.activity,
        options: createUniqueOptions(routine.activity, wrongPeriodActivities),
        icon: routine.icon,
        correctMessage: `Correct! ${routine.activity} is part of our ${routine.period} routine.`
      });
    });

    for (let index = 2; index < orderedRoutines.length; index += 1) {
      const firstRoutine = orderedRoutines[index - 2];
      const secondRoutine = orderedRoutines[index - 1];
      const correctRoutine = orderedRoutines[index];

      questions.push({
        id: `routine-next-${correctRoutine.id}`,
        routineId: correctRoutine.id,
        questionType: "next",
        prompt: `Which activity comes next? ${firstRoutine.activity}, ${secondRoutine.activity}, ?`,
        correct: correctRoutine.activity,
        options: getActivityOptions(correctRoutine),
        icon: correctRoutine.icon,
        correctMessage: `Correct! ${correctRoutine.activity} comes next.`
      });
    }

    Array.from({ length: orderedRoutines.length }).forEach((_, index) => {
      const activityChoices = shuffleArray(orderedRoutines).slice(0, 3).sort((first, second) => first.sequence - second.sequence);
      const correctRoutine = activityChoices[0];
      const optionLabels = activityChoices.map((routine) => routine.activity);

      questions.push({
        id: `routine-first-${correctRoutine.id}-${index}`,
        routineId: correctRoutine.id,
        questionType: "first",
        prompt: `Which activity happens first: ${optionLabels.join(", ")}?`,
        correct: correctRoutine.activity,
        options: shuffleArray(optionLabels),
        icon: correctRoutine.icon,
        correctMessage: `Correct! ${correctRoutine.activity} happens first.`
      });
    });
  }

  return questions;
};

const DailyRoutineSessionGenerator = {
  generate(count: number, difficulty: Difficulty): DailyRoutineQuestion[] {
    const questionBank = shuffleArray(createDailyRoutineQuestionBank(difficulty));
    const selectedQuestions: DailyRoutineQuestion[] = [];
    const usedRoutineIds = new Set<string>();
    const usedPrompts = new Set<string>();

    const addQuestion = (question: DailyRoutineQuestion) => {
      if (usedRoutineIds.has(question.routineId) || usedPrompts.has(question.prompt)) {
        return false;
      }

      selectedQuestions.push({ ...question, options: shuffleArray(question.options) });
      usedRoutineIds.add(question.routineId);
      usedPrompts.add(question.prompt);
      return true;
    };

    const addQuestionsWhere = (predicate: (question: DailyRoutineQuestion) => boolean, maximum: number) => {
      let added = 0;

      for (const question of questionBank.filter(predicate)) {
        if (selectedQuestions.length >= count || added >= maximum) {
          break;
        }

        if (addQuestion(question)) {
          added += 1;
        }
      }
    };

    const addQuestionsByType = (types: DailyRoutineQuestionType[], maximum: number) => {
      addQuestionsWhere((question) => types.includes(question.questionType), maximum);
    };

    if (difficulty === "medium") {
      addQuestionsByType(["before", "after"], 3);
    }

    if (difficulty === "hard") {
      addQuestionsWhere(
        (question) =>
          question.questionType === "period" &&
          (question.prompt === periodPromptText("morning") || question.prompt === periodPromptText("night")),
        2
      );
      addQuestionsByType(["next", "first"], 3);
      addQuestionsByType(["before", "after"], 2);
    }

    for (const question of questionBank) {
      if (selectedQuestions.length >= count) {
        break;
      }

      addQuestion(question);
    }

    return shuffleArray(selectedQuestions).slice(0, count);
  }
};

const generateDailyRoutineSession = (count: number, difficulty: Difficulty) =>
  DailyRoutineSessionGenerator.generate(count, difficulty);

const createQuizSession = () =>
  shuffleArray(quizBank).map((question) => ({
    ...question,
    options: shuffleArray(question.options)
  }));

const getBadgeStorageKey = (childId: string) => `time-learning-clock-rewards:${childId}`;
const getSettingsStorageKey = (childId: string) => `time-learning-clock-settings:${childId}`;

export function TimeLearningClockApp({
  app,
  child
}: {
  app: LearningApp;
  child: ChildProfile;
  initialProgress?: AppProgress;
}) {
  const [screen, setScreen] = useState<Screen>("home");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [badges, setBadges] = useState<Record<BadgeKey, number>>(defaultBadges);

  const [viewedCards, setViewedCards] = useState<string[]>([]);
  const [selectedLearnCardId, setSelectedLearnCardId] = useState(learnCards[0].id);
  const [learnComplete, setLearnComplete] = useState(false);

  const [clockQuestions, setClockQuestions] = useState<ClockQuestion[]>([]);
  const [clockIndex, setClockIndex] = useState(0);
  const [clockValue, setClockValue] = useState<TimeValue>({ hour: 12, minute: 0 });
  const [clockScore, setClockScore] = useState(0);
  const [clockHadWrongTry, setClockHadWrongTry] = useState(false);
  const [clockFeedback, setClockFeedback] = useState("");

  const [routineQuestions, setRoutineQuestions] = useState<DailyRoutineQuestion[]>([]);
  const [routineIndex, setRoutineIndex] = useState(0);
  const [routineSelected, setRoutineSelected] = useState<string | null>(null);
  const [routineScore, setRoutineScore] = useState(0);
  const [routineFeedback, setRoutineFeedback] = useState("");
  const [routineFeedbackReady, setRoutineFeedbackReady] = useState(true);
  const [routineBadgeAwarded, setRoutineBadgeAwarded] = useState(false);

  const [quizQuestions, setQuizQuestions] = useState<ChoiceQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState("");
  const lastNarratedRoutineQuestionId = useRef<string | null>(null);

  const selectedLearnCard = learnCards.find((card) => card.id === selectedLearnCardId) ?? learnCards[0];
  const clockComplete = screen === "clock" && clockQuestions.length > 0 && clockIndex >= clockQuestions.length;
  const routineComplete = screen === "routine" && routineQuestions.length > 0 && routineIndex >= routineQuestions.length;
  const quizComplete = screen === "quiz" && quizQuestions.length > 0 && quizIndex >= quizQuestions.length;
  const currentClockQuestion = clockQuestions[Math.min(clockIndex, Math.max(clockQuestions.length - 1, 0))];
  const currentRoutineQuestion = routineQuestions[Math.min(routineIndex, Math.max(routineQuestions.length - 1, 0))];
  const currentQuizQuestion = quizQuestions[Math.min(quizIndex, Math.max(quizQuestions.length - 1, 0))];

  const saveBadges = useCallback(
    (next: Record<BadgeKey, number>) => {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(getBadgeStorageKey(child.id), JSON.stringify(next));
      }
    },
    [child.id]
  );

  const awardBadge = useCallback(
    (badgeKey: BadgeKey) => {
      setBadges((current) => {
        const next = { ...current, [badgeKey]: current[badgeKey] + 1 };
        const completedGeniusSets = Math.min(next.clockHelper, next.routineHero, next.quizChamp);

        if (completedGeniusSets > next.timeGenius) {
          next.timeGenius = completedGeniusSets;
        }

        saveBadges(next);
        return next;
      });
    },
    [saveBadges]
  );

  const currentNarration = useMemo(() => {
    if (screen === "home") {
      return "Welcome to Time Learning Clock. Choose Learn Time, Set the Clock, Daily Routine, Time Quiz, Rewards, or Settings.";
    }

    if (screen === "learn") {
      return `${selectedLearnCard.title}. ${selectedLearnCard.text} ${selectedLearnCard.example}`;
    }

    if (screen === "clock") {
      return clockComplete ? "Clock Game Complete!" : currentClockQuestion?.prompt ?? "";
    }

    if (screen === "routine") {
      return routineComplete ? "Daily Routine Complete!" : currentRoutineQuestion?.prompt ?? "";
    }

    if (screen === "quiz") {
      return quizComplete ? "Time Quiz Complete!" : currentQuizQuestion?.prompt ?? "";
    }

    if (screen === "settings") {
      return "Time Learning Clock settings. Choose voice and difficulty.";
    }

    return "Rewards. See your Time Learning Clock badges.";
  }, [
    clockComplete,
    currentClockQuestion,
    currentQuizQuestion,
    currentRoutineQuestion,
    quizComplete,
    routineComplete,
    screen,
    selectedLearnCard
  ]);

  const narrate = useCallback(
    (text: string) => {
      if (voiceEnabled) {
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
    if (typeof window === "undefined") {
      return;
    }

    const storedBadges = window.localStorage.getItem(getBadgeStorageKey(child.id));
    if (storedBadges) {
      try {
        setBadges({ ...defaultBadges, ...(JSON.parse(storedBadges) as Partial<Record<BadgeKey, number>>) });
      } catch {
        setBadges(defaultBadges);
      }
    }

    const storedSettings = window.localStorage.getItem(getSettingsStorageKey(child.id));
    if (storedSettings) {
      try {
        const parsed = JSON.parse(storedSettings) as Partial<typeof defaultSettings>;
        setVoiceEnabled(parsed.voiceEnabled ?? defaultSettings.voiceEnabled);
        setDifficulty(parsed.difficulty ?? defaultSettings.difficulty);
      } catch {
        setVoiceEnabled(defaultSettings.voiceEnabled);
        setDifficulty(defaultSettings.difficulty);
      }
    }
  }, [child.id]);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.localStorage.setItem(getSettingsStorageKey(child.id), JSON.stringify({ difficulty, voiceEnabled }));
  }, [child.id, difficulty, voiceEnabled]);

  useEffect(() => {
    if (!voiceEnabled) {
      stopSpeaking();
      return;
    }

    if (screen === "routine") {
      if (routineFeedback) {
        return;
      }

      if (routineComplete) {
        if (lastNarratedRoutineQuestionId.current !== "complete") {
          lastNarratedRoutineQuestionId.current = "complete";
          speakText("Daily Routine Complete!");
        }
        return;
      }

      if (!currentRoutineQuestion?.prompt || lastNarratedRoutineQuestionId.current === currentRoutineQuestion.id) {
        return;
      }

      lastNarratedRoutineQuestionId.current = currentRoutineQuestion.id;
      speakText(currentRoutineQuestion.prompt);
      return;
    }

    if (
      (screen === "clock" && clockFeedback) ||
      (screen === "quiz" && quizFeedback)
    ) {
      return;
    }

    speakText(currentNarration);
  }, [
    clockFeedback,
    currentNarration,
    currentRoutineQuestion,
    quizFeedback,
    routineComplete,
    routineFeedback,
    screen,
    voiceEnabled
  ]);

  const toggleVoice = () => {
    setVoiceEnabled((current) => {
      const next = !current;
      if (next) {
        if (screen === "routine") {
          lastNarratedRoutineQuestionId.current = routineComplete ? "complete" : currentRoutineQuestion?.id ?? null;
        }
        speakText(currentNarration);
      } else {
        stopSpeaking();
        if (screen === "routine" && routineFeedback) {
          setRoutineFeedbackReady(true);
        }
      }
      return next;
    });
  };

  const openHome = () => {
    stopSpeaking();
    setScreen("home");
  };

  const startLearn = () => {
    setViewedCards([]);
    setSelectedLearnCardId(learnCards[0].id);
    setLearnComplete(false);
    setScreen("learn");
  };

  const chooseLearnCard = (card: LearnCard) => {
    setSelectedLearnCardId(card.id);
    setViewedCards((current) => (current.includes(card.id) ? current : [...current, card.id]));
    narrate(`${card.title}. ${card.text} ${card.example}`);
  };

  const completeLearn = () => {
    if (!learnComplete) {
      setLearnComplete(true);
      awardBadge("learnTimeStar");
      narrate("Great learning. You earned a Learn Time Star Badge.");
    }
  };

  const startClockGame = () => {
    const questions = createClockSession(difficulty);
    setClockQuestions(questions);
    setClockIndex(0);
    setClockValue({ hour: 12, minute: 0 });
    setClockScore(0);
    setClockHadWrongTry(false);
    setClockFeedback("");
    setScreen("clock");
  };

  const changeHour = (delta: number) => {
    setClockValue((current) => ({ ...current, hour: wrapHour(current.hour + delta) }));
  };

  const changeMinute = (delta: number) => {
    const step = minuteStepForDifficulty(difficulty);
    setClockValue((current) => {
      const minutes = [0, step, step * 2, step * 3].filter((minute) => minute < 60);
      const currentIndex = Math.max(0, minutes.indexOf(current.minute));
      const nextIndex = (currentIndex + delta + minutes.length) % minutes.length;
      return { ...current, minute: minutes[nextIndex] };
    });
  };

  const checkClock = () => {
    if (!currentClockQuestion || clockFeedback.startsWith("Correct")) {
      return;
    }

    const correct = clockValue.hour === currentClockQuestion.hour && clockValue.minute === currentClockQuestion.minute;

    if (correct) {
      const message = `Correct! That is ${currentClockQuestion.answerText}.`;
      setClockFeedback(message);
      setClockScore((current) => current + (clockHadWrongTry ? 0 : 1));
      narrate(message);
      return;
    }

    const message = "Good try. Look at the hour hand and minute hand again.";
    setClockHadWrongTry(true);
    setClockFeedback(message);
    narrate(message);
  };

  const nextClockQuestion = () => {
    if (clockIndex + 1 >= clockQuestions.length) {
      awardBadge("clockHelper");
      setClockIndex(clockQuestions.length);
      setClockHadWrongTry(false);
      setClockFeedback("");
      return;
    }

    setClockIndex((current) => current + 1);
    setClockHadWrongTry(false);
    setClockFeedback("");
  };

  const startRoutineGame = () => {
    lastNarratedRoutineQuestionId.current = null;
    setRoutineQuestions(generateDailyRoutineSession(sessionLength, difficulty));
    setRoutineIndex(0);
    setRoutineSelected(null);
    setRoutineScore(0);
    setRoutineFeedback("");
    setRoutineFeedbackReady(true);
    setRoutineBadgeAwarded(false);
    setScreen("routine");
  };

  const chooseRoutineAnswer = (answer: string) => {
    if (!currentRoutineQuestion || routineSelected) {
      return;
    }

    const correct = answer === currentRoutineQuestion.correct;
    const message = correct ? currentRoutineQuestion.correctMessage : "Good try. Let's think about the routine again.";

    setRoutineSelected(answer);
    setRoutineFeedback(message);
    setRoutineFeedbackReady(!voiceEnabled);
    setRoutineScore((current) => current + (correct ? 1 : 0));

    if (voiceEnabled) {
      void speakTextAndWait(message).then(() => setRoutineFeedbackReady(true));
    }
  };

  const nextRoutineQuestion = () => {
    if (routineIndex + 1 >= routineQuestions.length) {
      if (!routineBadgeAwarded) {
        awardBadge("routineHero");
        setRoutineBadgeAwarded(true);
      }
      setRoutineIndex(routineQuestions.length);
      setRoutineSelected(null);
      setRoutineFeedback("");
      setRoutineFeedbackReady(true);
      return;
    }

    setRoutineIndex((current) => current + 1);
    setRoutineSelected(null);
    setRoutineFeedback("");
    setRoutineFeedbackReady(true);
  };

  const startQuiz = () => {
    setQuizQuestions(createQuizSession());
    setQuizIndex(0);
    setQuizSelected(null);
    setQuizScore(0);
    setQuizFeedback("");
    setScreen("quiz");
  };

  const chooseQuizAnswer = (answer: string) => {
    if (!currentQuizQuestion || quizSelected) {
      return;
    }

    const correct = answer === currentQuizQuestion.correct;
    const message = correct ? "Correct! Great job." : "Good try. Let's try the next one.";

    setQuizSelected(answer);
    setQuizFeedback(message);
    setQuizScore((current) => current + (correct ? 1 : 0));
    narrate(message);
  };

  const nextQuizQuestion = () => {
    if (quizIndex + 1 >= quizQuestions.length) {
      awardBadge("quizChamp");
      setQuizIndex(quizQuestions.length);
      setQuizSelected(null);
      setQuizFeedback("");
      return;
    }

    setQuizIndex((current) => current + 1);
    setQuizSelected(null);
    setQuizFeedback("");
  };

  const resetProgress = () => {
    setBadges(defaultBadges);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(getBadgeStorageKey(child.id));
    }
    narrate("Time Learning Clock progress has been reset.");
  };

  const voiceControls = (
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
        onClick={() => narrate(currentNarration)}
        type="button"
      >
        <Volume2 className="size-4" strokeWidth={3} />
        Repeat
      </button>
    </div>
  );

  const backToTimeHome = (
    <button className="secondary-button justify-self-start" onClick={openHome} type="button">
      <ArrowLeft className="size-5" strokeWidth={3} />
      Back to Time Home
    </button>
  );

  if (screen === "home") {
    return (
      <section className="grid gap-5">
        <div className={`rounded-lg bg-gradient-to-br ${app.gradient} p-5 shadow-[0_10px_0_rgba(20,33,61,0.08)] sm:p-6`}>
          <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="font-black uppercase tracking-wide text-indigo-700">Time Learning Clock</p>
              <h2 className="mt-1 text-4xl font-black text-slate-950 sm:text-5xl">Choose a clock game.</h2>
              <p className="mt-2 max-w-2xl text-lg font-bold leading-7 text-slate-700">
                Learn clocks, daily routines, and time with fun games.
              </p>
            </div>
            <div className="grid justify-items-center gap-3 rounded-lg bg-white/75 p-5 text-center">
              <div className="grid size-28 place-items-center rounded-full bg-sky-100 text-7xl shadow-[0_8px_0_rgba(20,33,61,0.10)]">
                🕒
              </div>
              <p className="font-black text-slate-700">Cute clock mascot</p>
            </div>
          </div>
          <div className="mt-5">{voiceControls}</div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <HomeButton emoji="🌅" label="Learn Time" onClick={startLearn} />
          <HomeButton emoji="🕒" label="Set the Clock" onClick={startClockGame} />
          <HomeButton emoji="🎒" label="Daily Routine" onClick={startRoutineGame} />
          <HomeButton emoji="⭐" label="Time Quiz" onClick={startQuiz} />
          <HomeButton emoji="🏆" label="Rewards" onClick={() => setScreen("rewards")} />
          <HomeButton emoji="⚙️" label="Settings" onClick={() => setScreen("settings")} />
        </div>

        <Link className="secondary-button justify-self-start" href="/apps">
          Back to Portal
        </Link>
      </section>
    );
  }

  if (screen === "learn") {
    const allCardsViewed = viewedCards.length === learnCards.length;

    return (
      <section className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {backToTimeHome}
          {voiceControls}
        </div>

        <section className="app-card grid gap-4 p-5 sm:p-6">
          <div>
            <p className="font-black uppercase tracking-wide text-indigo-700">Learn Time</p>
            <h2 className="mt-1 text-3xl font-black text-slate-950">Tap each card to hear it.</h2>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {learnCards.map((card) => {
              const viewed = viewedCards.includes(card.id);
              const selected = selectedLearnCardId === card.id;
              return (
                <button
                  className={`focus-ring rounded-lg border-4 p-4 text-left shadow-[0_7px_0_rgba(20,33,61,0.10)] transition active:translate-y-1 ${
                    selected ? "border-indigo-400 bg-indigo-100" : "border-white/80 bg-white/85"
                  }`}
                  key={card.id}
                  onClick={() => chooseLearnCard(card)}
                  type="button"
                >
                  <span className="text-5xl" aria-hidden="true">
                    {card.emoji}
                  </span>
                  <span className="mt-3 block text-2xl font-black text-slate-950">{card.title}</span>
                  <span className="mt-2 block font-bold leading-7 text-slate-700">{card.text}</span>
                  <span className="mt-2 block font-bold leading-7 text-slate-500">{card.example}</span>
                  {viewed ? <span className="mt-3 inline-flex rounded-lg bg-emerald-100 px-3 py-1 font-black text-emerald-700">Heard</span> : null}
                </button>
              );
            })}
          </div>
        </section>

        {learnComplete ? (
          <p className="rounded-lg bg-emerald-100 p-4 text-xl font-black text-emerald-800">Learn Time Star earned.</p>
        ) : (
          <button className="primary-button justify-self-start" disabled={!allCardsViewed} onClick={completeLearn} type="button">
            <CheckCircle2 className="size-5" strokeWidth={3} />
            Complete Learn Time
          </button>
        )}
      </section>
    );
  }

  if (screen === "clock" && clockComplete) {
    return (
      <CompletionScreen
        badgeText="Clock Helper Badge earned."
        detail={`Score: ${clockScore} / ${clockQuestions.length}`}
        onBack={openHome}
        onReplay={startClockGame}
        title="Clock Game Complete!"
        voiceControls={voiceControls}
      />
    );
  }

  if (screen === "clock" && currentClockQuestion) {
    const correctFeedback = clockFeedback.startsWith("Correct");

    return (
      <section className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {backToTimeHome}
          {voiceControls}
        </div>

        <ProgressHeader current={clockIndex + 1} label="Set the Clock" total={clockQuestions.length} />

        <section className="grid gap-5 lg:grid-cols-[22rem_1fr] lg:items-start">
          <div className="app-card p-5">
            <AnalogClock hour={clockValue.hour} minute={clockValue.minute} />
            <p className="mt-4 text-center text-3xl font-black text-slate-950">{formatTime(clockValue)}</p>
          </div>

          <div className="grid gap-4">
            <section className={`rounded-lg bg-gradient-to-br ${app.gradient} p-5 shadow-[0_10px_0_rgba(20,33,61,0.08)] sm:p-6`}>
              <p className="font-black uppercase tracking-wide text-indigo-700">Set this time</p>
              <h2 className="mt-2 text-4xl font-black leading-tight text-slate-950">{currentClockQuestion.prompt}</h2>
              <p className="mt-2 font-bold text-slate-600">Difficulty: {difficulty}</p>
            </section>

            <div className="grid grid-cols-2 gap-3">
              <button className="secondary-button min-h-16" onClick={() => changeHour(-1)} type="button">
                Hour -
              </button>
              <button className="primary-button min-h-16" onClick={() => changeHour(1)} type="button">
                Hour +
              </button>
              <button className="secondary-button min-h-16" onClick={() => changeMinute(-1)} type="button">
                Minute -
              </button>
              <button className="primary-button min-h-16" onClick={() => changeMinute(1)} type="button">
                Minute +
              </button>
            </div>

            <button className="primary-button min-h-16 text-lg" disabled={correctFeedback} onClick={checkClock} type="button">
              Check
            </button>

            {clockFeedback ? (
              <FeedbackPanel
                correct={correctFeedback}
                message={clockFeedback}
                nextLabel={clockIndex + 1 === clockQuestions.length ? "See score" : "Next clock"}
                onNext={correctFeedback ? nextClockQuestion : undefined}
              />
            ) : null}
          </div>
        </section>
      </section>
    );
  }

  if (screen === "routine" && routineComplete) {
    return (
      <CompletionScreen
        badgeText="Routine Hero Badge earned."
        detail={`Score: ${routineScore} / ${routineQuestions.length}`}
        onBack={openHome}
        onReplay={startRoutineGame}
        title="Daily Routine Complete!"
        voiceControls={voiceControls}
      />
    );
  }

  if (screen === "routine" && currentRoutineQuestion) {
    return (
      <DailyRoutineGame
        backButton={backToTimeHome}
        current={routineIndex + 1}
        feedback={routineFeedback}
        feedbackReady={routineFeedbackReady}
        onNext={nextRoutineQuestion}
        onSelect={chooseRoutineAnswer}
        question={currentRoutineQuestion}
        selected={routineSelected}
        total={routineQuestions.length}
        nextLabel={routineIndex + 1 === routineQuestions.length ? "See score" : "Next routine"}
        voiceControls={voiceControls}
      />
    );
  }

  if (screen === "quiz" && quizComplete) {
    return (
      <CompletionScreen
        badgeText="Time Quiz Champ earned."
        detail={`Score: ${quizScore} / ${quizQuestions.length}`}
        onBack={openHome}
        onReplay={startQuiz}
        title="Time Quiz Complete!"
        voiceControls={voiceControls}
      />
    );
  }

  if (screen === "quiz" && currentQuizQuestion) {
    return (
      <ChoiceGameScreen
        backButton={backToTimeHome}
        current={quizIndex + 1}
        feedback={quizFeedback}
        icon={currentQuizQuestion.icon}
        label="Time Quiz"
        onNext={nextQuizQuestion}
        onSelect={chooseQuizAnswer}
        options={currentQuizQuestion.options}
        prompt={currentQuizQuestion.prompt}
        selected={quizSelected}
        total={quizQuestions.length}
        correct={currentQuizQuestion.correct}
        nextLabel={quizIndex + 1 === quizQuestions.length ? "See score" : "Next question"}
        voiceControls={voiceControls}
      />
    );
  }

  if (screen === "settings") {
    return (
      <section className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {backToTimeHome}
          {voiceControls}
        </div>

        <section className="app-card grid gap-5 p-5 sm:p-6">
          <div>
            <p className="font-black uppercase tracking-wide text-indigo-700">Settings</p>
            <h2 className="mt-1 text-4xl font-black text-slate-950">Parent settings</h2>
          </div>

          <div className="grid gap-3">
            <p className="font-black text-slate-700">Voice</p>
            <button className={voiceEnabled ? "primary-button justify-self-start" : "secondary-button justify-self-start"} onClick={toggleVoice} type="button">
              Voice: {voiceEnabled ? "On" : "Off"}
            </button>
          </div>

          <div className="grid gap-3">
            <p className="font-black text-slate-700">Difficulty</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {(["easy", "medium", "hard"] as Difficulty[]).map((level) => (
                <button
                  className={difficulty === level ? "primary-button" : "secondary-button"}
                  key={level}
                  onClick={() => setDifficulty(level)}
                  type="button"
                >
                  {level === "easy" ? "Easy" : level === "medium" ? "Medium" : "Hard"}
                </button>
              ))}
            </div>
            <p className="font-bold leading-7 text-slate-600">
              Easy uses o'clock. Medium adds half past. Hard adds quarter past and quarter to.
            </p>
          </div>

          <button className="danger-button justify-self-start" onClick={resetProgress} type="button">
            Reset Time Learning Clock progress
          </button>
        </section>
      </section>
    );
  }

  return (
    <section className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {backToTimeHome}
        {voiceControls}
      </div>

      <div className="app-card p-5 sm:p-6">
        <p className="font-black uppercase tracking-wide text-violet-700">Rewards</p>
        <h2 className="mt-1 text-4xl font-black text-slate-950">Time badges for {child.name}</h2>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {(Object.keys(badgeLabels) as BadgeKey[]).map((badgeKey) => {
          const count = badges[badgeKey] ?? 0;
          const badge = badgeLabels[badgeKey];
          return (
            <article
              className={
                count > 0
                  ? "rounded-lg bg-gradient-to-br from-yellow-100 to-sky-100 p-5 shadow-[0_8px_0_rgba(20,33,61,0.08)]"
                  : "rounded-lg bg-slate-100 p-5 text-slate-500 shadow-[0_8px_0_rgba(20,33,61,0.06)]"
              }
              key={badgeKey}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-5xl" aria-hidden="true">
                    {count > 0 ? badge.icon : "🔒"}
                  </p>
                  <h3 className="mt-3 text-2xl font-black text-slate-950">
                    {badge.title} x {count}
                  </h3>
                </div>
                {count > 0 ? <Sparkles className="size-8 text-yellow-500" fill="currentColor" /> : <Gift className="size-8" />}
              </div>
              <p className="mt-3 font-bold">{count > 0 ? `Badges earned: ${count}.` : "Not earned yet."}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function HomeButton({ emoji, label, onClick }: { emoji: string; label: string; onClick: () => void }) {
  return (
    <button className="app-card focus-ring grid min-h-32 gap-2 p-5 text-left transition active:translate-y-1" onClick={onClick} type="button">
      <span className="text-5xl" aria-hidden="true">
        {emoji}
      </span>
      <span className="text-2xl font-black text-slate-950">{label}</span>
    </button>
  );
}

function AnalogClock({ hour, minute }: TimeValue) {
  const numbers = Array.from({ length: 12 }, (_, index) => index + 1);
  const minuteAngle = minute * 6;
  const hourAngle = (hour % 12) * 30 + minute * 0.5;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-80 overflow-hidden rounded-full border-[10px] border-indigo-300 bg-white shadow-[0_10px_0_rgba(20,33,61,0.08)]">
      {numbers.map((number) => {
        const angle = (number * 30 - 90) * (Math.PI / 180);
        const left = 50 + 40 * Math.cos(angle);
        const top = 50 + 40 * Math.sin(angle);
        return (
          <span
            className="absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-sky-100 text-lg font-black text-slate-950"
            key={number}
            style={{ left: `${left}%`, top: `${top}%` }}
          >
            {number}
          </span>
        );
      })}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 z-20 w-3 origin-bottom rounded-full bg-slate-950"
        style={{
          height: "32%",
          transform: `translate(-50%, -100%) rotate(${hourAngle}deg)`,
          transformOrigin: "bottom center"
        }}
      />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 z-10 w-2 origin-bottom rounded-full bg-pink-500"
        style={{
          height: "42%",
          transform: `translate(-50%, -100%) rotate(${minuteAngle}deg)`,
          transformOrigin: "bottom center"
        }}
      />
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 z-30 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-950"
      />
    </div>
  );
}

function ProgressHeader({ current, label, total }: { current: number; label: string; total: number }) {
  const progressPercent = Math.round(((current - 1) / total) * 100);

  return (
    <section className="app-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-black uppercase tracking-wide text-slate-600">{label}</p>
        <p className="text-lg font-black text-slate-950">
          {current} of {total}
        </p>
      </div>
      <div className="mt-3 h-4 overflow-hidden rounded-full bg-white">
        <div className="h-full rounded-full bg-gradient-to-r from-indigo-300 to-yellow-300" style={{ width: `${progressPercent}%` }} />
      </div>
    </section>
  );
}

function FeedbackPanel({
  correct,
  message,
  nextDisabled = false,
  nextLabel,
  onNext
}: {
  correct: boolean;
  message: string;
  nextDisabled?: boolean;
  nextLabel: string;
  onNext?: () => void;
}) {
  return (
    <section className={correct ? "rounded-lg bg-emerald-100 p-4" : "rounded-lg bg-yellow-100 p-4"}>
      <div className="flex flex-wrap items-center gap-3">
        {correct ? (
          <CheckCircle2 className="size-8 text-emerald-700" strokeWidth={3} />
        ) : (
          <HelpCircle className="size-8 text-yellow-700" strokeWidth={3} />
        )}
        <p className="text-xl font-black text-slate-950">{message}</p>
      </div>
      {onNext ? (
        <button className="primary-button mt-4" disabled={nextDisabled} onClick={onNext} type="button">
          {nextLabel}
        </button>
      ) : null}
    </section>
  );
}

function DailyRoutineGame({
  backButton,
  current,
  feedback,
  feedbackReady,
  nextLabel,
  onNext,
  onSelect,
  question,
  selected,
  total,
  voiceControls
}: {
  backButton: ReactNode;
  current: number;
  feedback: string;
  feedbackReady: boolean;
  nextLabel: string;
  onNext: () => void;
  onSelect: (answer: string) => void;
  question: DailyRoutineQuestion;
  selected: string | null;
  total: number;
  voiceControls: ReactNode;
}) {
  return (
    <ChoiceGameScreen
      backButton={backButton}
      correct={question.correct}
      current={current}
      feedback={feedback}
      icon={question.icon}
      label="Daily Routine"
      nextDisabled={!feedbackReady}
      nextLabel={nextLabel}
      onNext={onNext}
      onSelect={onSelect}
      options={question.options}
      prompt={question.prompt}
      selected={selected}
      total={total}
      voiceControls={voiceControls}
    />
  );
}

function ChoiceGameScreen({
  backButton,
  correct,
  current,
  feedback,
  icon,
  label,
  nextDisabled = false,
  nextLabel,
  onNext,
  onSelect,
  options,
  prompt,
  selected,
  total,
  voiceControls
}: {
  backButton: ReactNode;
  correct: string;
  current: number;
  feedback: string;
  icon: string;
  label: string;
  nextDisabled?: boolean;
  nextLabel: string;
  onNext: () => void;
  onSelect: (answer: string) => void;
  options: string[];
  prompt: string;
  selected: string | null;
  total: number;
  voiceControls: ReactNode;
}) {
  return (
    <section className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {backButton}
        {voiceControls}
      </div>

      <ProgressHeader current={current} label={label} total={total} />

      <section className="app-card grid gap-5 p-5 sm:p-6 lg:grid-cols-[12rem_1fr] lg:items-center">
        <div className="grid aspect-square place-items-center rounded-lg bg-sky-100 text-8xl">{icon}</div>
        <div>
          <p className="font-black uppercase tracking-wide text-indigo-700">Choose the best answer</p>
          <h2 className="mt-2 text-4xl font-black leading-tight text-slate-950">{prompt}</h2>
        </div>
      </section>

      <div className={options.length > 3 ? "grid gap-3 sm:grid-cols-2 lg:grid-cols-4" : "grid gap-3 sm:grid-cols-3"}>
        {options.map((option) => {
          const isSelected = selected === option;
          const isCorrect = option === correct;
          const state =
            isSelected && isCorrect
              ? "border-emerald-500 bg-emerald-200"
              : isSelected
                ? "border-rose-500 bg-rose-200"
                : "border-sky-200 bg-white/90";

          return (
            <button
              className={`focus-ring min-h-28 rounded-lg border-4 p-4 text-2xl font-black shadow-[0_7px_0_rgba(20,33,61,0.10)] transition active:translate-y-1 ${state}`}
              disabled={Boolean(selected)}
              key={option}
              onClick={() => onSelect(option)}
              type="button"
            >
              {option}
            </button>
          );
        })}
      </div>

      {feedback ? (
        <FeedbackPanel correct={selected === correct} message={feedback} nextDisabled={nextDisabled} nextLabel={nextLabel} onNext={onNext} />
      ) : null}
    </section>
  );
}

function CompletionScreen({
  badgeText,
  detail,
  onBack,
  onReplay,
  title,
  voiceControls
}: {
  badgeText: string;
  detail: string;
  onBack: () => void;
  onReplay: () => void;
  title: string;
  voiceControls: ReactNode;
}) {
  return (
    <section className="app-card grid gap-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button className="secondary-button" onClick={onBack} type="button">
          <ArrowLeft className="size-5" strokeWidth={3} />
          Back to Time Home
        </button>
        {voiceControls}
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <p className="font-black uppercase tracking-wide text-emerald-700">You did it</p>
          <h2 className="mt-1 text-4xl font-black text-slate-950">{title}</h2>
          <p className="mt-2 text-2xl font-black text-slate-700">{detail}</p>
        </div>
        <PartyPopper className="size-16 animate-bounce text-yellow-500" />
      </div>

      <div className="rounded-lg bg-violet-100 p-4 font-black text-violet-800">{badgeText}</div>

      <div className="flex flex-wrap gap-3">
        <button className="primary-button" onClick={onReplay} type="button">
          <RotateCcw className="size-5" strokeWidth={3} />
          Play Again
        </button>
        <button className="secondary-button" onClick={onBack} type="button">
          Return to Main Menu
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg bg-yellow-100 p-3">
          <Star className="mb-1 size-5 text-yellow-500" fill="currentColor" />
          <p className="font-black text-slate-700">Stars</p>
        </div>
        <div className="rounded-lg bg-sky-100 p-3">
          <Clock3 className="mb-1 size-5 text-sky-600" />
          <p className="font-black text-slate-700">Time</p>
        </div>
        <div className="rounded-lg bg-emerald-100 p-3">
          <Trophy className="mb-1 size-5 text-emerald-700" />
          <p className="font-black text-slate-700">Badges</p>
        </div>
      </div>
    </section>
  );
}
