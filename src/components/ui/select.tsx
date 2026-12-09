import * as React from "react";
import { MdExpandMore } from "react-icons/md";
import { cn } from "@/lib/utils";

/**
 * A native <select> in the site's style (32px tall, chevron on the right).
 * `className` sizes the wrapper; `selectClassName` styles the field itself.
 */
function Select({ className, selectClassName, children, ...props }: React.ComponentProps<"select"> & { selectClassName?: string }) {
  return (
    <div className={cn("relative h-8", className)}>
      <select
        className={cn(
          "size-full appearance-none rounded-xs border border-white/16 bg-[#1f1f1f] ps-3 pe-8 pb-px text-[14px] leading-[normal] transition-colors outline-none",
          "hover:border-white/24 focus-visible:border-[#63b3ed] focus-visible:shadow-[0_0_0_1px_#63b3ed]",
          selectClassName,
        )}
        {...props}
      >
        {children}
      </select>
      <MdExpandMore aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 size-5 -translate-y-1/2" />
    </div>
  );
}

export { Select };
