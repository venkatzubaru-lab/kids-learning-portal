"use client";

import { getRewardsForStars } from "@/lib/app-catalog";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { supabaseMissingConfigMessage } from "@/lib/supabase/env";
import type { AppProgress, SessionSaveInput } from "@/types/learning";

const toScoreArray = (value: unknown): number[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is number => typeof item === "number" && Number.isFinite(item));
};

export const saveLearningSession = async (input: SessionSaveInput) => {
  const supabase = createSupabaseBrowserClient();
  if (!supabase) {
    throw new Error(supabaseMissingConfigMessage);
  }

  const {
    data: { user },
    error: userError
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error("Please log in again before saving progress.");
  }

  const completedAt = new Date().toISOString();

  const { data: currentProgress } = await supabase
    .from("user_app_progress")
    .select("*")
    .eq("child_id", input.childId)
    .eq("app_id", input.appId)
    .maybeSingle();

  const current = currentProgress as AppProgress | null;
  const nextStars = (current?.stars ?? 0) + input.stars;
  const rewardSet = new Set([
    ...(current?.unlocked_rewards ?? []),
    ...getRewardsForStars(input.appId, nextStars),
    ...input.rewardsUnlocked
  ]);
  const scores = [input.score, ...toScoreArray(current?.scores)].slice(0, 10);

  const { error: sessionError } = await supabase.from("sessions").insert({
    parent_id: user.id,
    child_id: input.childId,
    app_id: input.appId,
    score: input.score,
    stars: input.stars,
    streak: input.streak,
    rewards_unlocked: Array.from(rewardSet),
    duration_seconds: input.durationSeconds,
    questions_correct: input.questionsCorrect,
    questions_attempted: input.questionsAttempted,
    completed_at: completedAt,
    metadata: input.metadata ?? {}
  });

  if (sessionError) {
    throw sessionError;
  }

  const { error: progressError } = await supabase.from("user_app_progress").upsert(
    {
      parent_id: user.id,
      child_id: input.childId,
      app_id: input.appId,
      scores,
      best_score: Math.max(current?.best_score ?? 0, input.score),
      total_score: (current?.total_score ?? 0) + input.score,
      stars: nextStars,
      current_streak: input.streak,
      best_streak: Math.max(current?.best_streak ?? 0, input.streak),
      unlocked_rewards: Array.from(rewardSet),
      completed_sessions: (current?.completed_sessions ?? 0) + 1,
      last_played_at: completedAt,
      metadata: {
        ...(current?.metadata ?? {}),
        lastSession: input.metadata ?? {}
      }
    },
    { onConflict: "child_id,app_id" }
  );

  if (progressError) {
    throw progressError;
  }
};
