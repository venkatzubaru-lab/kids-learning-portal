import { Clock3, Pizza, Rocket, Smile } from "lucide-react";

export function AppIcon({ icon, className = "size-7" }: { icon: string; className?: string }) {
  if (icon === "Pizza") {
    return <Pizza className={className} strokeWidth={3} />;
  }

  if (icon === "Smile") {
    return <Smile className={className} strokeWidth={3} />;
  }

  if (icon === "Clock3") {
    return <Clock3 className={className} strokeWidth={3} />;
  }

  return <Rocket className={className} strokeWidth={3} />;
}
