import { useStore } from "@/store/useStore";
import { LogOut, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/utils/cn";
import { GithubIcon } from "./GithubIcon";

export function Navbar() {
  const user = useStore((s) => s.user);
  const logout = useStore((s) => s.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate("/")}
          className="group flex items-center gap-2.5 transition-opacity hover:opacity-80"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 shadow-glow">
            <Sparkles className="h-5 w-5 text-white" strokeWidth={2.4} />
          </div>
          <div className="flex flex-col items-start leading-none">
            <span className="text-[15px] font-bold tracking-tight text-ink-900">RepoMind</span>
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-brand-600">AI</span>
          </div>
        </button>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-1.5 sm:flex">
                <img
                  src={user.photoURL}
                  alt={user.displayName}
                  className="h-6 w-6 rounded-full bg-gray-100"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                  }}
                />
                <span className="text-sm font-medium text-ink-700">{user.displayName}</span>
              </div>
              <button
                onClick={handleLogout}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 py-2",
                  "text-sm font-medium text-ink-700 transition-all hover:border-gray-300 hover:bg-gray-50"
                )}
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 py-2 text-sm font-medium text-ink-700 transition-all hover:bg-gray-50"
            >
              <GithubIcon className="h-4 w-4" />
              <span className="hidden sm:inline">GitHub</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
