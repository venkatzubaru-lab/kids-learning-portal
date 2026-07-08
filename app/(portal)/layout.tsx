import { redirect } from "next/navigation";
import { getActiveChild, getChildProfiles, ensureParentProfile } from "@/lib/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SupabaseSetupNotice } from "@/components/layout/SupabaseSetupNotice";
import { PortalShell } from "@/components/layout/PortalShell";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    return <SupabaseSetupNotice />;
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  await ensureParentProfile(user);
  const childProfiles = await getChildProfiles();
  const activeChild = await getActiveChild(childProfiles);

  return (
    <PortalShell childProfiles={childProfiles} activeChild={activeChild} userEmail={user.email}>
      {children}
    </PortalShell>
  );
}
