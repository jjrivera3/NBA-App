import { lazy, Suspense } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { authEnabled } from "../auth/clerk";
import Footer from "../components/Footer";
import NavBar from "../components/Navbar";

// The welcome screen / profile settings, loaded only with accounts on.
const ProfileDialog = lazy(() => import("../auth/ProfileDialog"));

const Layout = () => {
  const navigate = useNavigate();

  const handleTeamSelect = (teamId: string | null, teamAbv: string) => {
    if (teamId !== null) navigate(`/${teamAbv.toLowerCase()}`);
  };

  return (
    // At least a window tall, with the main area stretching, so the footer sits at the
    // bottom of short pages instead of halfway up the screen. The main area alone is a
    // window tall too, so the footer starts below the fold and doesn't jump down
    // (a layout shift) when a page's content loads in.
    <div className="flex min-h-dvh flex-col">
      <NavBar onTeamSelect={handleTeamSelect} selectedTeamId={null} />
      <main className="mx-auto min-h-dvh w-full max-w-[1304px] flex-1 overflow-x-clip px-4 pt-5 pb-12 md:px-8 md:pt-7">
        <Outlet />
      </main>
      <Footer />
      {authEnabled && (
        <Suspense fallback={null}>
          <ProfileDialog />
        </Suspense>
      )}
    </div>
  );
};

export default Layout;
