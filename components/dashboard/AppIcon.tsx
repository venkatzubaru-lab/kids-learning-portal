import { Pizza, Rocket } from "lucide-react";

export function AppIcon({ icon, className = "size-7" }: { icon: string; className?: string }) {
  if (icon === "Pizza") {
    return <Pizza className={className} strokeWidth={3} />;
  }

  return <Rocket className={className} strokeWidth={3} />;
}
