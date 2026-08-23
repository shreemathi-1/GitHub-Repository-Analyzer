import { useEffect } from "react";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, AlertCircle } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { RepoInput } from "@/components/RepoInput";
import { useStore } from "@/store/useStore";

export default function Dashboard() {
  const error = useStore((s) => s.error);
  const status = useStore((s) => s.status);
  const user = useStore((s) => s.user);

  useEffect(() => {
    document.title = "Dashboard · RepoMind AI";
  }, []);

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <div className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
            <Sparkles className="h-3 w-3" />
            {user ? `Welcome back, ${user.displayName.split(" ")[0]}` : "AI Repository Explorer"}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-ink-900 sm:text-4xl">
            Analyze any GitHub repository
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base text-ink-600">
            Paste a repo URL to get an instant AI-generated breakdown of its architecture, tech stack, and file structure.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-10"
        >
          <RepoInput />

          {error && status === "error" && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </motion.div>

        {/* How it works */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-16"
        >
          <h2 className="mb-5 text-center text-xs font-semibold uppercase tracking-wider text-ink-500">
            How it works
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Step
              num="1"
              title="Paste URL"
              desc="Drop in any GitHub repository link. We validate it instantly."
            />
            <Step
              num="2"
              title="AI analyzes"
              desc="We fetch the real tree, README, and config files, then detect the tech stack."
            />
            <Step
              num="3"
              title="Explore & chat"
              desc="Browse the structure, read AI explanations, and ask the AI anything."
            />
          </div>
        </motion.div>

        <div className="mt-12 flex items-center justify-center">
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-600 transition-colors hover:text-brand-600"
          >
            Browse trending repos on GitHub
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </main>
    </div>
  );
}

function Step({ num, title, desc }: { num: string; title: string; desc: string }) {
  return (
    <div className="relative rounded-2xl border border-gray-200 bg-white p-5 shadow-soft">
      <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 text-sm font-bold text-white">
        {num}
      </div>
      <h3 className="text-sm font-semibold text-ink-900">{title}</h3>
      <p className="mt-1 text-sm text-ink-600">{desc}</p>
    </div>
  );
}
