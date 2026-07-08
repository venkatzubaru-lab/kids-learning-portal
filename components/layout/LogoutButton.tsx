"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase?.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <button className="secondary-button min-h-10 px-3 py-2 text-sm" type="button" onClick={handleLogout}>
      <LogOut className="size-4" strokeWidth={3} />
      Logout
    </button>
  );
}
