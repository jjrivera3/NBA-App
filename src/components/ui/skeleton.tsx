import * as React from "react";
import { cn } from "@/lib/utils";

/** Loading placeholder in the site's card colors; `light` for one on a card. */
function Skeleton({ className, light, ...props }: React.ComponentProps<"div"> & { light?: boolean }) {
  return (
    <div
      data-slot="skeleton"
      className={cn(light ? "animate-skeleton-light" : "animate-skeleton", "rounded-md", className)}
      {...props}
    />
  );
}

export { Skeleton };
