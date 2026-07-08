import { Rocket } from "lucide-react";
import Link from "next/link";

export function BrandMark() {
  return (
    <Link className="focus-ring inline-flex items-center gap-3 rounded-lg" href="/">
      <span className="grid size-12 place-items-center rounded-lg bg-sky-300 text-slate-900 shadow-[0_5px_0_rgba(20,33,61,0.12)]">
        <Rocket className="size-7" strokeWidth={3} />
      </span>
      <span className="leading-none">
        <span className="block text-xl font-black text-slate-950">Kids Learning</span>
        <span className="block text-sm font-extrabold text-slate-600">Portal</span>
      </span>
    </Link>
  );
}
