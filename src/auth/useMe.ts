import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { serverApiBase, serverFetch, type Me } from "../services/server-api";
import { useServerAuth } from "./useServerAuth";

/**
 * The signed-in user's account on our server (GET /api/me), which creates it
 * on first sign-in. Disabled when signed out.
 */
export function useMe() {
  const { isSignedIn, userId, getToken } = useServerAuth();
  return useQuery({
    queryKey: ["me", userId],
    queryFn: async () => serverFetch<Me>("/me", await getToken()),
    enabled: Boolean(isSignedIn && serverApiBase),
    staleTime: Infinity,
    retry: false,
  });
}

export interface ProfileChange {
  username?: string;
  /** "" clears it. */
  nickname?: string;
  favoriteTeam?: string | null;
  ageConfirmed?: boolean;
}

/** PATCH /api/me: the welcome screen and profile settings. */
export function useUpdateProfile() {
  const { userId, getToken } = useServerAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (change: ProfileChange) =>
      serverFetch<Me>("/me", await getToken(), { method: "PATCH", body: JSON.stringify(change) }),
    onSuccess: (me) => queryClient.setQueryData(["me", userId], me),
  });
}
