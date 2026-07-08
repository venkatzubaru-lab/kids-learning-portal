"use client";

import { CheckCircle2, Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { supabaseMissingConfigMessage } from "@/lib/supabase/env";
import type { ChildProfile } from "@/types/learning";

const missingChildProfilesTableMessage =
  "Child profile table is missing in Supabase. Run the database setup SQL from README.md.";
const childProfilesPermissionMessage =
  "Child profile table permissions are missing in Supabase. Run the database setup SQL from README.md.";

const setActiveChildCookie = (childId: string) => {
  document.cookie = `active_child_id=${childId}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
};

const isMissingChildProfilesTableError = (error: unknown) => {
  const { code, message } = error as { code?: string; message?: string };
  const normalizedMessage = message?.toLowerCase() ?? "";

  return (
    (code === "PGRST205" && normalizedMessage.includes("child_profiles")) ||
    (normalizedMessage.includes("child_profiles") &&
      (normalizedMessage.includes("schema cache") || normalizedMessage.includes("could not find the table")))
  );
};

const isChildProfilesPermissionError = (error: unknown) => {
  const { message } = error as { message?: string };
  const normalizedMessage = message?.toLowerCase() ?? "";

  return normalizedMessage.includes("permission denied") && normalizedMessage.includes("child_profiles");
};

const getChildProfileErrorMessage = (error: unknown, fallbackMessage: string) => {
  if (isMissingChildProfilesTableError(error)) {
    return missingChildProfilesTableMessage;
  }

  if (isChildProfilesPermissionError(error)) {
    return childProfilesPermissionMessage;
  }

  return error instanceof Error
    ? error.message
    : ((error as { message?: string })?.message ?? fallbackMessage);
};

export function ChildProfilesManager({
  initialProfiles,
  initialActiveChildId
}: {
  initialProfiles: ChildProfile[];
  initialActiveChildId: string | null;
}) {
  const router = useRouter();
  const [profiles, setProfiles] = useState<ChildProfile[]>(initialProfiles);
  const [activeChildId, setActiveChildId] = useState(initialActiveChildId);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [loadingError, setLoadingError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const loadProfiles = async () => {
    setLoadingError("");
    setLoadingProfiles(true);

    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setLoadingError(supabaseMissingConfigMessage);
        return;
      }

      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser();

      if (userError) {
        setLoadingError(userError.message);
        return;
      }

      if (!user) {
        setLoadingError("Please log in again before creating a child profile.");
        return;
      }

      const { data, error } = await supabase
        .from("child_profiles")
        .select("*")
        .eq("parent_id", user.id)
        .order("created_at", { ascending: false });

      if (error) {
        setLoadingError(getChildProfileErrorMessage(error, "Could not load child profiles."));
        return;
      }

      setProfiles((data ?? []) as ChildProfile[]);
    } catch (error) {
      console.error("Load child profiles failed:", error);
      setLoadingError(getChildProfileErrorMessage(error, "Could not load child profiles."));
    } finally {
      setLoadingProfiles(false);
    }
  };

  useEffect(() => {
    void loadProfiles();
    // The loader intentionally runs once when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectChild = (childId: string) => {
    setActiveChildId(childId);
    setActiveChildCookie(childId);
    router.refresh();
  };

  const handleCreateProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const birthYearValue = String(formData.get("birthYear") ?? "").trim();
    const currentYear = new Date().getFullYear();

    if (!name) {
      setFormError("Please enter a child name.");
      return;
    }

    let birthYear: number | null = null;
    if (birthYearValue) {
      const parsedBirthYear = Number(birthYearValue);
      if (
        !Number.isInteger(parsedBirthYear) ||
        parsedBirthYear < 1900 ||
        parsedBirthYear > currentYear
      ) {
        setFormError(`Birth year must be a valid number between 1900 and ${currentYear}.`);
        return;
      }
      birthYear = parsedBirthYear;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setFormError(supabaseMissingConfigMessage);
      return;
    }

    setSaving(true);

    try {
      const {
        data: { user },
        error: userError
      } = await supabase.auth.getUser();

      if (userError) {
        setFormError(userError.message);
        return;
      }

      if (!user) {
        setFormError("Please log in again before creating a child profile.");
        return;
      }

      const { data, error } = await supabase
        .from("child_profiles")
        .insert({
          parent_id: user.id,
          name,
          birth_year: birthYear
        })
        .select()
        .single();

      if (error) {
        console.error("Create child profile failed:", error);
        setFormError(getChildProfileErrorMessage(error, "Could not create child profile."));
        return;
      }

      const createdProfile = data as ChildProfile;
      setProfiles((currentProfiles) => [createdProfile, ...currentProfiles]);
      setActiveChildId(createdProfile.id);
      setActiveChildCookie(createdProfile.id);
      form.reset();
      setSuccessMessage(`${createdProfile.name} was added.`);
      router.refresh();
    } catch (error) {
      console.error("Create child profile failed:", error);
      setFormError(getChildProfileErrorMessage(error, "Could not create child profile."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="grid gap-4 lg:grid-cols-[1fr_22rem]">
      <div className="grid content-start gap-3">
        {loadingProfiles && profiles.length === 0 ? (
          <div className="app-card flex items-center gap-3 p-6">
            <Loader2 className="size-5 animate-spin text-sky-700" />
            <p className="font-black text-slate-700">Loading child profiles...</p>
          </div>
        ) : null}

        {loadingError ? (
          <div className="app-card p-6">
            <h2 className="text-2xl font-black text-rose-700">Error loading child profiles</h2>
            <p className="mt-2 font-bold text-slate-600">{loadingError}</p>
            <button className="secondary-button mt-4" onClick={loadProfiles} type="button">
              Try again
            </button>
          </div>
        ) : null}

        {!loadingProfiles && !loadingError && profiles.length === 0 ? (
          <div className="app-card p-6">
            <h2 className="text-2xl font-black">No child profiles yet</h2>
            <p className="mt-2 font-bold text-slate-600">Create one to start saving app progress.</p>
          </div>
        ) : null}

        {profiles.map((child) => {
          const selected = activeChildId === child.id;
          return (
            <article className="app-card flex items-center gap-4 p-4" key={child.id}>
              <div
                className="grid size-14 place-items-center rounded-lg text-2xl font-black"
                style={{ backgroundColor: child.avatar_color ?? "#5cd1f5" }}
              >
                {child.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-2xl font-black text-slate-950">{child.name}</h2>
                <p className="font-bold text-slate-500">
                  {child.birth_year ? `Born ${child.birth_year}` : "No birth year set"}
                </p>
              </div>
              <button
                className={selected ? "primary-button" : "secondary-button"}
                onClick={() => handleSelectChild(child.id)}
                type="button"
              >
                {selected ? <CheckCircle2 className="size-5" strokeWidth={3} /> : null}
                {selected ? "Selected" : "Select"}
              </button>
            </article>
          );
        })}
      </div>

      <form className="app-card grid self-start gap-4 p-5" onSubmit={handleCreateProfile}>
        <div className="flex items-center gap-2">
          <Plus className="size-6 text-emerald-600" strokeWidth={3} />
          <h2 className="text-2xl font-black text-slate-950">Add child</h2>
        </div>
        <label className="grid gap-2 font-black text-slate-800">
          Name
          <input
            className="focus-ring min-h-12 rounded-lg border border-slate-200 bg-white px-4 font-bold"
            disabled={saving}
            name="name"
            required
            type="text"
          />
        </label>
        <label className="grid gap-2 font-black text-slate-800">
          Birth year
          <input
            className="focus-ring min-h-12 rounded-lg border border-slate-200 bg-white px-4 font-bold"
            disabled={saving}
            max={new Date().getFullYear()}
            min="1900"
            name="birthYear"
            type="number"
          />
        </label>
        {formError ? <p className="rounded-lg bg-rose-100 p-3 font-bold text-rose-700">{formError}</p> : null}
        {successMessage ? (
          <p className="rounded-lg bg-emerald-100 p-3 font-bold text-emerald-700">{successMessage}</p>
        ) : null}
        <button className="primary-button" disabled={saving} type="submit">
          {saving ? <Loader2 className="size-5 animate-spin" /> : null}
          {saving ? "Creating..." : "Create profile"}
        </button>
      </form>
    </section>
  );
}
