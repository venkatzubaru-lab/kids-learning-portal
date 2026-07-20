"use client";

import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Gift,
  HelpCircle,
  PartyPopper,
  RotateCcw,
  Smile,
  Sparkles,
  Star,
  Trophy,
  Volume2,
  Wind
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { initializeSpeechVoices, speakText, stopSpeaking } from "@/lib/speech";
import type { AppProgress, ChildProfile, LearningApp } from "@/types/learning";

type EmotionId = "happy" | "sad" | "angry" | "scared" | "surprised" | "tired" | "calm" | "excited";
type Screen = "home" | "learn" | "match" | "story" | "calm" | "quiz" | "rewards";
type CalmActivity = "menu" | "breathing" | "count";
type BadgeKey = "feelingFinder" | "faceMatcher" | "storyStar" | "calmHero" | "quizChamp";

type Emotion = {
  id: EmotionId;
  name: string;
  emoji: string;
  explanation: string;
  example: string;
};

type MatchTemplate = {
  id: string;
  emotionId: EmotionId;
  prompt: string;
};

type MatchQuestion = MatchTemplate & {
  options: EmotionId[];
};

type StoryQuestion = {
  id: string;
  story: string;
  correct: EmotionId;
  options: EmotionId[];
  illustration: string;
};

type QuizQuestion = {
  id: string;
  prompt: string;
  correct: string;
  options: string[];
  illustration: string;
};

const sessionLength = 10;
const matchSessionLength = 6;

const emotions: Emotion[] = [
  {
    id: "happy",
    name: "Happy",
    emoji: "😊",
    explanation: "Happy means you feel good.",
    example: "I feel happy when I play with my toys."
  },
  {
    id: "sad",
    name: "Sad",
    emoji: "😢",
    explanation: "Sad means you feel upset or like crying.",
    example: "I feel sad when my toy breaks."
  },
  {
    id: "angry",
    name: "Angry",
    emoji: "😠",
    explanation: "Angry means you feel mad.",
    example: "I feel angry when someone takes my turn."
  },
  {
    id: "scared",
    name: "Scared",
    emoji: "😨",
    explanation: "Scared means you feel afraid.",
    example: "I feel scared when I hear a loud sound."
  },
  {
    id: "surprised",
    name: "Surprised",
    emoji: "😮",
    explanation: "Surprised means something unexpected happened.",
    example: "I feel surprised when I get a gift."
  },
  {
    id: "tired",
    name: "Tired",
    emoji: "😴",
    explanation: "Tired means your body wants rest.",
    example: "I feel tired after playing."
  },
  {
    id: "calm",
    name: "Calm",
    emoji: "😌",
    explanation: "Calm means your body feels quiet and peaceful.",
    example: "I feel calm when I take deep breaths."
  },
  {
    id: "excited",
    name: "Excited",
    emoji: "🤩",
    explanation: "Excited means you feel very happy and full of energy.",
    example: "I feel excited before a birthday party."
  }
];

const emotionById = emotions.reduce<Record<EmotionId, Emotion>>((lookup, emotion) => {
  lookup[emotion.id] = emotion;
  return lookup;
}, {} as Record<EmotionId, Emotion>);

const badgeLabels: Record<BadgeKey, { title: string; icon: string }> = {
  feelingFinder: { title: "Feeling Finder Badge", icon: "😊" },
  faceMatcher: { title: "Face Matcher Badge", icon: "🎯" },
  storyStar: { title: "Story Feelings Star", icon: "⭐" },
  calmHero: { title: "Calm Breathing Hero", icon: "🎈" },
  quizChamp: { title: "Emotion Quiz Champ", icon: "🏆" }
};

const defaultBadges: Record<BadgeKey, number> = {
  feelingFinder: 0,
  faceMatcher: 0,
  storyStar: 0,
  calmHero: 0,
  quizChamp: 0
};

const matchBank: MatchTemplate[] = [
  { id: "match-happy-1", emotionId: "happy", prompt: "Which face is happy?" },
  { id: "match-happy-2", emotionId: "happy", prompt: "Tap the face that feels happy." },
  { id: "match-sad-1", emotionId: "sad", prompt: "Which face is sad?" },
  { id: "match-sad-2", emotionId: "sad", prompt: "Tap the face that feels sad." },
  { id: "match-angry-1", emotionId: "angry", prompt: "Which face is angry?" },
  { id: "match-angry-2", emotionId: "angry", prompt: "Tap the face that feels angry." },
  { id: "match-scared-1", emotionId: "scared", prompt: "Which face is scared?" },
  { id: "match-scared-2", emotionId: "scared", prompt: "Tap the face that feels scared." },
  { id: "match-surprised-1", emotionId: "surprised", prompt: "Which face is surprised?" },
  { id: "match-surprised-2", emotionId: "surprised", prompt: "Tap the face that feels surprised." },
  { id: "match-tired-1", emotionId: "tired", prompt: "Which face is tired?" },
  { id: "match-tired-2", emotionId: "tired", prompt: "Tap the face that feels tired." },
  { id: "match-calm-1", emotionId: "calm", prompt: "Which face is calm?" },
  { id: "match-calm-2", emotionId: "calm", prompt: "Tap the face that feels calm." },
  { id: "match-excited-1", emotionId: "excited", prompt: "Which face is excited?" },
  { id: "match-excited-2", emotionId: "excited", prompt: "Tap the face that feels excited." }
];

const storyBank: StoryQuestion[] = [
  {
    id: "new-toy",
    story: "You got a new toy. How do you feel?",
    correct: "happy",
    options: ["happy", "sad", "angry"],
    illustration: "🧸"
  },
  {
    id: "ice-cream-fell",
    story: "Your ice cream fell down. How do you feel?",
    correct: "sad",
    options: ["sad", "excited", "calm"],
    illustration: "🍦"
  },
  {
    id: "turn-taken",
    story: "Someone took your turn. How do you feel?",
    correct: "angry",
    options: ["angry", "happy", "tired"],
    illustration: "🎲"
  },
  {
    id: "loud-thunder",
    story: "You heard a loud thunder sound. How do you feel?",
    correct: "scared",
    options: ["scared", "happy", "excited"],
    illustration: "⛈️"
  },
  {
    id: "birthday-surprise",
    story: "Your friends shouted surprise for your birthday. How do you feel?",
    correct: "surprised",
    options: ["surprised", "sad", "angry"],
    illustration: "🎁"
  },
  {
    id: "played-long",
    story: "You played for a long time. How do you feel?",
    correct: "tired",
    options: ["tired", "happy", "angry"],
    illustration: "🛝"
  },
  {
    id: "deep-breaths",
    story: "You took deep breaths. How do you feel?",
    correct: "calm",
    options: ["calm", "scared", "sad"],
    illustration: "🌬️"
  },
  {
    id: "zoo-tomorrow",
    story: "You are going to the zoo tomorrow. How do you feel?",
    correct: "excited",
    options: ["excited", "tired", "angry"],
    illustration: "🦁"
  },
  {
    id: "shared-snack",
    story: "Your friend shared a snack with you. How do you feel?",
    correct: "happy",
    options: ["happy", "scared", "tired"],
    illustration: "🍪"
  },
  {
    id: "lost-pencil",
    story: "You lost your favorite pencil. How do you feel?",
    correct: "sad",
    options: ["sad", "calm", "excited"],
    illustration: "✏️"
  }
];

const quizBank: QuizQuestion[] = [
  { id: "quiz-happy-face", prompt: "Which face is happy?", correct: "😊", options: ["😊", "😢", "😠"], illustration: "😊" },
  { id: "quiz-sad-face", prompt: "Which face is sad?", correct: "😢", options: ["😊", "😢", "🤩"], illustration: "😢" },
  {
    id: "quiz-toy-breaks",
    prompt: "How might you feel when your toy breaks?",
    correct: "Sad",
    options: ["Sad", "Happy", "Excited"],
    illustration: "🧸"
  },
  {
    id: "quiz-turn-taken",
    prompt: "How might you feel when someone takes your turn?",
    correct: "Angry",
    options: ["Angry", "Calm", "Happy"],
    illustration: "🎲"
  },
  {
    id: "quiz-angry-action",
    prompt: "Which action can help when you feel angry?",
    correct: "Take deep breaths",
    options: ["Take deep breaths", "Shout louder", "Throw toys"],
    illustration: "🌬️"
  },
  { id: "quiz-scared-face", prompt: "Which face is scared?", correct: "😨", options: ["😨", "😊", "😴"], illustration: "😨" },
  {
    id: "quiz-birthday-party",
    prompt: "How might you feel before a birthday party?",
    correct: "Excited",
    options: ["Excited", "Sad", "Tired"],
    illustration: "🎂"
  },
  { id: "quiz-tired-face", prompt: "Which face is tired?", correct: "😴", options: ["😴", "😠", "😮"], illustration: "😴" },
  {
    id: "quiz-scared-action",
    prompt: "What can you do when you feel scared?",
    correct: "Ask for help",
    options: ["Ask for help", "Run away alone", "Hit someone"],
    illustration: "🤝"
  },
  { id: "quiz-calm-face", prompt: "Which face is calm?", correct: "😌", options: ["😌", "😠", "😨"], illustration: "😌" }
];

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

const emotionName = (emotionId: EmotionId) => emotionById[emotionId].name;
const emotionEmoji = (emotionId: EmotionId) => emotionById[emotionId].emoji;
const matchFaceEmojiStyle = {
  fontSize: "clamp(8rem, 18vw, 12rem)",
  lineHeight: 1
};
const getEmotionFromAnswer = (answer: string) =>
  emotions.find((emotion) => emotion.emoji === answer || emotion.name === answer);

const getCalmToolIcon = (answer: string) => {
  if (answer === "Take deep breaths") return "🌬️";
  if (answer === "Ask for help") return "🤝";
  return "";
};

const buildEmotionOptions = (correct: EmotionId) => {
  const distractors = shuffleArray(emotions.filter((emotion) => emotion.id !== correct))
    .slice(0, 3)
    .map((emotion) => emotion.id);
  return shuffleArray([correct, ...distractors]);
};

const createMatchSession = () => {
  const selectedEmotions = shuffleArray(emotions).slice(0, matchSessionLength);

  return shuffleArray(
    selectedEmotions.map((emotion) => {
      const prompts = matchBank.filter((question) => question.emotionId === emotion.id);
      const prompt = shuffleArray(prompts)[0] ?? {
        id: `match-${emotion.id}`,
        emotionId: emotion.id,
        prompt: `Which face is ${emotion.name.toLowerCase()}?`
      };

      return {
        ...prompt,
        options: buildEmotionOptions(emotion.id)
      };
    })
  );
};

const createStorySession = () =>
  shuffleArray(storyBank).map((question) => ({
    ...question,
    options: shuffleArray(question.options)
  }));

const createQuizSession = () =>
  shuffleArray(quizBank).map((question) => ({
    ...question,
    options: shuffleArray(question.options)
  }));

const getBadgeStorageKey = (childId: string) => `emotion-faces-game-rewards:${childId}`;

export function EmotionFacesApp({
  app,
  child
}: {
  app: LearningApp;
  child: ChildProfile;
  initialProgress?: AppProgress;
}) {
  const [screen, setScreen] = useState<Screen>("home");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [badges, setBadges] = useState<Record<BadgeKey, number>>(defaultBadges);
  const [learnIndex, setLearnIndex] = useState(0);
  const [learnComplete, setLearnComplete] = useState(false);

  const [matchQuestions, setMatchQuestions] = useState<MatchQuestion[]>([]);
  const [matchIndex, setMatchIndex] = useState(0);
  const [matchSelected, setMatchSelected] = useState<EmotionId | null>(null);
  const [matchScore, setMatchScore] = useState(0);
  const [matchHadWrongTry, setMatchHadWrongTry] = useState(false);
  const [matchFeedback, setMatchFeedback] = useState("");

  const [storyQuestions, setStoryQuestions] = useState<StoryQuestion[]>([]);
  const [storyIndex, setStoryIndex] = useState(0);
  const [storySelected, setStorySelected] = useState<EmotionId | null>(null);
  const [storyScore, setStoryScore] = useState(0);
  const [storyFeedback, setStoryFeedback] = useState("");

  const [calmActivity, setCalmActivity] = useState<CalmActivity>("menu");
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathingPhase, setBreathingPhase] = useState<"in" | "out">("in");
  const [breathCount, setBreathCount] = useState(0);
  const [breathingDone, setBreathingDone] = useState(false);
  const [countStep, setCountStep] = useState(0);
  const [calmMessage, setCalmMessage] = useState("");

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState("");

  const currentEmotion = emotions[learnIndex] ?? emotions[0];
  const matchComplete = screen === "match" && matchQuestions.length > 0 && matchIndex >= matchQuestions.length;
  const storyComplete = screen === "story" && storyQuestions.length > 0 && storyIndex >= storyQuestions.length;
  const quizComplete = screen === "quiz" && quizQuestions.length > 0 && quizIndex >= quizQuestions.length;
  const currentMatchQuestion = matchQuestions[Math.min(matchIndex, Math.max(matchQuestions.length - 1, 0))];
  const currentStoryQuestion = storyQuestions[Math.min(storyIndex, Math.max(storyQuestions.length - 1, 0))];
  const currentQuizQuestion = quizQuestions[Math.min(quizIndex, Math.max(quizQuestions.length - 1, 0))];

  const awardBadge = useCallback(
    (badgeKey: BadgeKey) => {
      setBadges((current) => {
        const next = { ...current, [badgeKey]: current[badgeKey] + 1 };
        if (typeof window !== "undefined") {
          window.localStorage.setItem(getBadgeStorageKey(child.id), JSON.stringify(next));
        }
        return next;
      });
    },
    [child.id]
  );

  const currentNarration = useMemo(() => {
    if (screen === "home") {
      return "";
    }

    if (screen === "learn") {
      return `${currentEmotion.name}. ${currentEmotion.explanation} ${currentEmotion.example}`;
    }

    if (screen === "match") {
      return matchComplete ? "Great matching. You finished Match the Face." : currentMatchQuestion?.prompt ?? "";
    }

    if (screen === "story") {
      return storyComplete ? "Great story thinking. You finished Story Feelings." : currentStoryQuestion?.story ?? "";
    }

    if (screen === "calm") {
      if (calmActivity === "breathing") {
        if (breathingDone) return "Great job calming your body.";
        return breathingActive
          ? `${breathingPhase === "in" ? "Breathe in" : "Breathe out"}.`
          : "Balloon Breathing. Press Start Breathing and take three slow breaths.";
      }

      if (calmActivity === "count") {
        return countStep >= 5 ? "You did it. Nice and calm." : "Count to five. Tap each number slowly.";
      }

      return "";
    }

    if (screen === "quiz") {
      return quizComplete ? "Emotion Quiz Complete!" : currentQuizQuestion?.prompt ?? "";
    }

    return "Rewards. See the badges you earned.";
  }, [
    breathingActive,
    breathingDone,
    breathingPhase,
    calmActivity,
    calmMessage,
    countStep,
    currentEmotion,
    currentMatchQuestion,
    currentQuizQuestion,
    currentStoryQuestion,
    matchComplete,
    quizComplete,
    screen,
    storyComplete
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

    const stored = window.localStorage.getItem(getBadgeStorageKey(child.id));
    if (!stored) {
      return;
    }

    try {
      setBadges({ ...defaultBadges, ...(JSON.parse(stored) as Partial<Record<BadgeKey, number>>) });
    } catch {
      setBadges(defaultBadges);
    }
  }, [child.id]);

  useEffect(() => {
    if (screen === "home") {
      stopSpeaking();
      return;
    }

    if (screen === "calm" && calmActivity === "menu") {
      stopSpeaking();
      return;
    }

    if (!voiceEnabled) {
      stopSpeaking();
      return;
    }

    if ((screen === "match" && matchFeedback) || (screen === "story" && storyFeedback) || (screen === "quiz" && quizFeedback)) {
      return;
    }

    speakText(currentNarration);
  }, [calmActivity, currentNarration, matchFeedback, quizFeedback, screen, storyFeedback, voiceEnabled]);

  useEffect(() => {
    if (screen !== "calm" || calmActivity !== "breathing" || !breathingActive || breathingDone) {
      return;
    }

    const timeout = window.setTimeout(() => {
      if (breathingPhase === "in") {
        setBreathingPhase("out");
        return;
      }

      setBreathCount((current) => {
        const next = current + 1;
        if (next >= 3) {
          setBreathingActive(false);
          setBreathingDone(true);
          setCalmMessage("Great job calming your body.");
          awardBadge("calmHero");
          narrate("Great job calming your body.");
          return next;
        }

        setBreathingPhase("in");
        return next;
      });
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [awardBadge, breathingActive, breathingDone, breathingPhase, calmActivity, narrate, screen]);

  const toggleVoice = () => {
    setVoiceEnabled((current) => {
      const next = !current;
      if (next && screen !== "home") {
        speakText(currentNarration);
      } else {
        stopSpeaking();
      }
      return next;
    });
  };

  const openHome = () => {
    stopSpeaking();
    setScreen("home");
  };

  const startLearn = () => {
    setLearnIndex(0);
    setLearnComplete(false);
    setScreen("learn");
  };

  const completeLearn = () => {
    if (!learnComplete) {
      awardBadge("feelingFinder");
      setLearnComplete(true);
      narrate("Great learning. You earned a Feeling Finder Badge.");
    }
  };

  const startMatch = () => {
    setMatchQuestions(createMatchSession());
    setMatchIndex(0);
    setMatchSelected(null);
    setMatchScore(0);
    setMatchHadWrongTry(false);
    setMatchFeedback("");
    setScreen("match");
  };

  const chooseMatchFace = (emotionId: EmotionId) => {
    if (!currentMatchQuestion || matchSelected === currentMatchQuestion.emotionId) {
      return;
    }

    setMatchSelected(emotionId);

    if (emotionId === currentMatchQuestion.emotionId) {
      const message = `Correct! That face is ${emotionName(emotionId).toLowerCase()}.`;
      setMatchFeedback(message);
      setMatchScore((current) => current + (matchHadWrongTry ? 0 : 1));
      narrate(message);
      return;
    }

    const message = "Good try. Look at the face again.";
    setMatchHadWrongTry(true);
    setMatchFeedback(message);
    narrate(message);
  };

  const nextMatchQuestion = () => {
    if (matchIndex + 1 >= matchQuestions.length) {
      awardBadge("faceMatcher");
      setMatchIndex(matchQuestions.length);
      setMatchSelected(null);
      setMatchHadWrongTry(false);
      setMatchFeedback("");
      return;
    }

    setMatchIndex((current) => current + 1);
    setMatchSelected(null);
    setMatchHadWrongTry(false);
    setMatchFeedback("");
  };

  const startStory = () => {
    setStoryQuestions(createStorySession());
    setStoryIndex(0);
    setStorySelected(null);
    setStoryScore(0);
    setStoryFeedback("");
    setScreen("story");
  };

  const chooseStoryAnswer = (emotionId: EmotionId) => {
    if (!currentStoryQuestion || storySelected) {
      return;
    }

    const correct = emotionId === currentStoryQuestion.correct;
    const message = correct
      ? `Yes! That can make us feel ${emotionName(emotionId).toLowerCase()}.`
      : "Good try. Let's think about the story again.";

    setStorySelected(emotionId);
    setStoryFeedback(message);
    setStoryScore((current) => current + (correct ? 1 : 0));
    narrate(message);
  };

  const nextStoryQuestion = () => {
    if (storyIndex + 1 >= storyQuestions.length) {
      awardBadge("storyStar");
      setStoryIndex(storyQuestions.length);
      setStorySelected(null);
      setStoryFeedback("");
      return;
    }

    setStoryIndex((current) => current + 1);
    setStorySelected(null);
    setStoryFeedback("");
  };

  const openCalm = () => {
    stopSpeaking();
    setCalmActivity("menu");
    setBreathingActive(false);
    setBreathingPhase("in");
    setBreathCount(0);
    setBreathingDone(false);
    setCountStep(0);
    setCalmMessage("");
    setScreen("calm");
  };

  const startBreathing = () => {
    setCalmActivity("breathing");
    setBreathingActive(true);
    setBreathingPhase("in");
    setBreathCount(0);
    setBreathingDone(false);
    setCalmMessage("");
  };

  const tapCountNumber = (number: number) => {
    if (number !== countStep + 1 || countStep >= 5) {
      return;
    }

    const next = number;
    setCountStep(next);

    if (next === 5) {
      const message = "You did it. Nice and calm.";
      setCalmMessage(message);
      awardBadge("calmHero");
      narrate(message);
    }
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
    const message = correct
      ? "Correct! Nice feeling thinking."
      : `Good try. The answer is ${currentQuizQuestion.correct}.`;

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

  const backToEmotionHome = (
    <button className="secondary-button justify-self-start" onClick={openHome} type="button">
      <ArrowLeft className="size-5" strokeWidth={3} />
      Back to Emotion Home
    </button>
  );

  if (screen === "home") {
    return (
      <section className="grid gap-5">
        <div className={`rounded-lg bg-gradient-to-br ${app.gradient} p-5 shadow-[0_10px_0_rgba(20,33,61,0.08)] sm:p-6`}>
          <div className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="font-black uppercase tracking-wide text-pink-700">Emotion Faces Game</p>
              <h2 className="mt-1 text-4xl font-black text-slate-950 sm:text-5xl">Choose a feeling game.</h2>
              <p className="mt-2 max-w-2xl text-lg font-bold leading-7 text-slate-700">
                Learn feelings with faces, stories, and calming games.
              </p>
            </div>
            <div className="grid justify-items-center gap-3 rounded-lg bg-white/75 p-5 text-center">
              <div className="grid size-28 place-items-center rounded-full bg-yellow-200 text-7xl shadow-[0_8px_0_rgba(20,33,61,0.10)]">
                😊
              </div>
              <p className="font-black text-slate-700">Friendly feeling helper</p>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <button className="app-card focus-ring grid min-h-32 gap-2 p-5 text-left" onClick={startLearn} type="button">
            <span className="text-5xl" aria-hidden="true">
              😊
            </span>
            <span className="text-2xl font-black text-slate-950">Learn Emotions</span>
          </button>
          <button className="app-card focus-ring grid min-h-32 gap-2 p-5 text-left" onClick={startMatch} type="button">
            <span className="text-5xl" aria-hidden="true">
              🎯
            </span>
            <span className="text-2xl font-black text-slate-950">Match the Face</span>
          </button>
          <button className="app-card focus-ring grid min-h-32 gap-2 p-5 text-left" onClick={startStory} type="button">
            <span className="text-5xl" aria-hidden="true">
              📖
            </span>
            <span className="text-2xl font-black text-slate-950">Story Feelings</span>
          </button>
          <button className="app-card focus-ring grid min-h-32 gap-2 p-5 text-left" onClick={openCalm} type="button">
            <span className="text-5xl" aria-hidden="true">
              🎈
            </span>
            <span className="text-2xl font-black text-slate-950">Calm Down Corner</span>
          </button>
          <button className="app-card focus-ring grid min-h-32 gap-2 p-5 text-left" onClick={startQuiz} type="button">
            <span className="text-5xl" aria-hidden="true">
              ⭐
            </span>
            <span className="text-2xl font-black text-slate-950">Emotion Quiz</span>
          </button>
          <button className="app-card focus-ring grid min-h-32 gap-2 p-5 text-left" onClick={() => setScreen("rewards")} type="button">
            <span className="text-5xl" aria-hidden="true">
              🏆
            </span>
            <span className="text-2xl font-black text-slate-950">Rewards</span>
          </button>
        </div>

        <Link className="secondary-button justify-self-start" href="/apps">
          Back to Portal
        </Link>
      </section>
    );
  }

  if (screen === "learn") {
    return (
      <section className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {backToEmotionHome}
          {voiceControls}
        </div>

        <div className="app-card grid gap-5 p-5 sm:p-6 lg:grid-cols-[18rem_1fr] lg:items-center">
          <div className="grid aspect-square place-items-center rounded-lg bg-gradient-to-br from-yellow-100 to-pink-100 text-8xl shadow-[0_8px_0_rgba(20,33,61,0.08)] sm:text-9xl">
            {currentEmotion.emoji}
          </div>
          <div>
            <p className="font-black uppercase tracking-wide text-pink-700">
              Emotion {learnIndex + 1} of {emotions.length}
            </p>
            <h2 className="mt-1 text-5xl font-black text-slate-950">{currentEmotion.name}</h2>
            <p className="mt-4 text-2xl font-black leading-9 text-slate-800">{currentEmotion.explanation}</p>
            <p className="mt-3 text-xl font-bold leading-8 text-slate-600">{currentEmotion.example}</p>
          </div>
        </div>

        {learnComplete ? (
          <div className="rounded-lg bg-emerald-100 p-4 font-black text-emerald-800">
            Feeling Finder Badge earned.
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button
            className="secondary-button"
            disabled={learnIndex === 0}
            onClick={() => setLearnIndex((current) => Math.max(0, current - 1))}
            type="button"
          >
            Previous
          </button>
          {learnIndex + 1 < emotions.length ? (
            <button className="primary-button" onClick={() => setLearnIndex((current) => current + 1)} type="button">
              Next emotion
            </button>
          ) : (
            <button className="primary-button" disabled={learnComplete} onClick={completeLearn} type="button">
              <CheckCircle2 className="size-5" strokeWidth={3} />
              Complete learning
            </button>
          )}
        </div>
      </section>
    );
  }

  if (screen === "match" && matchComplete) {
    return (
      <CompletionScreen
        badgeText="Face Matcher Badge earned."
        detail={`Score: ${matchScore} / ${matchQuestions.length}`}
        onBack={openHome}
        onReplay={startMatch}
        title="Match the Face Complete!"
        voiceControls={voiceControls}
      />
    );
  }

  if (screen === "match" && currentMatchQuestion) {
    const correctSelected = matchSelected === currentMatchQuestion.emotionId;
    return (
      <section className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {backToEmotionHome}
          {voiceControls}
        </div>

        <ProgressHeader current={matchIndex + 1} label="Match the Face" total={matchQuestions.length} />

        <section className={`rounded-lg bg-gradient-to-br ${app.gradient} p-5 shadow-[0_10px_0_rgba(20,33,61,0.08)] sm:p-6`}>
          <p className="font-black uppercase tracking-wide text-pink-700">Find the face</p>
          <h2 className="mt-2 text-4xl font-black leading-tight text-slate-950">{currentMatchQuestion.prompt}</h2>
        </section>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {currentMatchQuestion.options.map((emotionId) => {
            const selected = matchSelected === emotionId;
            const state =
              selected && emotionId === currentMatchQuestion.emotionId
                ? "border-emerald-500 bg-emerald-200"
                : selected
                  ? "border-yellow-400 bg-yellow-100"
                  : "border-sky-200 bg-white/90";

            return (
              <button
                className={`focus-ring grid min-h-56 place-items-center rounded-lg border-4 p-5 shadow-[0_7px_0_rgba(20,33,61,0.10)] transition active:translate-y-1 sm:min-h-64 xl:min-h-56 ${state}`}
                disabled={correctSelected}
                key={emotionId}
                onClick={() => chooseMatchFace(emotionId)}
                type="button"
              >
                <span
                  className="block select-none text-center"
                  style={matchFaceEmojiStyle}
                  aria-label={emotionName(emotionId)}
                  role="img"
                >
                  {emotionEmoji(emotionId)}
                </span>
              </button>
            );
          })}
        </div>

        {matchFeedback ? (
          <FeedbackPanel
            correct={correctSelected}
            message={matchFeedback}
            nextLabel={matchIndex + 1 === matchQuestions.length ? "Finish game" : "Next face"}
            onNext={correctSelected ? nextMatchQuestion : undefined}
          />
        ) : null}
      </section>
    );
  }

  if (screen === "story" && storyComplete) {
    return (
      <CompletionScreen
        badgeText="Story Feelings Star earned."
        detail={`Score: ${storyScore} / ${storyQuestions.length}`}
        onBack={openHome}
        onReplay={startStory}
        title="Story Feelings Complete!"
        voiceControls={voiceControls}
      />
    );
  }

  if (screen === "story" && currentStoryQuestion) {
    return (
      <section className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {backToEmotionHome}
          {voiceControls}
        </div>

        <ProgressHeader current={storyIndex + 1} label="Story Feelings" total={storyQuestions.length} />

        <section className="app-card grid gap-5 p-5 sm:p-6 lg:grid-cols-[12rem_1fr] lg:items-center">
          <div className="grid aspect-square place-items-center rounded-lg bg-pink-100 text-8xl">
            {currentStoryQuestion.illustration}
          </div>
          <div>
            <p className="font-black uppercase tracking-wide text-pink-700">How might you feel?</p>
            <h2 className="mt-2 text-4xl font-black leading-tight text-slate-950">{currentStoryQuestion.story}</h2>
          </div>
        </section>

        <div className="grid gap-3 sm:grid-cols-3">
          {currentStoryQuestion.options.map((emotionId) => {
            const selected = storySelected === emotionId;
            const correct = emotionId === currentStoryQuestion.correct;
            const state =
              selected && correct
                ? "border-emerald-500 bg-emerald-200"
                : selected
                  ? "border-rose-500 bg-rose-200"
                  : "border-sky-200 bg-white/90";

            return (
              <button
                className={`focus-ring grid min-h-28 place-items-center gap-2 rounded-lg border-4 p-4 text-2xl font-black shadow-[0_7px_0_rgba(20,33,61,0.10)] transition active:translate-y-1 ${state}`}
                disabled={Boolean(storySelected)}
                key={emotionId}
                onClick={() => chooseStoryAnswer(emotionId)}
                type="button"
              >
                <span className="text-5xl" aria-hidden="true">
                  {emotionEmoji(emotionId)}
                </span>
                {emotionName(emotionId)}
              </button>
            );
          })}
        </div>

        {storyFeedback ? (
          <FeedbackPanel
            correct={storySelected === currentStoryQuestion.correct}
            message={storyFeedback}
            nextLabel={storyIndex + 1 === storyQuestions.length ? "Finish stories" : "Next story"}
            onNext={nextStoryQuestion}
          />
        ) : null}
      </section>
    );
  }

  if (screen === "calm") {
    return (
      <section className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {backToEmotionHome}
          {calmActivity === "menu" ? null : voiceControls}
        </div>

        {calmActivity === "menu" ? (
          <section className="mx-auto grid w-full max-w-4xl gap-4 sm:grid-cols-2">
            <button className="app-card focus-ring grid min-h-44 gap-3 p-5 text-left" onClick={startBreathing} type="button">
              <Wind className="size-10 text-sky-600" strokeWidth={3} />
              <span className="text-2xl font-black text-slate-950">Balloon Breathing</span>
              <span className="font-bold leading-6 text-slate-600">Breathe in and out with a slow balloon.</span>
            </button>
            <button
              className="app-card focus-ring grid min-h-44 gap-3 p-5 text-left"
              onClick={() => {
                setCalmActivity("count");
                setCountStep(0);
                setCalmMessage("");
              }}
              type="button"
            >
              <HelpCircle className="size-10 text-violet-600" strokeWidth={3} />
              <span className="text-2xl font-black text-slate-950">Count to Five</span>
              <span className="font-bold leading-6 text-slate-600">Tap each number slowly.</span>
            </button>
          </section>
        ) : null}

        {calmActivity === "breathing" ? (
          <section className="app-card grid justify-items-center gap-5 p-5 text-center sm:p-6">
            <p className="font-black uppercase tracking-wide text-sky-700">Balloon Breathing</p>
            <div
              className={`grid size-40 place-items-center rounded-full bg-gradient-to-br from-pink-300 to-yellow-200 text-6xl shadow-[0_10px_0_rgba(20,33,61,0.10)] transition-transform duration-[4000ms] sm:size-56 ${
                breathingActive && breathingPhase === "in" ? "scale-125" : "scale-90"
              }`}
            >
              🎈
            </div>
            <h2 className="text-4xl font-black text-slate-950">
              {breathingDone ? "Great job calming your body." : breathingActive ? `Breathe ${breathingPhase}` : "Ready to breathe?"}
            </h2>
            <p className="font-bold text-slate-600">Breaths finished: {Math.min(breathCount, 3)} of 3</p>
            <button className="primary-button" disabled={breathingActive} onClick={startBreathing} type="button">
              Start Breathing
            </button>
          </section>
        ) : null}

        {calmActivity === "count" ? (
          <section className="app-card grid gap-5 p-5 text-center sm:p-6">
            <div>
              <p className="font-black uppercase tracking-wide text-violet-700">Count to Five</p>
              <h2 className="mt-1 text-4xl font-black text-slate-950">Tap each number slowly.</h2>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((number) => (
                <button
                  className={
                    number <= countStep
                      ? "primary-button min-h-20 px-2 text-3xl"
                      : "secondary-button min-h-20 px-2 text-3xl"
                  }
                  key={number}
                  onClick={() => tapCountNumber(number)}
                  type="button"
                >
                  {number}
                </button>
              ))}
            </div>
            {calmMessage ? <p className="rounded-lg bg-emerald-100 p-4 text-xl font-black text-emerald-800">{calmMessage}</p> : null}
          </section>
        ) : null}
      </section>
    );
  }

  if (screen === "quiz" && quizComplete) {
    return (
      <CompletionScreen
        badgeText="Emotion Quiz Champ earned."
        detail={`Score: ${quizScore} / ${quizQuestions.length}`}
        onBack={openHome}
        onReplay={startQuiz}
        title="Emotion Quiz Complete!"
        voiceControls={voiceControls}
      />
    );
  }

  if (screen === "quiz" && currentQuizQuestion) {
    return (
      <section className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {backToEmotionHome}
          {voiceControls}
        </div>

        <ProgressHeader current={quizIndex + 1} label="Emotion Quiz" total={quizQuestions.length} />

        <section className="app-card grid gap-5 p-5 sm:p-6 lg:grid-cols-[12rem_1fr] lg:items-center">
          <div className="grid aspect-square place-items-center rounded-lg bg-yellow-100 text-8xl">
            {currentQuizQuestion.illustration}
          </div>
          <div>
            <p className="font-black uppercase tracking-wide text-pink-700">Choose the best answer</p>
            <h2 className="mt-2 text-4xl font-black leading-tight text-slate-950">{currentQuizQuestion.prompt}</h2>
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-3">
          {currentQuizQuestion.options.map((option) => {
            const selected = quizSelected === option;
            const correct = option === currentQuizQuestion.correct;
            const emotion = getEmotionFromAnswer(option);
            const calmToolIcon = getCalmToolIcon(option);
            const state =
              selected && correct
                ? "border-emerald-500 bg-emerald-200"
                : selected
                  ? "border-rose-500 bg-rose-200"
                  : "border-sky-200 bg-white/90";

            return (
              <button
                className={`focus-ring grid min-h-40 place-items-center rounded-lg border-4 p-4 text-center text-2xl font-black shadow-[0_7px_0_rgba(20,33,61,0.10)] transition active:translate-y-1 sm:min-h-48 ${state}`}
                disabled={Boolean(quizSelected)}
                key={option}
                onClick={() => chooseQuizAnswer(option)}
                type="button"
              >
                {emotion ? (
                  <span className="grid justify-items-center gap-3">
                    <span className="text-7xl leading-none sm:text-8xl" aria-label={emotion.name} role="img">
                      {emotion.emoji}
                    </span>
                    <span className="text-xl sm:text-2xl">{emotion.name}</span>
                  </span>
                ) : calmToolIcon ? (
                  <span className="grid justify-items-center gap-3">
                    <span className="text-6xl leading-none sm:text-7xl" aria-hidden="true">
                      {calmToolIcon}
                    </span>
                    <span className="text-xl sm:text-2xl">{option}</span>
                  </span>
                ) : (
                  <span className="text-2xl sm:text-3xl">{option}</span>
                )}
              </button>
            );
          })}
        </div>

        {quizFeedback ? (
          <FeedbackPanel
            correct={quizSelected === currentQuizQuestion.correct}
            message={quizFeedback}
            nextLabel={quizIndex + 1 === quizQuestions.length ? "See score" : "Next question"}
            onNext={nextQuizQuestion}
          />
        ) : null}
      </section>
    );
  }

  return (
    <section className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {backToEmotionHome}
        {voiceControls}
      </div>

      <div className="app-card p-5 sm:p-6">
        <p className="font-black uppercase tracking-wide text-violet-700">Rewards</p>
        <h2 className="mt-1 text-4xl font-black text-slate-950">Emotion badges for {child.name}</h2>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {(Object.keys(badgeLabels) as BadgeKey[]).map((badgeKey) => {
          const count = badges[badgeKey] ?? 0;
          const badge = badgeLabels[badgeKey];
          return (
            <article
              className={
                count > 0
                  ? "rounded-lg bg-gradient-to-br from-yellow-100 to-pink-100 p-5 shadow-[0_8px_0_rgba(20,33,61,0.08)]"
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
        <div className="h-full rounded-full bg-gradient-to-r from-pink-300 to-yellow-300" style={{ width: `${progressPercent}%` }} />
      </div>
    </section>
  );
}

function FeedbackPanel({
  correct,
  message,
  nextLabel,
  onNext
}: {
  correct: boolean;
  message: string;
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
        <button className="primary-button mt-4" onClick={onNext} type="button">
          {nextLabel}
        </button>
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
  detail?: string;
  onBack: () => void;
  onReplay: () => void;
  title: string;
  voiceControls: React.ReactNode;
}) {
  return (
    <section className="app-card grid gap-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button className="secondary-button" onClick={onBack} type="button">
          <ArrowLeft className="size-5" strokeWidth={3} />
          Back to Emotion Home
        </button>
        {voiceControls}
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <p className="font-black uppercase tracking-wide text-emerald-700">You did it</p>
          <h2 className="mt-1 text-4xl font-black text-slate-950">{title}</h2>
          {detail ? <p className="mt-2 text-2xl font-black text-slate-700">{detail}</p> : null}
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
          Back to Emotion Home
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg bg-yellow-100 p-3">
          <Star className="mb-1 size-5 text-yellow-500" fill="currentColor" />
          <p className="font-black text-slate-700">Stars</p>
        </div>
        <div className="rounded-lg bg-pink-100 p-3">
          <Smile className="mb-1 size-5 text-pink-600" />
          <p className="font-black text-slate-700">Feelings</p>
        </div>
        <div className="rounded-lg bg-emerald-100 p-3">
          <Trophy className="mb-1 size-5 text-emerald-700" />
          <p className="font-black text-slate-700">Badges</p>
        </div>
      </div>
    </section>
  );
}
