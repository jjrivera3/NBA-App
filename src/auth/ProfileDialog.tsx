import { useEffect, useState } from "react";
import { Dialog } from "radix-ui";
import { useUser } from "@clerk/react";
import { IoClose } from "react-icons/io5";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import nbaTeams from "../data/nbateams";
import { errorText } from "../services/server-api";
import { profileDismissed, setProfileOpen as setOpen, useProfileOpen } from "./profileStore";
import { useMe, useUpdateProfile } from "./useMe";

const TEAMS = [...nbaTeams].sort((a, b) => a.name.localeCompare(b.name));
const USERNAME = /^[A-Za-z0-9_]{3,20}$/;
/** Same rule as the server (users.service.ts). */
const NICKNAME = /^[\p{L}\p{N}][\p{L}\p{N} .'’-]{0,19}$/u;

/** "Joseph Rivera" -> "Joseph"; letters and digits only, padded to 3. */
const suggest = (first?: string | null) => {
  const s = (first ?? "").normalize("NFD").replace(/[^A-Za-z0-9_]/g, "").slice(0, 20);
  return s.length >= 3 ? s : "";
};

const field = "h-10 w-full rounded-lg border border-line-strong bg-page px-3 text-[15px] text-white outline-none focus:border-[#63b3ed]";

/**
 * The welcome screen after a first sign-in (username, favorite team, 13 or
 * older), and later the profile settings. Rendered once, in the layout; opened
 * with openProfile() (profileStore.ts).
 */
export default function ProfileDialog() {
  const isOpen = useProfileOpen();
  const me = useMe();
  const { user } = useUser();
  const save = useUpdateProfile();
  const welcome = me.data ? !me.data.onboarded : false;

  const [username, setUsername] = useState("");
  const [nickname, setNickname] = useState("");
  const [team, setTeam] = useState("");
  const [age, setAge] = useState(false);
  const [touched, setTouched] = useState(false);

  // First visit after signing up: open the welcome screen by itself.
  useEffect(() => {
    if (me.data && !me.data.onboarded && !profileDismissed()) setOpen(true);
  }, [me.data]);

  // Fill the form each time it opens.
  useEffect(() => {
    if (!isOpen || !me.data) return;
    setUsername(me.data.username ?? suggest(user?.firstName));
    setNickname(me.data.nickname ?? "");
    setTeam(me.data.favoriteTeam ?? "");
    setAge(false);
    setTouched(false);
    save.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, me.data?.id]);

  const nameOk = USERNAME.test(username.trim());
  const nick = nickname.trim().replace(/\s+/g, " ");
  const nickOk = !nick || NICKNAME.test(nick);
  const canSave = nameOk && nickOk && (!welcome || age) && !save.isPending;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!canSave) return;
    const change = { username: username.trim(), nickname: nick, favoriteTeam: team || null, ...(welcome ? { ageConfirmed: true } : {}) };
    save.mutate(change, { onSuccess: () => setOpen(false) });
  };

  return (
    <Dialog.Root open={isOpen && !!me.data} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[1400] bg-black/60 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          className={cn(
            "fixed top-1/2 left-1/2 z-[1400] max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] max-w-[440px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto",
            "rounded-xl border border-line-strong bg-card p-5 text-white shadow-2xl md:p-6",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
          )}
        >
          <Dialog.Close aria-label="Close" className="absolute top-3 right-3 grid size-8 place-items-center rounded-md text-gray-300 hover:bg-raised hover:text-white">
            <IoClose className="size-5" />
          </Dialog.Close>
          <Dialog.Title className="pr-8 text-[22px] font-semibold">{welcome ? "Welcome to Heat Check Hub" : "Your profile"}</Dialog.Title>
          <Dialog.Description className="mt-1 text-[14px] text-gray-300">
            {welcome ? "Two quick things and you're in." : "Change your username, nickname or team any time."}
          </Dialog.Description>

          <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="profile-username" className="text-[13px] font-semibold text-gray-100">Username</label>
              <input
                id="profile-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                maxLength={20}
                aria-invalid={touched && !nameOk}
                aria-describedby="profile-username-help"
                className={cn(field, "mt-1.5", touched && !nameOk && "border-red-400")}
              />
              <p id="profile-username-help" className={cn("mt-1 text-[12px]", touched && !nameOk ? "text-red-300" : "text-gray-400")}>
                What friends see when you play Run It. 3 to 20 letters, numbers or underscores.
              </p>
            </div>

            <div>
              <label htmlFor="profile-nickname" className="text-[13px] font-semibold text-gray-100">
                Nickname <span className="font-normal text-gray-400">(optional)</span>
              </label>
              <input
                id="profile-nickname"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                autoComplete="off"
                maxLength={20}
                placeholder="What they call you at the run"
                aria-invalid={touched && !nickOk}
                aria-describedby="profile-nickname-help"
                className={cn(field, "mt-1.5 placeholder:text-gray-500", touched && !nickOk && "border-red-400")}
              />
              <p id="profile-nickname-help" className={cn("mt-1 text-[12px]", touched && !nickOk ? "text-red-300" : "text-gray-400")}>
                Shown in Run It instead of your username, with @{username.trim() || "username"} under it. Up to 20 characters.
              </p>
            </div>

            <div>
              <label htmlFor="profile-team" className="text-[13px] font-semibold text-gray-100">
                Favorite team <span className="font-normal text-gray-400">(optional)</span>
              </label>
              <Select id="profile-team" value={team} onChange={(e) => setTeam(e.target.value)} className="mt-1.5 h-10" selectClassName="rounded-lg border-line-strong bg-page text-[15px]">
                <option value="">No favorite</option>
                {TEAMS.map((t) => <option key={t.info.abbrev} value={t.info.abbrev}>{t.name}</option>)}
              </Select>
            </div>

            {welcome && (
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-line-strong bg-raised px-3 py-2.5">
                <input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} className="mt-0.5 size-4 accent-orange" />
                <span className="text-[14px] text-gray-100">I'm 13 or older</span>
              </label>
            )}

            {save.error && <p role="alert" className="rounded-lg bg-[rgba(229,62,62,0.12)] px-3 py-2 text-[13px] text-[#feb2b2]">{errorText(save.error)}</p>}

            <button
              type="submit"
              disabled={!canSave}
              className="h-11 w-full rounded-lg bg-orange text-[15px] font-semibold text-header transition-colors hover:bg-orange-light disabled:cursor-not-allowed disabled:opacity-50"
            >
              {save.isPending ? "Saving…" : welcome ? "Let's go" : "Save"}
            </button>
            {welcome && <p className="text-center text-[12px] text-gray-400">Your full name stays private. Only your username and nickname are shown.</p>}
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
