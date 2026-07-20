import { CalendarDays, Flame, Star } from "lucide-react";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { AppProgress, LearningApp } from "@/types/learning";
import { AppIcon } from "./AppIcon";

export function LearningAppCard({
  app,
  progress,
  cta = "Open App"
}: {
  app: LearningApp;
  progress?: AppProgress;
  cta?: string;
}) {
  const directRoutes = new Set(["emotion-faces", "time-learning-clock"]);
  const href = directRoutes.has(app.slug) ? `/${app.slug}` : `/apps/${app.slug}`;

  return (
    <Link
      className="app-card focus-ring group grid gap-4 overflow-hidden p-4 transition hover:-translate-y-1"
      href={href}
    >
      <div className={`rounded-lg bg-gradient-to-br ${app.gradient} p-4`}>
        <div className="mb-10 grid size-14 place-items-center rounded-lg bg-white/80 text-slate-950">
          <AppIcon icon={app.icon} />
        </div>
        <p className="text-sm font-black uppercase tracking-wide text-slate-600">{app.category}</p>
        <h2 className="mt-1 text-3xl font-black text-slate-950">{app.name}</h2>
        <p className="mt-2 min-h-12 font-bold leading-6 text-slate-700">{app.description}</p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-lg bg-yellow-100 p-3">
          <Star className="mb-1 size-5 text-yellow-500" fill="currentColor" />
          <p className="text-2xl font-black">{progress?.stars ?? 0}</p>
          <p className="text-xs font-black text-slate-500">Stars</p>
        </div>
        <div className="rounded-lg bg-rose-100 p-3">
          <Flame className="mb-1 size-5 text-rose-500" fill="currentColor" />
          <p className="text-2xl font-black">{progress?.best_streak ?? 0}</p>
          <p className="text-xs font-black text-slate-500">Streak</p>
        </div>
        <div className="rounded-lg bg-sky-100 p-3">
          <CalendarDays className="mb-1 size-5 text-sky-600" />
          <p className="truncate text-sm font-black">{formatDate(progress?.last_played_at)}</p>
          <p className="text-xs font-black text-slate-500">Last</p>
        </div>
      </div>

      <div className="primary-button min-h-11 justify-self-start px-4 py-2 text-sm">{cta}</div>
    </Link>
  );
}
