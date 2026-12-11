import { useEffect, useState } from "react";
import { useAuth, useClerk } from "@clerk/react";
import { authEnabled } from "./clerk";

interface ServerAuth {
  /** Clerk has loaded and knows whether someone is signed in. */
  isLoaded: boolean;
  isSignedIn: boolean;
  userId: string | null;
  getToken: () => Promise<string | null>;
  /** Clerk's sign-in modal; after signing in (Google included) it comes back to `returnTo`. */
  openSignIn: (returnTo?: string) => void;
  /** Clerk's sign-up modal (it links to sign-in for anyone with an account), coming back to `returnTo`. */
  openSignUp: (returnTo?: string) => void;
}

const SIGNED_OUT: ServerAuth = { isLoaded: true, isSignedIn: false, userId: null, getToken: async () => null, openSignIn: () => {}, openSignUp: () => {} };

/** If Clerk hasn't loaded by now (blocked by an extension, a network problem), carry on signed out. */
const GIVE_UP_MS = 5000;

/** Clerk's session for calls to our server, or "signed out" when Clerk isn't configured. */
function useClerkAuth(): ServerAuth {
  const { isLoaded, isSignedIn, userId, getToken } = useAuth();
  const clerk = useClerk();
  const [gaveUp, setGaveUp] = useState(false);
  useEffect(() => {
    if (isLoaded) return;
    const t = setTimeout(() => setGaveUp(true), GIVE_UP_MS);
    return () => clearTimeout(t);
  }, [isLoaded]);
  return {
    isLoaded: isLoaded || gaveUp,
    isSignedIn: Boolean(isSignedIn),
    userId: userId ?? null,
    // Signed out (or Clerk never loaded, where getToken would wait forever): no token.
    getToken: async () => (isLoaded && isSignedIn ? getToken() : null),
    openSignIn: (returnTo = window.location.href) => clerk.openSignIn({ forceRedirectUrl: returnTo, signUpForceRedirectUrl: returnTo }),
    openSignUp: (returnTo = window.location.href) => clerk.openSignUp({ forceRedirectUrl: returnTo, signInForceRedirectUrl: returnTo }),
  };
}

// authEnabled never changes while the page runs, so this picks one hook for good.
export const useServerAuth: () => ServerAuth = authEnabled ? useClerkAuth : () => SIGNED_OUT;
