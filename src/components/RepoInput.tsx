import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Search, Sparkles, Star, GitFork, Clock, Loader2, AlertCircle } from "lucide-react";
import { useStore } from "@/store/useStore";
import { analyzeRepository } from "@/services/api";
import { isValidGitHubUrl } from "@/services/github";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import type { RecentAnalysis } from "@/types";

const SUGGESTIONS = [
  "https://github.com/facebook/react",
  "https://github.com/vercel/next.js",
  "https://github.com/microsoft/vscode",
  "https://github.com/torvalds/linux",
];

export function RepoInput() {
  const navigate = useNavigate();
  const setStatus = useStore((s) => s.setStatus);
  const setError = useStore((s) => s.setError);
  const setAnalysis = useStore((s) => s.setAnalysis);
  const addRecent = useStore((s) => s.addRecent);
  const recent = useStore((s) => s.recent);

  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const valid = url.trim().length > 0 && isValidGitHubUrl(url);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!valid) {
      setError("Please enter a valid GitHub URL like https://github.com/owner/repo");
      toast.error("Invalid GitHub URL");
      return;
    }
    setLoading(true);
    setStatus("loading");
    setError(null);
    // Navigate immediately so the user sees the analysis loading state
    navigate("/analysis");
    try {
      const result = await analyzeRepository(url.trim());
      setAnalysis(result);
      setStatus("done");
      const rec: RecentAnalysis = {
        fullName: result.repo.fullName,
        description: result.repo.description,
        language: result.repo.language,
        stars: result.repo.stars,
        analyzedAt: Date.now(),
      };
      addRecent(rec);
      toast.success(`Analyzed ${result.repo.fullName}`);
      navigate("/analysis");
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? err?.message ?? "Failed to analyze repository";
      setError(msg);
      setStatus("error");
      if (err?.response?.status === 404) {
        toast.error("Repository not found. Check the URL and try again.");
      } else if (err?.response?.status === 403) {
        toast.error("GitHub API rate limit reached. Please wait a moment and try again.");
      } else {
        toast.error(msg);
      }
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="relative">
        <div className="group relative flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-2 shadow-card transition-all focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100 sm:flex-row sm:items-center sm:gap-2 sm:p-2">
          <div className="flex flex-1 items-center gap-2.5 px-2">
            <Search className="h-5 w-5 shrink-0 text-ink-500" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste a GitHub repository URL…"
              className="w-full bg-transparent py-2.5 text-[15px] text-ink-900 placeholder:text-ink-500 focus:outline-none"
              autoComplete="off"
              spellCheck={false}
            />
            {url && !valid && (
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-500" />
            )}
          </div>
          <button
            type="submit"
            disabled={loading || !valid}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:shadow-lg hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Analyze
              </>
            )}
          </button>
        </div>
      </form>

      {/* Suggestions */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-ink-500">Try:</span>
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => setUrl(s)}
            className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-ink-700 transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
          >
            {s.replace("https://github.com/", "")}
          </button>
        ))}
      </div>

      {/* Recent */}
      {recent.length > 0 && (
        <div className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink-900">Recent analyses</h3>
            <span className="text-xs text-ink-500">{recent.length} repos</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {recent.map((r, i) => (
              <motion.button
                key={r.fullName}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => {
                  setUrl(`https://github.com/${r.fullName}`);
                }}
                className="group flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 text-left transition-all hover:border-brand-300 hover:bg-brand-50/40 hover:shadow-soft"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 text-xs font-bold text-ink-700">
                  {r.fullName.split("/")[0].slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-ink-900">{r.fullName}</div>
                  <div className="truncate text-xs text-ink-500">
                    {r.description ?? "No description"}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-xs text-ink-500">
                  {r.language && (
                    <span className="hidden items-center gap-1 sm:flex">
                      <span className="h-2 w-2 rounded-full bg-brand-500" />
                      {r.language}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Star className="h-3 w-3" />
                    {r.stars >= 1000 ? `${(r.stars / 1000).toFixed(1)}k` : r.stars}
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Helper footer */}
      <div className="mt-6 flex items-center justify-center gap-4 text-xs text-ink-500">
        <span className="flex items-center gap-1.5">
          <GitFork className="h-3.5 w-3.5" /> Fetches real GitHub data
        </span>
        <span className="flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" /> ~5–10s analysis
        </span>
      </div>
    </div>
  );
}
