import { cn } from "@/lib/utils";

/** Chakra's search icon (from @chakra-ui/icons), so search fields look as they did. */
function SearchIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("inline-block size-4 shrink-0 align-middle leading-none text-gray-500", className)} aria-hidden>
      <path
        fill="currentColor"
        d="M23.384,21.619,16.855,15.09a9.284,9.284,0,1,0-1.768,1.768l6.529,6.529a1.266,1.266,0,0,0,1.768,0A1.251,1.251,0,0,0,23.384,21.619ZM2.75,9.5a6.75,6.75,0,1,1,6.75,6.75A6.758,6.758,0,0,1,2.75,9.5Z"
      />
    </svg>
  );
}

export { SearchIcon };
