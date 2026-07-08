import type { User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { learningApps } from "@/lib/app-catalog";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AppProgress, ChildProfile } from "@/types/learning";

export const ensureParentProfile = async (user: User) => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return;
  }

  await supabase.from("users").upsert(
    {
      id: user.id,
      email: user.email,
      display_name:
        typeof user.user_metadata?.display_name === "string"
          ? user.user_metadata.display_name
          : "Parent",
      role: "parent"
    },
    { onConflict: "id" }
  );
};

export const getChildProfiles = async () => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return [] as ChildProfile[];
  }

  const { data } = await supabase
    .from("child_profiles")
    .select("*")
    .order("created_at", { ascending: true });

  return (data ?? []) as ChildProfile[];
};

export const getActiveChild = async (profiles?: ChildProfile[]) => {
  const childProfiles = profiles ?? (await getChildProfiles());
  if (childProfiles.length === 0) {
    return null;
  }

  const cookieStore = await cookies();
  const activeChildId = cookieStore.get("active_child_id")?.value;

  return childProfiles.find((child) => child.id === activeChildId) ?? childProfiles[0];
};

export const getApps = async () => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return learningApps;
  }

  const { data, error } = await supabase
    .from("apps")
    .select("id, slug, name, short_name, description, category, icon, accent, gradient, session_length")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data?.length) {
    return learningApps;
  }

  return learningApps.map((fallback) => {
    const row = data.find((app) => app.slug === fallback.slug);
    return row
      ? {
          ...fallback,
          id: row.id,
          slug: row.slug,
          name: row.name,
          shortName: row.short_name,
          description: row.description,
          category: row.category,
          icon: row.icon,
          accent: row.accent,
          gradient: row.gradient,
          sessionLength: row.session_length
        }
      : fallback;
  });
};

export const getProgressForChild = async (childId: string) => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return [] as AppProgress[];
  }

  const { data } = await supabase
    .from("user_app_progress")
    .select("*")
    .eq("child_id", childId)
    .order("last_played_at", { ascending: false, nullsFirst: false });

  return (data ?? []) as AppProgress[];
};

export const getAllProgress = async () => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return [] as AppProgress[];
  }

  const { data } = await supabase
    .from("user_app_progress")
    .select("*")
    .order("last_played_at", { ascending: false, nullsFirst: false });

  return (data ?? []) as AppProgress[];
};

export const getRecentSessions = async (limit = 8) => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return [];
  }

  const { data } = await supabase
    .from("sessions")
    .select("id, child_id, app_id, score, stars, streak, completed_at")
    .order("completed_at", { ascending: false })
    .limit(limit);

  return data ?? [];
};
