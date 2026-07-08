import { BookOpen, ChartNoAxesColumnIncreasing, LayoutDashboard, Shapes, Users } from "lucide-react";
import Link from "next/link";
import type { ChildProfile } from "@/types/learning";
import { BrandMark } from "./BrandMark";
import { LogoutButton } from "./LogoutButton";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/children", label: "Children", icon: Users },
  { href: "/apps", label: "Apps", icon: Shapes },
  { href: "/progress", label: "Progress", icon: ChartNoAxesColumnIncreasing }
];

export function PortalShell({
  children,
  childProfiles,
  activeChild,
  userEmail
}: {
  children: React.ReactNode;
  childProfiles: ChildProfile[];
  activeChild: ChildProfile | null;
  userEmail?: string;
}) {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-white/70 bg-white/78 px-4 py-3 backdrop-blur lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <BrandMark />
          <div className="flex items-center gap-3">
            <Link className="secondary-button min-h-10 px-3 py-2 text-sm" href="/children">
              <BookOpen className="size-4" strokeWidth={3} />
              {activeChild ? activeChild.name : childProfiles.length ? "Pick child" : "Add child"}
            </Link>
            <span className="hidden max-w-44 truncate text-sm font-extrabold text-slate-500 md:block">
              {userEmail}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[14rem_1fr] lg:px-8">
        <nav className="app-card grid gap-2 self-start p-3 lg:sticky lg:top-24">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                className="focus-ring flex min-h-12 items-center gap-3 rounded-lg px-3 py-2 font-black text-slate-700 transition hover:bg-sky-100"
                href={item.href}
                key={item.href}
              >
                <Icon className="size-5 text-sky-700" strokeWidth={3} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div>{children}</div>
      </div>
    </div>
  );
}
