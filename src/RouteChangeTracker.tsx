import { useEffect } from "react";
import { useLocation, Outlet, ScrollRestoration } from "react-router-dom";

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
  }
}

// Function to send a page view event to Google Analytics
const logPageView = (pathname: string) => {
  if (window.gtag) {
    window.gtag("config", "G-WTH0L8KBFD", { page_path: pathname });
  }
};

// Component to track route changes and render child routes
const RouteChangeTracker = () => {
  const location = useLocation();

  useEffect(() => {
    logPageView(location.pathname);
  }, [location.pathname]);

  return (
    <>
      <Outlet />
      {/* New pages open at the top; Back and Forward return to where you were. Changing
          the scoreboard's date keeps your place, since it's the same page. */}
      <ScrollRestoration getKey={(loc) => (loc.pathname.startsWith("/scoreboard") ? "/scoreboard" : loc.key)} />
    </>
  );
};

export default RouteChangeTracker;
