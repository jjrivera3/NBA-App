import { useSyncExternalStore } from "react";

// Whether the profile dialog (ProfileDialog.tsx) is open. Kept apart from the
// dialog so the navbar and Run It can open it without loading it up front.
let open = false;
let dismissed = false;
const listeners = new Set<() => void>();

export const setProfileOpen = (next: boolean) => {
  open = next;
  if (!next) dismissed = true; // closed once: don't pop the welcome screen again this visit
  listeners.forEach((l) => l());
};

/** "Username & team" in the account menu, and Run It's lock-in before a username exists. */
export const openProfile = () => setProfileOpen(true);

export const profileDismissed = () => dismissed;

export const useProfileOpen = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => open,
  );
