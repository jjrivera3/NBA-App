import { ClerkProvider } from "@clerk/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import "./index.css";
import router from "./routes";
import { authEnabled, CLERK_PUBLISHABLE_KEY, clerkAppearance } from "./auth/clerk";

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
  }
}

// App-wide defaults; hooks that need fresher data (live scores, box scores)
// set their own. Every API request counts against the RapidAPI quota, so
// don't refetch on every tab switch, and retry a failure only once.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Get the root element from the DOM
const container = document.getElementById("root");

if (container) {
  const root = createRoot(container);

  const app = (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
  root.render(
    authEnabled ? (
      <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY} appearance={clerkAppearance}>
        {app}
      </ClerkProvider>
    ) : (
      app
    )
  );
} else {
  console.error("Root element not found");
}
