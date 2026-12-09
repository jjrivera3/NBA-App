import * as React from "react";
import { cn } from "@/lib/utils";

/** Loading placeholder in the site's card colors. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="skeleton" className={cn("animate-skeleton rounded-md", className)} {...props} />;
}

export { Skeleton };
