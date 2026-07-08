import { LearningAppCard } from "@/components/dashboard/LearningAppCard";
import { getActiveChild, getApps, getChildProfiles, getProgressForChild } from "@/lib/data";

export const metadata = {
  title: "App Library"
};

export default async function AppsPage() {
  const childProfiles = await getChildProfiles();
  const activeChild = await getActiveChild(childProfiles);
  const apps = await getApps();
  const progress = activeChild ? await getProgressForChild(activeChild.id) : [];

  return (
    <main className="grid gap-6">
      <section className="app-card p-5 sm:p-6">
        <h1 className="text-4xl font-black text-slate-950">App Library</h1>
        <p className="mt-2 max-w-2xl font-bold text-slate-600">
          All mini learning apps live here. Progress saves for {activeChild?.name ?? "the selected child"}.
        </p>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {apps.map((app) => (
          <LearningAppCard
            app={app}
            cta="Open app"
            key={app.slug}
            progress={progress.find((item) => item.app_id === app.slug)}
          />
        ))}
      </section>
    </main>
  );
}
