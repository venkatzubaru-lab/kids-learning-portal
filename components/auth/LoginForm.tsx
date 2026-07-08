"use client";

import { Loader2, LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { hasSupabaseEnv, supabaseMissingConfigMessage } from "@/lib/supabase/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    setError("");
    setLoading(true);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(supabaseMissingConfigMessage);
      setLoading(false);
      return;
    }

    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      setError(signInError.message);
      setLoading(false);
      return;
    }

    router.push(searchParams.get("next") ?? "/dashboard");
    router.refresh();
  };

  return (
    <form action={handleSubmit} className="app-card grid gap-4 p-5 sm:p-6">
      <label className="grid gap-2 font-black text-slate-800">
        Email
        <input
          className="focus-ring min-h-12 rounded-lg border border-slate-200 bg-white px-4 font-bold"
          name="email"
          required
          type="email"
        />
      </label>
      <label className="grid gap-2 font-black text-slate-800">
        Password
        <input
          className="focus-ring min-h-12 rounded-lg border border-slate-200 bg-white px-4 font-bold"
          minLength={6}
          name="password"
          required
          type="password"
        />
      </label>
      {!hasSupabaseEnv ? (
        <p className="rounded-lg bg-yellow-100 p-3 font-bold text-yellow-900">
          {supabaseMissingConfigMessage}
        </p>
      ) : null}
      {error ? <p className="rounded-lg bg-rose-100 p-3 font-bold text-rose-700">{error}</p> : null}
      <button className="primary-button" disabled={loading || !hasSupabaseEnv} type="submit">
        {loading ? <Loader2 className="size-5 animate-spin" /> : <LogIn className="size-5" strokeWidth={3} />}
        Login
      </button>
      <p className="text-center font-bold text-slate-600">
        New here?{" "}
        <Link className="font-black text-sky-700 underline" href="/signup">
          Create a parent account
        </Link>
      </p>
    </form>
  );
}
