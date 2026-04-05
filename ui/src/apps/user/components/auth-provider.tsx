import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  GoogleAuthProvider,
  isSignInWithEmailLink,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signInWithPopup,
  signOut as firebaseSignOut,
} from "firebase/auth";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { fetchAuth, postLogin, postLogout } from "@/apps/user/lib/api";
import { auth } from "@/apps/user/lib/firebase";
import type { ApiUser } from "@/apps/user/lib/types";

const STORAGE_KEY = "milotic-signin-email";
const googleProvider = new GoogleAuthProvider();

type AuthProviderState = {
  user: ApiUser | null;
  loading: boolean;
  initializing: boolean;
  pendingSignInLink: boolean;
  loginDialogRequested: boolean;
  sendMagicLink: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  completePendingSignIn: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  requestLoginDialog: () => void;
  clearLoginDialogRequest: () => void;
};

const initialState: AuthProviderState = {
  user: null,
  loading: false,
  initializing: true,
  pendingSignInLink: false,
  loginDialogRequested: false,
  sendMagicLink: async () => {},
  signInWithGoogle: async () => {},
  completePendingSignIn: async () => {},
  signOut: async () => {},
  requestLoginDialog: () => {},
  clearLoginDialogRequest: () => {},
};

const AuthProviderContext = createContext<AuthProviderState>(initialState);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();

  const authQuery = useQuery({
    queryKey: ["auth"],
    queryFn: fetchAuth,
    refetchInterval: 10 * 60 * 1000,
    refetchOnWindowFocus: true,
  });

  const loginMutation = useMutation({
    mutationFn: postLogin,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["auth"] }),
  });

  const logoutMutation = useMutation({
    mutationFn: postLogout,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["auth"] }),
  });

  const [pendingSignInLink, setPendingSignInLink] = useState(false);
  const [loginDialogRequested, setLoginDialogRequested] = useState(false);

  const requestLoginDialog = useCallback(
    () => setLoginDialogRequested(true),
    [],
  );
  const clearLoginDialogRequest = useCallback(
    () => setLoginDialogRequested(false),
    [],
  );

  // Magic link detection on mount
  useEffect(() => {
    if (!isSignInWithEmailLink(auth, window.location.href)) return;

    const email = localStorage.getItem(STORAGE_KEY);
    if (!email) {
      setPendingSignInLink(true);
      return;
    }

    signInWithEmailLink(auth, email, window.location.href)
      .then(async (result) => {
        const idToken = await result.user.getIdToken();
        await loginMutation.mutateAsync(idToken);
        localStorage.removeItem(STORAGE_KEY);
        window.history.replaceState(null, "", window.location.pathname);
      })
      .catch(() => {
        // Sign-in link may be expired or already used
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendMagicLink = async (email: string) => {
    await sendSignInLinkToEmail(auth, email, {
      url: window.location.origin,
      handleCodeInApp: true,
    });
    localStorage.setItem(STORAGE_KEY, email);
  };

  const handleSignInWithGoogle = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    const idToken = await result.user.getIdToken();
    await loginMutation.mutateAsync(idToken);
  };

  const completePendingSignIn = async (email: string) => {
    const result = await signInWithEmailLink(auth, email, window.location.href);
    const idToken = await result.user.getIdToken();
    await loginMutation.mutateAsync(idToken);
    localStorage.removeItem(STORAGE_KEY);
    window.history.replaceState(null, "", window.location.pathname);
    setPendingSignInLink(false);
  };

  const handleSignOut = async () => {
    await logoutMutation.mutateAsync();
    await firebaseSignOut(auth);
  };

  const loading = loginMutation.isPending || logoutMutation.isPending;

  return (
    <AuthProviderContext.Provider
      value={{
        user: authQuery.data?.data ?? null,
        loading,
        initializing: authQuery.isLoading,
        pendingSignInLink,
        loginDialogRequested,
        sendMagicLink,
        signInWithGoogle: handleSignInWithGoogle,
        completePendingSignIn,
        signOut: handleSignOut,
        requestLoginDialog,
        clearLoginDialogRequest,
      }}
    >
      {children}
    </AuthProviderContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthProviderContext);

  if (context === undefined)
    throw new Error("useAuth must be used within an AuthProvider");

  return context;
};
