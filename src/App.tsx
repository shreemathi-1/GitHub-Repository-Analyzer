import { useEffect, type ReactNode } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { useStore } from "@/store/useStore";
import { getStoredUser } from "@/services/auth";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Analysis from "@/pages/Analysis";
import Chat from "@/pages/Chat";

function ProtectedRoute({ children }: { children: ReactNode }) {
  const user = useStore((s) => s.user);
  const setUser = useStore((s) => s.setUser);
  const location = useLocation();

  useEffect(() => {
    if (!user) {
      const stored = getStoredUser();
      if (stored) setUser(stored);
    }
  }, [user, setUser]);

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/analysis"
          element={
            <ProtectedRoute>
              <Analysis />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <Chat />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: "12px",
            border: "1px solid #e5e7eb",
            fontSize: "14px",
          },
        }}
      />
    </BrowserRouter>
  );
}
