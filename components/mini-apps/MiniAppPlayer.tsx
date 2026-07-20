"use client";

import { CheckCircle2, Loader2, RotateCcw, Star, Trophy } from "lucide-react";
import { useMemo, useState } from "react";
import { saveLearningSession } from "@/lib/supabase/progress-client";
import type { AppProgress, ChildProfile, LearningApp } from "@/types/learning";
import { EmotionFacesApp } from "./EmotionFacesApp";
import { FoodFractionsApp } from "./FoodFractionsApp";
import { TimeLearningClockApp } from "./TimeLearningClockApp";

type Challenge = {
  prompt: string;
  helper: string;
  answers: string[];
  correctAnswer: string;
  metadata: Record<string, unknown>;
};

const randomInt = (minimum: number, maximum: number) =>
  Math.floor(Math.random() * (maximum - minimum + 1)) + minimum;

const shuffle = <T,>(items: T[]) => {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = randomInt(0, index);
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
};

const numberAnswers = (correct: number, max = 20) => {
  const options = new Set<number>([correct]);
  for (const offset of shuffle([-3, -2, -1, 1, 2, 3, -4, 4])) {
    if (options.size >= 4) break;
    const candidate = correct + offset;
    if (candidate >= 0 && candidate <= max) {
      options.add(candidate);
    }
  }
  while (options.size < 4) {
    options.add(randomInt(0, max));
  }
  return shuffle(Array.from(options)).map(String);
};

const makeMathChallenge = (): Challenge => {
  const operation = Math.random() < 0.55 ? "+" : "-";
  if (operation === "+") {
    const left = randomInt(0, 10);
    const right = randomInt(0, 10 - left);
    const answer = left + right;
    return {
      prompt: `${left} + ${right} = ?`,
      helper: "Choose the answer.",
      answers: numberAnswers(answer, 10),
      correctAnswer: String(answer),
      metadata: { operation: "addition", left, right }
    };
  }

  const left = randomInt(0, 10);
  const right = randomInt(0, left);
  const answer = left - right;
  return {
    prompt: `${left} - ${right} = ?`,
    helper: "Choose the answer.",
    answers: numberAnswers(answer, 10),
    correctAnswer: String(answer),
    metadata: { operation: "subtraction", left, right }
  };
};

const makeChallenge = (): Challenge => {
  return makeMathChallenge();
};

type MiniAppPlayerProps = {
  app: LearningApp;
  child: ChildProfile;
  initialProgress?: AppProgress;
};

function QuickQuizPlayer({
  app,
  child,
  initialProgress
}: MiniAppPlayerProps) {
  const [challenge, setChallenge] = useState(() => makeChallenge());
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [stars, setStars] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [startedAt] = useState(() => Date.now());

  const completed = questionIndex >= app.sessionLength;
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

  const chooseAnswer = (answer: string) => {
    if (feedback || completed) return;

    const correct = answer === challenge.correctAnswer;
    const nextStreak = correct ? streak + 1 : 0;

    setSelectedAnswer(answer);
    setFeedback(correct ? "correct" : "incorrect");
    setScore((current) => current + (correct ? 10 + Math.min(streak, 5) : 0));
    setStars((current) => current + (correct ? 1 : 0));
    setStreak(nextStreak);
    setBestStreak((current) => Math.max(current, nextStreak));

    window.setTimeout(() => {
      setQuestionIndex((current) => current + 1);
      setChallenge(makeChallenge());
      setSelectedAnswer(null);
      setFeedback(null);
    }, correct ? 650 : 850);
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
        questionsAttempted: app.sessionLength,
        durationSeconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
        metadata: { appName: app.name }
      });
      setSaved(true);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Progress could not be saved.");
    } finally {
      setSaving(false);
    }
  };

  const restart = () => {
    setChallenge(makeChallenge());
    setQuestionIndex(0);
    setScore(0);
    setStars(0);
    setStreak(0);
    setBestStreak(0);
    setSelectedAnswer(null);
    setFeedback(null);
    setSaved(false);
    setSaveError("");
  };

  if (completed) {
    return (
      <section className="app-card grid gap-5 p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <p className="font-black uppercase tracking-wide text-emerald-700">Session complete</p>
            <h2 className="mt-1 text-4xl font-black text-slate-950">Great job, {child.name}!</h2>
          </div>
          <Trophy className="size-16 text-yellow-500" fill="currentColor" />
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
          <button className="secondary-button" onClick={restart} type="button">
            <RotateCcw className="size-5" strokeWidth={3} />
            Play again
          </button>
        </div>
      </section>
    );
  }

  const progressPercent = Math.round((questionIndex / app.sessionLength) * 100);

  return (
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
          <div className="h-full rounded-full bg-gradient-to-r from-emerald-300 to-yellow-300" style={{ width: `${progressPercent}%` }} />
        </div>
        <p className="mt-2 text-sm font-black text-slate-500">
          Question {questionIndex + 1} of {app.sessionLength}
        </p>
      </div>

      <div className={`rounded-lg bg-gradient-to-br ${app.gradient} p-5 shadow-[0_10px_0_rgba(20,33,61,0.08)]`}>
        <p className="font-black uppercase tracking-wide text-slate-600">{challenge.helper}</p>
        <div className="mt-4 grid min-h-36 place-items-center rounded-lg bg-white/85 p-5 text-center">
          <h2 className="text-5xl font-black leading-none text-slate-950 sm:text-7xl">{challenge.prompt}</h2>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {challenge.answers.map((answer) => {
          const isSelected = selectedAnswer === answer;
          const state =
            isSelected && feedback === "correct"
              ? "bg-emerald-300 border-emerald-500"
              : isSelected && feedback === "incorrect"
                ? "bg-rose-400 text-white border-rose-500"
                : "bg-white/90 border-sky-200";

          return (
            <button
              className={`focus-ring min-h-24 rounded-lg border-4 px-4 text-4xl font-black shadow-[0_7px_0_rgba(20,33,61,0.10)] transition active:translate-y-1 ${state}`}
              disabled={Boolean(feedback)}
              key={answer}
              onClick={() => chooseAnswer(answer)}
              type="button"
            >
              {answer}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function MiniAppPlayer(props: MiniAppPlayerProps) {
  if (props.app.slug === "food-fractions") {
    return <FoodFractionsApp {...props} />;
  }

  if (props.app.slug === "emotion-faces") {
    return <EmotionFacesApp {...props} />;
  }

  if (props.app.slug === "time-learning-clock") {
    return <TimeLearningClockApp {...props} />;
  }

  return <QuickQuizPlayer {...props} />;
}
