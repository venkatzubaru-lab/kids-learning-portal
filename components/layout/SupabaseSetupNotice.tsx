import { Database, KeyRound } from "lucide-react";

export function SupabaseSetupNotice() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-10">
      <section className="app-card w-full max-w-2xl p-6 sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-lg bg-yellow-300">
            <Database className="size-7" strokeWidth={3} />
          </span>
          <div>
            <h1 className="text-3xl font-black text-slate-950">Connect Supabase</h1>
            <p className="font-bold text-slate-600">The portal is ready for your project keys.</p>
          </div>
        </div>
        <div className="grid gap-3 rounded-lg bg-slate-950 p-4 text-sm font-bold text-white">
          <div className="flex items-center gap-2 text-yellow-200">
            <KeyRound className="size-5" />
            <span>.env.local</span>
          </div>
          <code>NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co</code>
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key</code>
        </div>
        <p className="mt-5 font-bold text-slate-700">
          Run the SQL in <span className="font-black">supabase/schema.sql</span>, then restart the
          Next.js server.
        </p>
      </section>
    </main>
  );
}
