import { ProgressBar } from "./ProgressBar";

interface StatPillProps {
  title: string;
  value: string | number;
  icon: "star" | "flame" | "number" | "target" | "check" | "rocket";
  color: "banana" | "coral" | "sky" | "mint" | "violet";
}

export const IconBadge = ({ icon, color }: Pick<StatPillProps, "icon" | "color">) => (
  <span className={`iconBadge iconBadge--${icon} iconBadge--${color}`} aria-hidden="true" />
);

export const StatPill = ({ title, value, icon, color }: StatPillProps) => (
  <div className="statPill" aria-label={`${title} ${value}`}>
    <IconBadge icon={icon} color={color} />
    <span className="statPill__label">{title}</span>
    <span className="statPill__value">{value}</span>
  </div>
);

interface TopStatsBarProps {
  score: number;
  streak: number;
  remaining: number;
  completed: number;
  total: number;
}

export const TopStatsBar = ({ score, streak, remaining, completed, total }: TopStatsBarProps) => (
  <div className="topStatsBar">
    <div className="topStatsBar__pills">
      <StatPill title="Score" value={score} icon="star" color="banana" />
      <StatPill title="Streak" value={streak} icon="flame" color="coral" />
      <StatPill title="Left" value={remaining} icon="number" color="sky" />
    </div>
    <ProgressBar completed={completed} total={total} />
  </div>
);
