import type { User } from "@/types";

const STORAGE_KEY = "repomind_user";
const GOOGLE_SCRIPT_ID = "google-oauth-script";
const GOOGLE_SCRIPT_URL = "https://accounts.google.com/gsi/client";
const GOOGLE_CLIENT_ID_FALLBACK = "990645627491-n87752l7ml3bhulvtiqtg4jn8dgir5m7.apps.googleusercontent.com";

interface GoogleUserInfo {
  sub: string;
  name?: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  email?: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: string; error_description?: string }) => void;
          }) => {
            requestAccessToken: () => void;
          };
        };
      };
    };
  }
}

let googleScriptPromise: Promise<void> | null = null;

function loadGoogleScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Google OAuth is only available in the browser."));
  }

  if (window.google?.accounts?.oauth2) {
    return Promise.resolve();
  }

  if (googleScriptPromise) {
    return googleScriptPromise;
  }

  googleScriptPromise = new Promise<void>((resolve, reject) => {
    const existingScript = document.getElementById(GOOGLE_SCRIPT_ID) as HTMLScriptElement | null;
    if (existingScript) {
      existingScript.addEventListener("load", () => resolve(), { once: true });
      existingScript.addEventListener("error", () => reject(new Error("Failed to load Google OAuth script.")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.id = GOOGLE_SCRIPT_ID;
    script.src = GOOGLE_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Google OAuth script."));
    document.head.appendChild(script);
  });

  return googleScriptPromise;
}

export async function signInWithGoogle(): Promise<User> {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID_FALLBACK;

  if (!clientId) {
    throw new Error("Google OAuth client ID is not configured. Set VITE_GOOGLE_CLIENT_ID in your environment.");
  }

  await loadGoogleScript();

  return new Promise<User>((resolve, reject) => {
    try {
      const tokenClient = window.google!.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: "openid profile email",
        callback: async (response) => {
          if (response.error) {
            reject(new Error(response.error_description ?? response.error));
            return;
          }

          const accessToken = response.access_token;
          if (!accessToken) {
            reject(new Error("Google sign-in did not return an access token."));
            return;
          }

          try {
            const profileResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
              headers: { Authorization: `Bearer ${accessToken}` },
            });

            if (!profileResponse.ok) {
              reject(new Error("Failed to fetch your Google profile."));
              return;
            }

            const profile = (await profileResponse.json()) as GoogleUserInfo;
            const displayName =
  profile.name ??
  (
    [profile.given_name, profile.family_name]
      .filter(Boolean)
      .join(" ") || "Google User"
  );
            const user: User = {
              uid: profile.sub,
              displayName,
              email: profile.email ?? `${profile.sub}@gmail.com`,
              photoURL: profile.picture ?? "",
            };

            localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
            resolve(user);
          } catch (error) {
            reject(error instanceof Error ? error : new Error("Unexpected Google sign-in error."));
          }
        },
      });

      tokenClient.requestAccessToken();
    } catch (error) {
      reject(error instanceof Error ? error : new Error("Unexpected Google sign-in error."));
    }
  });
}

export function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function signOutUser(): void {
  localStorage.removeItem(STORAGE_KEY);
}
