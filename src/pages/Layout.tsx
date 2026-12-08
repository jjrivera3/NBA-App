import { Box } from "@chakra-ui/react";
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
      <Box
        as="main"
        maxW="1304px"
        mx="auto"
        px={{ base: 4, md: 8 }}
        pt={{ base: 5, md: 7 }}
        pb={12}
        overflowX="auto"
      >
        <Outlet />
      </Box>
      <Footer />
    </>
  );
};

export default Layout;
