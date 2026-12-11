import { useState, type FormEvent } from "react";
import { MdClose } from "react-icons/md";
import { panel } from "@/components/ui/panel";
import { cn } from "@/lib/utils";
import { NICKNAME, cleanNickname } from "../../auth/nickname";
import { useMe, useUpdateProfile } from "../../auth/useMe";
import { primaryBtn } from "../../runit/style";
import { errorText } from "../../services/server-api";

const DISMISSED = "runit-nickname-dismissed";
const wasDismissed = () => {
  try {
    return localStorage.getItem(DISMISSED) === "1";
  } catch {
    return false;
  }
};

/**
 * Asks once, in a run, what your friends call you: the nickname your opponents
 * see on the scoreboard instead of your username. "Not now" hides it for good;
 * it can still be set in the profile.
 */
export default function NicknamePrompt() {
  const me = useMe();
  const save = useUpdateProfile();
  const [value, setValue] = useState("");
  const [touched, setTouched] = useState(false);
  const [hidden, setHidden] = useState(wasDismissed);
  if (hidden || !me.data?.username || me.data.nickname) return null;

  const nick = cleanNickname(value);
  const ok = NICKNAME.test(nick);
  const dismiss = () => {
    try {
      localStorage.setItem(DISMISSED, "1");
    } catch {
      /* private mode: hidden for this visit only */
    }
    setHidden(true);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (ok && !save.isPending) save.mutate({ nickname: nick });
  };
  const problem = save.isError ? errorText(save.error) : touched && nick && !ok ? "Letters, numbers, spaces and . ' - only, up to 20." : "";

  return (
    <section className={cn(panel, "relative mb-5 px-4 py-4 md:px-5")} aria-labelledby="nickname-ask">
      <button type="button" onClick={dismiss} aria-label="Not now" className="absolute top-2.5 right-2.5 grid size-8 place-items-center rounded-md text-gray-400 hover:bg-raised hover:text-white">
        <MdClose className="size-[18px]" />
      </button>
      <form onSubmit={submit} className="flex flex-col gap-3 md:flex-row md:items-center md:gap-6">
        <div className="min-w-0 pr-8 md:flex-1 md:pr-0">
          <h2 id="nickname-ask" className="text-[15px] font-semibold text-white">What do your friends call you?</h2>
          <p className="mt-0.5 text-[13px] text-gray-400">Your opponents see it on the scoreboard instead of @{me.data.username}.</p>
        </div>
        <div className="flex gap-2 md:mr-10">
          <input
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              save.reset();
            }}
            aria-label="Nickname"
            aria-invalid={!!problem}
            autoComplete="off"
            maxLength={20}
            placeholder="Nickname"
            className={cn(
              "h-10 min-w-0 flex-1 rounded-lg border border-line-strong bg-page px-3 text-[15px] text-white outline-none placeholder:text-gray-500 focus:border-[#63b3ed] md:w-[200px] md:flex-none",
              problem && "border-red-400",
            )}
          />
          <button type="submit" disabled={!nick || save.isPending} className={cn(primaryBtn, "h-10 px-4 text-[14px] disabled:opacity-50")}>
            {save.isPending ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
      {problem && <p className="mt-2 text-[12px] text-red-300">{problem}</p>}
    </section>
  );
}
