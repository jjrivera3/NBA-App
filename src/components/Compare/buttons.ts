// Button styles the compare pages share (they match the Chakra buttons they replaced).

/** Small rounded button: "Change player", popular matchups, tonight's games. */
export const pillButton =
  "relative inline-flex h-8 min-w-8 items-center justify-center rounded-full border border-line-strong bg-inset px-3 text-[14px] leading-[1.2] font-semibold whitespace-nowrap transition-colors hover:bg-raised-2";

/** "⇄ Swap sides": 32px tall on phones, 40px from md up. */
export const swapButton =
  "relative inline-flex h-8 min-w-8 items-center justify-center rounded-[10px] border border-line-strong bg-card px-3 text-[14px] leading-[1.2] font-semibold whitespace-nowrap text-white transition-colors hover:bg-raised-2 md:h-10 md:min-w-10 md:px-4 md:text-[16px]";

/** A text-only button ("Cancel", "Change"). */
export const linkButton = "relative inline-flex min-w-6 items-center justify-center align-baseline text-[12px] leading-[normal] font-semibold hover:underline";

/** The phone-only switcher between sections. */
export const viewTab = (on: boolean) =>
  `-mb-px border-b-[3px] pb-2.5 text-[15px] ${on ? "border-orange font-semibold text-white" : "border-transparent font-medium text-gray-400"}`;

/** Section titles (Chakra Heading line heights). */
export const cardHeading = "text-[20px] leading-[1.33] font-bold md:leading-[1.2]";
