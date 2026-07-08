import { ProgressDashboard } from "@/components/progress/ProgressDashboard";
import { getAllProgress, getApps, getChildProfiles } from "@/lib/data";

export const metadata = {
  title: "Progress Dashboard"
};

export default async function ProgressPage() {
  const [childrenProfiles, apps, progress] = await Promise.all([
    getChildProfiles(),
    getApps(),
    getAllProgress()
  ]);

  return (
    <main className="grid gap-6">
      <section className="app-card p-5 sm:p-6">
        <h1 className="text-4xl font-black text-slate-950">Progress Dashboard</h1>
        <p className="mt-2 max-w-2xl font-bold text-slate-600">
          Review scores, stars, streaks, rewards, completed sessions, and last played dates for
          every child.
        </p>
      </section>
      <ProgressDashboard apps={apps} childrenProfiles={childrenProfiles} progress={progress} />
    </main>
  );
}
