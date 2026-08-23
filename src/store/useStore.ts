import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AnalysisResult, ChatMessage, RecentAnalysis, User } from "@/types";
import { signOutUser } from "@/services/auth";

interface AppState {
  user: User | null;
  analysis: AnalysisResult | null;
  recent: RecentAnalysis[];
  chat: ChatMessage[];
  status: "idle" | "loading" | "done" | "error";
  error: string | null;

  setUser: (user: User | null) => void;
  logout: () => void;

  setAnalysis: (a: AnalysisResult | null) => void;
  setStatus: (s: AppState["status"]) => void;
  setError: (e: string | null) => void;
  addRecent: (r: RecentAnalysis) => void;
  clearRecent: () => void;

  setChat: (m: ChatMessage[]) => void;
  addMessage: (m: ChatMessage) => void;
  clearChat: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      analysis: null,
      recent: [],
      chat: [],
      status: "idle",
      error: null,

      setUser: (user) => set({ user }),
      logout: () => {
        signOutUser();
        set({ user: null, analysis: null, chat: [], status: "idle", error: null });
      },

      setAnalysis: (a) => set({ analysis: a }),
      setStatus: (s) => set({ status: s }),
      setError: (e) => set({ error: e }),
      addRecent: (r) =>
        set((state) => {
          const filtered = state.recent.filter((x) => x.fullName !== r.fullName);
          return { recent: [r, ...filtered].slice(0, 8) };
        }),
      clearRecent: () => set({ recent: [] }),

      setChat: (m) => set({ chat: m }),
      addMessage: (m) => set((state) => ({ chat: [...state.chat, m] })),
      clearChat: () => set({ chat: [] }),
    }),
    {
      name: "repomind-store",
      partialize: (s) => ({
        user: s.user,
        recent: s.recent,
        chat: s.chat,
        analysis: s.analysis,
      }),
    }
  )
);
