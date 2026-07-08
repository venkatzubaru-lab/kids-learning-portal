import { Baby } from "lucide-react";
import { ChildProfilesManager } from "@/components/children/ChildProfilesManager";
import { getActiveChild, getChildProfiles } from "@/lib/data";

export const metadata = {
  title: "Child Profiles"
};

export default async function ChildrenPage() {
  const childProfiles = await getChildProfiles();
  const activeChild = await getActiveChild(childProfiles);

  return (
    <main className="grid gap-6">
      <section className="app-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black text-slate-950">Child Profiles</h1>
            <p className="mt-2 max-w-2xl font-bold text-slate-600">
              Add each learner once, then choose who is playing before opening an app.
            </p>
          </div>
          <Baby className="size-12 text-sky-600" strokeWidth={3} />
        </div>
      </section>

      <ChildProfilesManager
        initialActiveChildId={activeChild?.id ?? null}
        initialProfiles={childProfiles}
      />
    </main>
  );
}
