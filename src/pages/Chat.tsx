import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles, ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { ChatBox } from "@/components/ChatBox";
import { useStore } from "@/store/useStore";

export default function Chat() {
  const navigate = useNavigate();
  const analysis = useStore((s) => s.analysis);

  useEffect(() => {
    document.title = analysis
      ? `Chat · ${analysis.repo.fullName} · RepoMind AI`
      : "Chat · RepoMind AI";
  }, [analysis]);

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
        <div className="mb-4 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-600 transition-colors hover:text-brand-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
          {analysis && (
            <div className="flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
              <Sparkles className="h-3 w-3" />
              {analysis.repo.fullName}
            </div>
          )}
        </div>

        <ChatBox />

        <p className="mt-4 text-center text-xs text-ink-500">
          Responses are generated from the analyzed repository context. Ask about tech stack, architecture, folders, database, API design, testing, or deployment.
        </p>
      </main>
    </div>
  );
}
