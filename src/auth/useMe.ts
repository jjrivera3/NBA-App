import { useAuth } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { serverApiBase, serverFetch, type Me } from "../services/server-api";

/**
 * The signed-in user's account on our server (GET /api/me), which creates it
 * on first sign-in. Only call inside ClerkProvider (i.e. when authEnabled).
 */
export function useMe() {
  const { isSignedIn, userId, getToken } = useAuth();
  return useQuery({
    queryKey: ["me", userId],
    queryFn: async () => serverFetch<Me>("/me", await getToken()),
    enabled: Boolean(isSignedIn && serverApiBase),
    staleTime: Infinity,
    retry: false,
  });
}
