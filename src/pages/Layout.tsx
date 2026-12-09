import { Outlet, useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import NavBar from "../components/Navbar";

const Layout = () => {
  const navigate = useNavigate();

  const handleTeamSelect = (teamId: string | null, teamAbv: string) => {
    if (teamId !== null) navigate(`/${teamAbv.toLowerCase()}`);
  };

  return (
    <>
      <NavBar onTeamSelect={handleTeamSelect} selectedTeamId={null} />
      <main className="mx-auto max-w-[1304px] overflow-x-clip px-4 pt-5 pb-12 md:px-8 md:pt-7">
        <Outlet />
      </main>
      <Footer />
    </>
  );
};

export default Layout;
