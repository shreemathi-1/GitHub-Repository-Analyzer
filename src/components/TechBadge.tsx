import type { TechCategory } from "@/types";
import { cn } from "@/utils/cn";

const STYLES: Record<TechCategory, { bg: string; text: string; dot: string; label: string }> = {
  frontend: { bg: "bg-blue-50", text: "text-blue-700", dot: "bg-blue-500", label: "Frontend" },
  backend: { bg: "bg-violet-50", text: "text-violet-700", dot: "bg-violet-500", label: "Backend" },
  database: { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500", label: "Database" },
  infrastructure: { bg: "bg-rose-50", text: "text-rose-700", dot: "bg-rose-500", label: "Infra" },
  language: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500", label: "Language" },
  tooling: { bg: "bg-slate-100", text: "text-slate-700", dot: "bg-slate-500", label: "Tooling" },
  styling: { bg: "bg-pink-50", text: "text-pink-700", dot: "bg-pink-500", label: "Styling" },
  testing: { bg: "bg-cyan-50", text: "text-cyan-700", dot: "bg-cyan-500", label: "Testing" },
};

export function TechBadge({
  name,
  category,
  detectedFrom,
  size = "md",
}: {
  name: string;
  category: TechCategory;
  detectedFrom?: string;
  size?: "sm" | "md";
}) {
  const s = STYLES[category];
  return (
    <div
      className={cn(
        "group inline-flex items-center gap-1.5 rounded-full border border-gray-200/70 font-medium",
        s.bg,
        size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"
      )}
      title={detectedFrom ? `Detected from ${detectedFrom}` : undefined}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", s.dot)} />
      <span className={s.text}>{name}</span>
    </div>
  );
}

export function categoryLabel(c: TechCategory): string {
  return STYLES[c].label;
}
