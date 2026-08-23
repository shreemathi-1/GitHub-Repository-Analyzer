import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, Sparkles, FolderTree as FolderIcon, MessageSquare } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { AnalysisCard } from "@/components/AnalysisCard";
import { RepoTree } from "@/components/RepoTree";
import { useStore } from "@/store/useStore";

const LOADING_STEPS = [
  "Parsing repository URL…",
  "Fetching metadata from GitHub…",
  "Building file tree…",
  "Reading README and config files…",
  "Detecting tech stack…",
  "Generating detailed summary & key statements…",
];

export default function Analysis() {
  const navigate = useNavigate();
  const analysis = useStore((s) => s.analysis);
  const status = useStore((s) => s.status);

  useEffect(() => {
    document.title = analysis
      ? `${analysis.repo.fullName} · RepoMind AI`
      : "Analysis · RepoMind AI";
  }, [analysis]);

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />

      {status === "loading" && (
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <LoadingState />
        </div>
      )}

      {status !== "loading" && !analysis && (
        <div className="mx-auto max-w-3xl px-4 py-20 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-ink-400" />
          <h2 className="mt-4 text-xl font-semibold text-ink-900">No analysis yet</h2>
          <p className="mt-1 text-sm text-ink-500">Go to the dashboard and paste a GitHub URL.</p>
          <button
            onClick={() => navigate("/")}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
          >
            <Sparkles className="h-4 w-4" />
            Analyze a repository
          </button>
        </div>
      )}

      {status !== "loading" && analysis && (
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm text-ink-500">
              <button onClick={() => navigate("/")} className="font-medium text-brand-600 hover:underline">
                Dashboard
              </button>
              <span>/</span>
              <span className="font-medium text-ink-700">{analysis.repo.fullName}</span>
            </div>
            <button
              onClick={() => navigate("/chat")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-ink-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-ink-800"
            >
              <MessageSquare className="h-4 w-4" />
              Chat with AI
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[280px_1fr]">
            {/* Tree sidebar */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:sticky lg:top-20 lg:h-[calc(100vh-7rem)]"
            >
              <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-card">
                <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3">
                  <FolderIcon className="h-4 w-4 text-brand-500" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink-500">
                    Repository tree
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto">
                  <RepoTree tree={analysis.tree} />
                </div>
              </div>
            </motion.div>

            {/* Main analysis */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="min-w-0"
            >
              <AnalysisCard analysis={analysis} />
            </motion.div>
          </div>
        </main>
      )}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="relative mb-6">
        <div className="absolute inset-0 rounded-full bg-brand-400/30 blur-xl pulse-ring" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 shadow-glow">
          <Sparkles className="h-8 w-8 text-white" strokeWidth={2.2} />
        </div>
      </div>
      <h2 className="text-lg font-semibold text-ink-900">Analyzing repository…</h2>
      <p className="mt-1 text-sm text-ink-500">Fetching real data and generating AI insights.</p>

      <div className="mt-8 w-full max-w-sm space-y-2">
        {LOADING_STEPS.map((step, i) => (
          <motion.div
            key={step}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.35, duration: 0.3 }}
            className="flex items-center gap-2.5 rounded-lg border border-gray-100 bg-white px-3 py-2 text-left text-sm text-ink-700"
          >
            <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-500" />
            <span>{step}</span>
          </motion.div>
        ))}
      </div>

      {/* Skeleton card */}
      <div className="mt-10 w-full max-w-2xl space-y-3">
        <div className="skeleton h-32 rounded-2xl" />
        <div className="grid grid-cols-3 gap-3">
          <div className="skeleton h-20 rounded-xl" />
          <div className="skeleton h-20 rounded-xl" />
          <div className="skeleton h-20 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
