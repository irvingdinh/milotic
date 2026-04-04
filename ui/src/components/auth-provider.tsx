import {
  GoogleAuthProvider,
  isSignInWithEmailLink,
  onAuthStateChanged,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { auth, db } from "@/lib/firebase";
import type { UserProfile } from "@/lib/types";

const STORAGE_KEY = "milotic-signin-email";
const googleProvider = new GoogleAuthProvider();

type AuthProviderState = {
  user: User | null;
  userProfile: UserProfile | null;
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
  userProfile: null,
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
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [pendingSignInLink, setPendingSignInLink] = useState(false);
  const [loginDialogRequested, setLoginDialogRequested] = useState(false);
  const didInitialize = useRef(false);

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

    setLoading(true);
    signInWithEmailLink(auth, email, window.location.href)
      .then(() => {
        localStorage.removeItem(STORAGE_KEY);
        window.history.replaceState(null, "", window.location.pathname);
      })
      .catch(() => {
        // Sign-in link may be expired or already used; user stays unauthenticated
      })
      .finally(() => setLoading(false));
  }, []);

  // Auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        try {
          const userRef = doc(db, "users", firebaseUser.uid);
          const snapshot = await getDoc(userRef);

          if (!snapshot.exists()) {
            await setDoc(userRef, {
              email: firebaseUser.email,
              displayName: firebaseUser.email?.split("@")[0] ?? "User",
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            const created = await getDoc(userRef);
            setUserProfile(created.data() as UserProfile);
          } else {
            setUserProfile(snapshot.data() as UserProfile);
            updateDoc(userRef, { updatedAt: serverTimestamp() });
          }
        } catch (e) {
          console.error("Failed to sync user profile:", e);
        }
      } else {
        setUserProfile(null);
      }

      if (!didInitialize.current) {
        didInitialize.current = true;
        setInitializing(false);
      }
    });

    return unsubscribe;
  }, []);

  const sendMagicLink = async (email: string) => {
    setLoading(true);
    try {
      await sendSignInLinkToEmail(auth, email, {
        url: window.location.origin,
        handleCodeInApp: true,
      });
      localStorage.setItem(STORAGE_KEY, email);
    } finally {
      setLoading(false);
    }
  };

  const handleSignInWithGoogle = async () => {
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } finally {
      setLoading(false);
    }
  };

  const completePendingSignIn = async (email: string) => {
    setLoading(true);
    try {
      await signInWithEmailLink(auth, email, window.location.href);
      localStorage.removeItem(STORAGE_KEY);
      window.history.replaceState(null, "", window.location.pathname);
      setPendingSignInLink(false);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await firebaseSignOut(auth);
  };

  return (
    <AuthProviderContext.Provider
      value={{
        user,
        userProfile,
        loading,
        initializing,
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
