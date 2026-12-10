import { KeyboardEvent, ReactNode, useRef } from "react";
import { cn } from "@/lib/utils";

interface TabBarProps<T extends string> {
  tabs: readonly T[];
  value: T;
  onChange: (tab: T) => void;
  disabled?: (tab: T) => boolean;
  label: string;
  className?: string;
  /** What a tab shows, when it's more than its name (a count, an icon). */
  renderTab?: (tab: T) => ReactNode;
}

/** Ids that tie each tab to its panel. */
const tabIds = (base: string, tab: string) => {
  const key = `${base}-${tab.replace(/\W+/g, "-")}`;
  return { tab: `${key}-tab`, panel: `${key}-panel` };
};

/**
 * The site's orange-underline tab bar (WAI-ARIA tabs: arrow keys, Home and End
 * move between tabs). Render the panels with <TabPanel>, passing the same `id`.
 */
export function TabBar<T extends string>({ tabs, value, onChange, disabled, label, className, id, renderTab }: TabBarProps<T> & { id: string }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = tabs.filter((t) => !disabled?.(t));
  const onKey = (e: KeyboardEvent) => {
    const i = enabled.indexOf(value);
    const next =
      e.key === "ArrowRight" ? enabled[(i + 1) % enabled.length]
      : e.key === "ArrowLeft" ? enabled[(i - 1 + enabled.length) % enabled.length]
      : e.key === "Home" ? enabled[0]
      : e.key === "End" ? enabled[enabled.length - 1]
      : undefined;
    if (!next) return;
    e.preventDefault();
    onChange(next);
    refs.current[tabs.indexOf(next)]?.focus();
  };

  return (
    <div role="tablist" aria-label={label} onKeyDown={onKey} className={cn("flex overflow-x-auto overflow-y-hidden border-b border-[#2c2d33]", className)}>
      {tabs.map((t, i) => {
        const on = t === value;
        const ids = tabIds(id, t);
        return (
          <button
            key={t}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={ids.tab}
            aria-selected={on}
            aria-controls={ids.panel}
            tabIndex={on ? 0 : -1}
            disabled={disabled?.(t)}
            onClick={() => onChange(t)}
            className={cn(
              "mr-5 flex flex-none items-center justify-center border-b-[3px] pt-2 pb-3 text-[14px] leading-normal whitespace-nowrap transition-colors md:mr-7 md:text-[15px]",
              "outline-none focus-visible:rounded-sm focus-visible:shadow-[inset_0_0_0_2px_var(--color-orange)]",
              "disabled:cursor-not-allowed! disabled:opacity-40",
              on ? "border-orange font-semibold text-white" : "border-transparent font-medium text-gray-300 enabled:hover:text-white",
            )}
          >
            {renderTab ? renderTab(t) : t}
          </button>
        );
      })}
    </div>
  );
}

/** The panel for one tab; render only the selected one. */
export const TabPanel = ({ id, tab, className, children }: { id: string; tab: string; className?: string; children: ReactNode }) => {
  const ids = tabIds(id, tab);
  return (
    <div role="tabpanel" id={ids.panel} aria-labelledby={ids.tab} tabIndex={0} className={cn("outline-none", className)}>
      {children}
    </div>
  );
};
