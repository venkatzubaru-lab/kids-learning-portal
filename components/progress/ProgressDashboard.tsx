import { CalendarDays, Flame, Star, Trophy } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { AppProgress, ChildProfile, LearningApp } from "@/types/learning";

export function ProgressDashboard({
  childrenProfiles,
  apps,
  progress
}: {
  childrenProfiles: ChildProfile[];
  apps: LearningApp[];
  progress: AppProgress[];
}) {
  if (!childrenProfiles.length) {
    return (
      <section className="app-card p-6">
        <h2 className="text-3xl font-black text-slate-950">No progress yet</h2>
        <p className="mt-2 font-bold text-slate-600">Add a child profile and finish a session.</p>
      </section>
    );
  }

  return (
    <div className="grid gap-6">
      {childrenProfiles.map((child) => {
        const childProgress = progress.filter((item) => item.child_id === child.id);
        const totalStars = childProgress.reduce((sum, item) => sum + item.stars, 0);
        const sessions = childProgress.reduce((sum, item) => sum + item.completed_sessions, 0);
        const bestScore = childProgress.reduce((best, item) => Math.max(best, item.best_score), 0);

        return (
          <section className="app-card overflow-hidden" key={child.id}>
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
              <div className="flex items-center gap-3">
                <div
                  className="grid size-14 place-items-center rounded-lg text-2xl font-black"
                  style={{ backgroundColor: child.avatar_color ?? "#5cd1f5" }}
                >
                  {child.name.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-3xl font-black text-slate-950">{child.name}</h2>
                  <p className="font-bold text-slate-500">{sessions} completed sessions</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-yellow-100 px-3 py-2">
                  <p className="text-2xl font-black">{totalStars}</p>
                  <p className="text-xs font-black text-slate-500">Stars</p>
                </div>
                <div className="rounded-lg bg-sky-100 px-3 py-2">
                  <p className="text-2xl font-black">{bestScore}</p>
                  <p className="text-xs font-black text-slate-500">Best</p>
                </div>
                <div className="rounded-lg bg-violet-100 px-3 py-2">
                  <p className="text-2xl font-black">{childProgress.length}</p>
                  <p className="text-xs font-black text-slate-500">Apps</p>
                </div>
              </div>
            </div>

            <div className="grid gap-3 p-5 md:grid-cols-2">
              {apps.map((app) => {
                const appProgress = childProgress.find((item) => item.app_id === app.slug);
                return (
                  <article className="rounded-lg bg-white/82 p-4" key={app.slug}>
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-black text-slate-950">{app.name}</h3>
                        <p className="font-bold text-slate-500">{app.category}</p>
                      </div>
                      <span className="rounded-lg bg-slate-100 px-3 py-1 text-sm font-black text-slate-600">
                        {appProgress?.completed_sessions ?? 0} sessions
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-lg bg-yellow-50 p-3">
                        <Star className="mb-1 size-5 text-yellow-500" fill="currentColor" />
                        <p className="text-2xl font-black">{appProgress?.stars ?? 0}</p>
                        <p className="text-xs font-black text-slate-500">Stars</p>
                      </div>
                      <div className="rounded-lg bg-emerald-50 p-3">
                        <Trophy className="mb-1 size-5 text-emerald-600" />
                        <p className="text-2xl font-black">{appProgress?.best_score ?? 0}</p>
                        <p className="text-xs font-black text-slate-500">Best score</p>
                      </div>
                      <div className="rounded-lg bg-rose-50 p-3">
                        <Flame className="mb-1 size-5 text-rose-500" fill="currentColor" />
                        <p className="text-2xl font-black">{appProgress?.best_streak ?? 0}</p>
                        <p className="text-xs font-black text-slate-500">Best streak</p>
                      </div>
                      <div className="rounded-lg bg-sky-50 p-3">
                        <CalendarDays className="mb-1 size-5 text-sky-600" />
                        <p className="text-sm font-black">{formatDate(appProgress?.last_played_at)}</p>
                        <p className="text-xs font-black text-slate-500">Last played</p>
                      </div>
                    </div>
                    {appProgress?.unlocked_rewards?.length ? (
                      <p className="mt-3 rounded-lg bg-violet-50 p-3 text-sm font-black text-violet-700">
                        Rewards: {appProgress.unlocked_rewards.join(", ")}
                      </p>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
