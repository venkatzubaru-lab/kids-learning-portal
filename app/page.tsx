import { ArrowRight, ChartNoAxesColumnIncreasing, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { BrandMark } from "@/components/layout/BrandMark";
import { learningApps } from "@/lib/app-catalog";

export default function LandingPage() {
  return (
    <main className="min-h-dvh px-5 py-6">
      <nav className="mx-auto flex max-w-7xl items-center justify-between">
        <BrandMark />
        <div className="flex gap-2">
          <Link className="secondary-button min-h-10 px-4 py-2 text-sm" href="/login">
            Login
          </Link>
          <Link className="primary-button min-h-10 px-4 py-2 text-sm" href="/signup">
            Sign up
          </Link>
        </div>
      </nav>

      <section className="mx-auto grid max-w-7xl items-center gap-8 py-12 lg:grid-cols-[1fr_0.85fr] lg:py-20">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-lg bg-white/80 px-4 py-2 text-sm font-black text-slate-700">
            <Sparkles className="size-4 text-yellow-500" strokeWidth={3} />
            One parent portal. Friendly learning worlds.
          </div>
          <h1 className="max-w-4xl text-5xl font-black leading-[0.98] text-slate-950 sm:text-6xl lg:text-7xl">
            Kid-friendly apps with parent-owned progress.
          </h1>
          <p className="mt-5 max-w-2xl text-xl font-bold leading-8 text-slate-650">
            Create child profiles, pick a learning app, and keep every score, star, streak, reward,
            and session safely under one parent account.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link className="primary-button text-lg" href="/signup">
              Start learning
              <ArrowRight className="size-5" strokeWidth={3} />
            </Link>
            <Link className="secondary-button text-lg" href="/login">
              Parent login
            </Link>
          </div>
        </div>

        <div className="app-card grid gap-4 p-4">
          <div className="grid grid-cols-2 gap-3">
            {learningApps.map((app) => (
              <div className={`rounded-lg bg-gradient-to-br ${app.gradient} p-4`} key={app.slug}>
                <div className="mb-7 text-4xl">
                  {app.icon === "Rocket" ? "🚀" : app.icon === "Pizza" ? "🍕" : app.icon === "Clock3" ? "🕒" : "😊"}
                </div>
                <h2 className="text-xl font-black text-slate-950">{app.name}</h2>
                <p className="mt-1 text-sm font-extrabold text-slate-700">{app.category}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-white/82 p-4">
              <ShieldCheck className="mb-2 size-8 text-emerald-600" strokeWidth={3} />
              <p className="font-black">Supabase Auth and RLS</p>
              <p className="text-sm font-bold text-slate-600">Parents only see their own data.</p>
            </div>
            <div className="rounded-lg bg-white/82 p-4">
              <ChartNoAxesColumnIncreasing className="mb-2 size-8 text-violet-600" strokeWidth={3} />
              <p className="font-black">Progress by child</p>
              <p className="text-sm font-bold text-slate-600">Scores, stars, streaks, and rewards.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
