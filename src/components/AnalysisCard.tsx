import { useState } from "react";
import { motion } from "framer-motion";
import {
  BookOpen, Building2, FolderTree, FileCode2, Cpu, MessageSquare,
  Star, GitFork, AlertCircle, Scale, Calendar, Link as LinkIcon,
} from "lucide-react";
import type { AnalysisResult, KeyStatement } from "@/types";
import { TechBadge, categoryLabel } from "./TechBadge";
import { cn } from "@/utils/cn";
import { useNavigate } from "react-router-dom";

type Tab = "summary" | "architecture" | "folders" | "files" | "tech";

const TABS: { id: Tab; label: string; icon: typeof BookOpen }[] = [
  { id: "summary", label: "Summary", icon: BookOpen },
  { id: "architecture", label: "Architecture", icon: Building2 },
  { id: "folders", label: "Folders", icon: FolderTree },
  { id: "files", label: "Files", icon: FileCode2 },
  { id: "tech", label: "Tech Stack", icon: Cpu },
];

function formatCount(n: number): string {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return String(n);
}

function renderText(text: string) {
  // Render markdown-ish bold and inline code and lists
  const lines = text.split("\n");
  return lines.map((line, i) => {
    if (!line.trim()) return <div key={i} className="h-2" />;
    // bold **text**
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <div key={i} className="leading-relaxed">
        {parts.map((p, j) => {
          if (p.startsWith("**") && p.endsWith("**")) {
            return <strong key={j} className="font-semibold text-ink-900">{p.slice(2, -2)}</strong>;
          }
          if (p.startsWith("`") && p.endsWith("`")) {
            return <code key={j} className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-[0.85em] text-brand-700">{p.slice(1, -1)}</code>;
          }
          return <span key={j}>{p}</span>;
        })}
      </div>
    );
  });
}

export function AnalysisCard({ analysis }: { analysis: AnalysisResult }) {
  const [tab, setTab] = useState<Tab>("summary");
  const navigate = useNavigate();
  const { repo } = analysis;

  const techByCat = new Map<string, typeof analysis.technologies>();
  for (const t of analysis.technologies) {
    if (!techByCat.has(t.category)) techByCat.set(t.category, []);
    techByCat.get(t.category)!.push(t);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-card">
      {/* Repo header */}
      <div className="border-b border-gray-100 bg-gradient-to-br from-white to-brand-50/30 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            {repo.avatarUrl && (
              <img
                src={repo.avatarUrl}
                alt={repo.owner}
                className="h-12 w-12 rounded-xl ring-1 ring-gray-200"
              />
            )}
            <div className="min-w-0">
              <a
                href={`https://github.com/${repo.fullName}`}
                target="_blank"
                rel="noreferrer"
                className="text-lg font-bold text-ink-900 hover:text-brand-600 hover:underline"
              >
                {repo.fullName}
              </a>
              <p className="mt-0.5 max-w-xl text-sm text-ink-600">
                {repo.description ?? "No description provided."}
              </p>
              {repo.topics.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {repo.topics.slice(0, 8).map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3 text-sm text-ink-600">
            <span className="flex items-center gap-1.5">
              <Star className="h-4 w-4 text-amber-500" />
              <span className="font-semibold text-ink-900">{formatCount(repo.stars)}</span>
              <span className="hidden sm:inline text-ink-500">stars</span>
            </span>
            <span className="flex items-center gap-1.5">
              <GitFork className="h-4 w-4 text-ink-500" />
              <span className="font-semibold text-ink-900">{formatCount(repo.forks)}</span>
              <span className="hidden sm:inline text-ink-500">forks</span>
            </span>
            {repo.license && (
              <span className="flex items-center gap-1.5">
                <Scale className="h-4 w-4 text-ink-500" />
                <span className="hidden sm:inline text-ink-500">license</span>
                <span className="font-semibold text-ink-900">{repo.license}</span>
              </span>
            )}
            {repo.language && (
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />
                <span className="font-semibold text-ink-900">{repo.language}</span>
              </span>
            )}
          </div>
        </div>

        {repo.homepage && (
          <div className="mt-3">
            <a
              href={repo.homepage}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 hover:underline"
            >
              <LinkIcon className="h-3 w-3" />
              {repo.homepage.replace(/^https?:\/\//, "")}
            </a>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto border-b border-gray-100 px-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-colors",
                active ? "text-brand-600" : "text-ink-500 hover:text-ink-900"
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="whitespace-nowrap">{t.label}</span>
              {active && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand-500"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div className="p-5 sm:p-6">
        {tab === "summary" && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-5"
          >
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-500">Project Summary</h3>
              <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-5 text-[15px] leading-relaxed text-ink-800">
                {renderText(analysis.summary)}
              </div>
            </div>

            <KeyStatementsSection statements={analysis.keyStatements} />

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-500">Purpose</h3>
              <div className="rounded-xl border border-brand-100 bg-brand-50/40 p-4 text-sm text-ink-800">
                {renderText(analysis.purpose)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat icon={Star} label="Stars" value={formatCount(repo.stars)} />
              <Stat icon={GitFork} label="Forks" value={formatCount(repo.forks)} />
              <Stat icon={AlertCircle} label="Open issues" value={formatCount(repo.openIssues)} />
              <Stat icon={Calendar} label="Last update" value={new Date(repo.updatedAt).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })} />
            </div>
            <button
              onClick={() => navigate("/chat")}
              className="inline-flex items-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
            >
              <MessageSquare className="h-4 w-4" />
              Ask AI about this repo
            </button>
          </motion.div>
        )}

        {tab === "architecture" && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-500">Architecture</h3>
            <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-5 text-sm text-ink-800">
              {renderText(analysis.architecture)}
            </div>
          </motion.div>
        )}

        {tab === "folders" && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-500">
              Folder Descriptions ({analysis.folders.length})
            </h3>
            <div className="space-y-2">
              {analysis.folders.map((f) => (
                <div
                  key={f.path}
                  className="flex flex-col gap-1 rounded-xl border border-gray-100 bg-white p-3 sm:flex-row sm:items-center sm:gap-4"
                >
                  <code className="inline-flex w-fit items-center gap-1.5 rounded-md bg-brand-50 px-2 py-1 font-mono text-xs font-medium text-brand-700">
                    {f.path}
                  </code>
                  <span className="text-sm text-ink-700">{f.description}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {tab === "files" && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-500">
              Important Files ({analysis.files.length})
            </h3>
            <div className="space-y-2">
              {analysis.files.map((f) => (
                <div
                  key={f.path}
                  className="flex flex-col gap-1 rounded-xl border border-gray-100 bg-white p-3 sm:flex-row sm:items-center sm:gap-4"
                >
                  <code className="inline-flex w-fit items-center gap-1.5 rounded-md bg-gray-100 px-2 py-1 font-mono text-xs font-medium text-ink-700">
                    {f.path}
                  </code>
                  <span className="text-sm text-ink-700">{f.description}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {tab === "tech" && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-500">
              Detected Tech Stack ({analysis.technologies.length})
            </h3>
            {analysis.technologies.length === 0 ? (
              <p className="text-sm text-ink-500">No technologies were detected from the config files.</p>
            ) : (
              <div className="space-y-4">
                {Array.from(techByCat.entries()).map(([cat, items]) => (
                  <div key={cat}>
                    <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-500">
                      {categoryLabel(cat as any)} <span className="text-ink-400">· {items.length}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {items.map((t) => (
                        <TechBadge key={t.name} name={t.name} category={t.category} detectedFrom={t.detectedFrom} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Star; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-3">
      <div className="flex items-center gap-1.5 text-ink-500">
        <Icon className="h-3.5 w-3.5" />
        <span className="text-[11px] font-medium uppercase tracking-wide">{label}</span>
      </div>
      <div className="mt-1 text-base font-bold text-ink-900">{value}</div>
    </div>
  );
}

const TONE_STYLES: Record<KeyStatement["tone"], { wrap: string; dot: string; value: string }> = {
  info: { wrap: "border-blue-100 bg-blue-50/40", dot: "bg-blue-500", value: "text-blue-700" },
  positive: { wrap: "border-brand-200 bg-brand-50/50", dot: "bg-brand-500", value: "text-brand-700" },
  neutral: { wrap: "border-gray-200 bg-gray-50/60", dot: "bg-gray-400", value: "text-ink-800" },
  warning: { wrap: "border-amber-200 bg-amber-50/50", dot: "bg-amber-500", value: "text-amber-700" },
};

function KeyStatementsSection({ statements }: { statements: KeyStatement[] }) {
  if (!statements || statements.length === 0) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 }}
    >
      <div className="mb-2 flex items-center gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-500">Key Statements</h3>
        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-ink-500">
          {statements.length} highlights
        </span>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">
        {statements.map((s, i) => {
          const tone = TONE_STYLES[s.tone];
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.08 + i * 0.03 }}
              className={cn("rounded-xl border p-3", tone.wrap)}
            >
              <div className="mb-1 flex items-center gap-1.5">
                <span className={cn("h-1.5 w-1.5 rounded-full", tone.dot)} />
                <span className="text-[10px] font-semibold uppercase tracking-wide text-ink-500">
                  {s.label}
                </span>
              </div>
              <div className={cn("text-sm font-semibold leading-snug", tone.value)}>
                {s.value}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
