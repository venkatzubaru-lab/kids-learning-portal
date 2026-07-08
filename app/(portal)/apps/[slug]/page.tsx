import Link from "next/link";
import { notFound } from "next/navigation";
import { AppIcon } from "@/components/dashboard/AppIcon";
import { MiniAppPlayer } from "@/components/mini-apps/MiniAppPlayer";
import { getLearningApp, learningApps } from "@/lib/app-catalog";
import { getActiveChild, getChildProfiles, getProgressForChild } from "@/lib/data";

export function generateStaticParams() {
  return learningApps.map((app) => ({ slug: app.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const app = getLearningApp(slug);
  return {
    title: app?.name ?? "Learning App"
  };
}

export default async function IndividualAppPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const app = getLearningApp(slug);

  if (!app) {
    notFound();
  }

  const childProfiles = await getChildProfiles();
  const activeChild = await getActiveChild(childProfiles);
  const progress = activeChild ? await getProgressForChild(activeChild.id) : [];
  const appProgress = progress.find((item) => item.app_id === app.slug);

  return (
    <main className="grid gap-6">
      <section className={`rounded-lg bg-gradient-to-br ${app.gradient} p-5 shadow-[0_10px_0_rgba(20,33,61,0.08)] sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-black uppercase tracking-wide text-slate-600">{app.category}</p>
            <h1 className="mt-1 text-4xl font-black text-slate-950 sm:text-5xl">{app.name}</h1>
            <p className="mt-2 max-w-2xl font-bold text-slate-700">{app.description}</p>
          </div>
          <div className="grid size-20 place-items-center rounded-lg bg-white/82 text-slate-950">
            <AppIcon className="size-11" icon={app.icon} />
          </div>
        </div>
      </section>

      {!activeChild ? (
        <section className="app-card grid gap-4 p-6">
          <h2 className="text-3xl font-black text-slate-950">Choose a child first</h2>
          <p className="font-bold text-slate-600">Progress is saved per child profile.</p>
          <Link className="primary-button justify-self-start" href="/children">
            Go to child profiles
          </Link>
        </section>
      ) : (
        <MiniAppPlayer app={app} child={activeChild} initialProgress={appProgress} />
      )}
    </main>
  );
}
