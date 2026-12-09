import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import NavBar from "../components/Navbar";
import usePageMeta from "../hooks/usePageMeta";

const ErrorPage = () => {
  const error = useRouteError();
  usePageMeta(isRouteErrorResponse(error) ? "Page not found" : "Something went wrong");

  return (
    <>
      <NavBar onTeamSelect={() => {}} selectedTeamId={null} />
      <div className="p-5">
        <h2 className="text-[30px] leading-[1.33] font-bold md:text-[36px] md:leading-[1.2]">Oops</h2>
        <p>{isRouteErrorResponse(error) ? "This page does not exist." : "An unexpected error occurred."}</p>
      </div>
    </>
  );
};

export default ErrorPage;
