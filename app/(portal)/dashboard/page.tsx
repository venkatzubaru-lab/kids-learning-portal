import { ChartNoAxesColumnIncreasing, Plus, Star, Trophy } from "lucide-react";
import Link from "next/link";
import { LearningAppCard } from "@/components/dashboard/LearningAppCard";
import { getActiveChild, getApps, getChildProfiles, getProgressForChild, getRecentSessions } from "@/lib/data";

export const metadata = {
  title: "Parent Dashboard"
};

export default async function DashboardPage() {
  const childProfiles = await getChildProfiles();
  const activeChild = await getActiveChild(childProfiles);
  const apps = await getApps();
  const progress = activeChild ? await getProgressForChild(activeChild.id) : [];
  const recentSessions = await getRecentSessions(5);

  const totalStars = progress.reduce((sum, item) => sum + item.stars, 0);
  const completedSessions = progress.reduce((sum, item) => sum + item.completed_sessions, 0);
  const bestScore = progress.reduce((best, item) => Math.max(best, item.best_score), 0);

  if (!activeChild) {
    return (
      <main className="app-card grid gap-5 p-6">
        <h1 className="text-4xl font-black text-slate-950">Welcome, parent!</h1>
        <p className="max-w-2xl text-lg font-bold leading-8 text-slate-600">
          Create a child profile first. Then the app can save progress separately for each learner.
        </p>
        <Link className="primary-button justify-self-start" href="/children">
          <Plus className="size-5" strokeWidth={3} />
          Add child profile
        </Link>
      </main>
    );
  }

  return (
    <main className="grid gap-6">
      <section className="app-card p-5 sm:p-6">
        <p className="text-sm font-black uppercase tracking-wide text-sky-700">Parent dashboard</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black text-slate-950 sm:text-5xl">{activeChild.name}'s apps</h1>
            <p className="mt-2 max-w-2xl font-bold text-slate-600">
              Choose a game, finish a session, and the portal saves progress for this child.
            </p>
          </div>
          <Link className="secondary-button" href="/children">
            Switch child
          </Link>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="app-card p-4">
          <Star className="mb-3 size-8 text-yellow-500" fill="currentColor" />
          <p className="text-4xl font-black">{totalStars}</p>
          <p className="font-bold text-slate-500">Total stars</p>
        </div>
        <div className="app-card p-4">
          <Trophy className="mb-3 size-8 text-emerald-600" />
          <p className="text-4xl font-black">{bestScore}</p>
          <p className="font-bold text-slate-500">Best score</p>
        </div>
        <div className="app-card p-4">
          <ChartNoAxesColumnIncreasing className="mb-3 size-8 text-violet-600" />
          <p className="text-4xl font-black">{completedSessions}</p>
          <p className="font-bold text-slate-500">Sessions done</p>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_20rem]">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-2xl font-black text-slate-950">App Library</h2>
            <Link className="font-black text-sky-700 underline" href="/apps">
              View all
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {apps.map((app) => (
              <LearningAppCard
                app={app}
                key={app.slug}
                progress={progress.find((item) => item.app_id === app.slug)}
              />
            ))}
          </div>
        </div>

        <aside className="app-card self-start p-5">
          <h2 className="text-2xl font-black text-slate-950">Recent sessions</h2>
          <div className="mt-4 grid gap-3">
            {recentSessions.length ? (
              recentSessions.map((session) => (
                <div className="rounded-lg bg-white/80 p-3" key={session.id}>
                  <p className="font-black capitalize text-slate-950">{String(session.app_id).replace("-", " ")}</p>
                  <p className="font-bold text-slate-600">
                    Score {session.score} · {session.stars} stars
                  </p>
                </div>
              ))
            ) : (
              <p className="font-bold text-slate-600">Completed sessions will show up here.</p>
            )}
          </div>
        </aside>
      </section>
    </main>
  );
}
