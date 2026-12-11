import { ClerkLoading, Show, SignInButton, UserButton } from "@clerk/react";
import { MdPersonOutline } from "react-icons/md";
import { cn } from "@/lib/utils";
import { openProfile } from "./profileStore";
import { useMe } from "./useMe";

/**
 * Navbar sign-in: a "Sign in" button that opens Clerk's sign-in/sign-up
 * modal, or the user's avatar with the account menu once signed in.
 * Rendered only when Clerk is configured (authEnabled).
 */
export default function AccountButton({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn("flex h-10 flex-none items-center", className)}>
      <ClerkLoading>
        <div className="size-8 rounded-full bg-menu" />
      </ClerkLoading>
      <Show when="signed-out">
        <SignInButton mode="modal">
          {compact ? (
            // Phones: a round icon the size of the avatar it becomes, so the bar stays uncluttered.
            <button
              type="button"
              aria-label="Sign in"
              className="grid size-10 place-items-center rounded-full border border-orange/60 text-orange transition-colors hover:bg-orange/10"
            >
              <MdPersonOutline className="size-[22px]" />
            </button>
          ) : (
            <button
              type="button"
              className="h-10 rounded-md bg-orange px-4 text-[14px] font-semibold whitespace-nowrap text-header transition-colors hover:bg-orange-light"
            >
              Sign in
            </button>
          )}
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <SignedInAccount />
      </Show>
    </div>
  );
}

function SignedInAccount() {
  useMe(); // creates the user's row on our server the first time they sign in
  return (
    <UserButton appearance={{ elements: { avatarBox: "size-8" } }}>
      <UserButton.MenuItems>
        <UserButton.Action label="Username & team" labelIcon={<MdPersonOutline className="size-4" />} onClick={openProfile} />
      </UserButton.MenuItems>
    </UserButton>
  );
}
