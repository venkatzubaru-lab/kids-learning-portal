"use client";

import { Loader2, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { hasSupabaseEnv, siteUrl, supabaseMissingConfigMessage } from "@/lib/supabase/env";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function SignupForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    setError("");
    setMessage("");
    setLoading(true);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(supabaseMissingConfigMessage);
      setLoading(false);
      return;
    }

    const displayName = String(formData.get("displayName") ?? "Parent");
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
        emailRedirectTo: `${siteUrl}/auth/callback`
      }
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      router.push("/children");
      router.refresh();
      return;
    }

    setMessage("Check your email to confirm the account, then come back to login.");
    setLoading(false);
  };

  return (
    <form action={handleSubmit} className="app-card grid gap-4 p-5 sm:p-6">
      <label className="grid gap-2 font-black text-slate-800">
        Parent name
        <input
          className="focus-ring min-h-12 rounded-lg border border-slate-200 bg-white px-4 font-bold"
          name="displayName"
          required
          type="text"
        />
      </label>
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
      {message ? <p className="rounded-lg bg-emerald-100 p-3 font-bold text-emerald-700">{message}</p> : null}
      <button className="primary-button" disabled={loading || !hasSupabaseEnv} type="submit">
        {loading ? <Loader2 className="size-5 animate-spin" /> : <UserPlus className="size-5" strokeWidth={3} />}
        Create account
      </button>
      <p className="text-center font-bold text-slate-600">
        Already have an account?{" "}
        <Link className="font-black text-sky-700 underline" href="/login">
          Login
        </Link>
      </p>
    </form>
  );
}
