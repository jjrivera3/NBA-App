import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Loading placeholder in the site's card colors; `light` for one on a card, or
 * `colors` (from, to) for any other background.
 */
function Skeleton({
  className,
  light,
  colors,
  style,
  ...props
}: React.ComponentProps<"div"> & { light?: boolean; colors?: [string, string] }) {
  return (
    <div
      data-slot="skeleton"
      className={cn(colors ? "animate-skeleton-custom" : light ? "animate-skeleton-light" : "animate-skeleton", "rounded-md", className)}
      style={colors ? ({ "--skeleton-from": colors[0], "--skeleton-to": colors[1], ...style } as React.CSSProperties) : style}
      {...props}
    />
  );
}

export { Skeleton };
