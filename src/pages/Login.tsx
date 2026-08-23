import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Zap, Brain } from "lucide-react";
import { GithubIcon } from "@/components/GithubIcon";
import { LoginCard } from "@/components/LoginCard";
import { useStore } from "@/store/useStore";
import { getStoredUser } from "@/services/auth";

export default function Login() {
  const navigate = useNavigate();
  const setUser = useStore((s) => s.setUser);
  const user = useStore((s) => s.user);

  useEffect(() => {
    const stored = getStoredUser();
    if (stored) setUser(stored);
  }, [setUser]);

  useEffect(() => {
    if (user) navigate("/");
  }, [user, navigate]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-brand-600 via-brand-500 to-emerald-700 px-4 py-10">
      {/* Decorative background */}
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-1/4 h-96 w-96 rounded-full bg-emerald-300/20 blur-3xl" />

      <div className="relative grid w-full max-w-5xl items-center gap-12 lg:grid-cols-2">
        {/* Left: brand / pitch */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="hidden flex-col lg:flex"
        >
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md ring-1 ring-white/30">
              <Brain className="h-7 w-7 text-white" strokeWidth={2.2} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">RepoMind AI</h1>
              <p className="text-sm text-white/70">Intelligent GitHub Repository Explainer</p>
            </div>
          </div>

          <h2 className="text-4xl font-bold leading-tight tracking-tight text-white">
            Understand any GitHub repo in seconds.
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-white/80">
            Paste a repository URL and RepoMind AI analyzes the structure, detects the tech stack, explains the architecture, and answers your questions — powered by AI.
          </p>

          <div className="mt-8 space-y-3">
            <Feature icon={Zap} title="Instant analysis" desc="Real GitHub data + AI explanation in ~5 seconds." />
            <Feature icon={Shield} title="Secure by design" desc="Google OAuth only. No passwords, no database storage." />
            <Feature icon={GithubIcon} title="Open-source friendly" desc="Works with any public GitHub repository." />
          </div>
        </motion.div>

        {/* Right: login card */}
        <div className="flex justify-center">
          <LoginCard />
        </div>
      </div>

      <div className="absolute bottom-4 left-0 right-0 text-center text-xs text-white/50">
        © {new Date().getFullYear()} RepoMind AI · Built with React, Gemini & GitHub API
      </div>
    </div>
  );
}

function Feature({ icon: Icon, title, desc }: { icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; title: string; desc: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
        <Icon className="h-5 w-5 text-white" strokeWidth={2} />
      </div>
      <div>
        <div className="text-sm font-semibold text-white">{title}</div>
        <div className="text-sm text-white/70">{desc}</div>
      </div>
    </div>
  );
}
