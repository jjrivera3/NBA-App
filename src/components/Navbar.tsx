import React, { useState } from "react";
import { LuChevronDown, LuMenu, LuSearch } from "react-icons/lu";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import logo from "../assets/logo.svg";
import SearchInput from "./SearchInput";
import TeamDirectory from "./TeamDirectory";
import { teamSlugs } from "../utils/teams";
import { authEnabled } from "../auth/clerk";
import AccountButton from "../auth/AccountButton";

interface NavBarProps {
  onTeamSelect: (teamId: string | null, teamAbv: string) => void;
  selectedTeamId: string | null;
}

const NAV_LINKS = [
  { label: "Scores", to: "/scoreboard" },
  { label: "Standings", to: "/standings" },
  { label: "Compare", to: "/compare-players" },
  // Run It (/run-it) isn't listed until it's ready: the link works for testing.
];

const navItem = (active: boolean) =>
  cn(
    "inline-flex items-center rounded-lg px-3.5 py-2 text-[15px] leading-normal transition-colors hover:bg-raised hover:text-white",
    active ? "bg-raised font-semibold text-white" : "font-medium text-gray-300",
  );

const iconButton =
  "grid size-10 place-items-center rounded-md bg-menu text-gray-100 transition-colors hover:bg-raised-2 [&_svg]:size-5";

const Brand = ({ compact }: { compact?: boolean }) => (
  <Link to="/" className="flex flex-none items-center gap-2">
    <img src={logo} alt="" className={cn("w-auto", compact ? "h-6" : "h-[26px]")} />
    <span className={cn("whitespace-nowrap", compact ? "text-[16px]" : "text-[18px]")}>
      <span className="font-bold text-orange">Heat Check</span> <span className="font-medium text-white">Hub</span>
    </span>
  </Link>
);

const NavBar: React.FC<NavBarProps> = ({ onTeamSelect }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [teamsOpen, setTeamsOpen] = useState(false);
  const { pathname } = useLocation();

  const firstSegment = pathname.split("/")[1]?.toLowerCase() ?? "";
  const onTeamPage = teamSlugs.has(firstSegment);
  const isActive = (to: string) =>
    to === "/scoreboard"
      ? pathname.startsWith("/scoreboard") || pathname.startsWith("/boxscore")
      : to === "/compare-players"
        ? pathname.startsWith("/compare-")
        : pathname.startsWith(to);

  return (
    <header className="sticky top-0 z-[1100] border-b border-[#2c2d33] bg-header">
      <div className="mx-auto flex max-w-[1304px] items-center gap-3 px-4 py-3 md:px-8 lg:gap-8">
        <div className="hidden lg:block">
          <Brand />
        </div>
        <div className="flex-1 lg:hidden">
          <Brand compact />
        </div>

        {/* Desktop links */}
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          <Link to="/scoreboard" className={navItem(isActive("/scoreboard"))}>
            Scores
          </Link>
          <Popover open={teamsOpen} onOpenChange={setTeamsOpen}>
            <PopoverTrigger className={cn(navItem(onTeamPage || teamsOpen), "gap-2")}>
              Teams
              <LuChevronDown className={cn("size-5 transition-transform", teamsOpen && "rotate-180")} />
            </PopoverTrigger>
            <PopoverContent
              align="start"
              sideOffset={10}
              collisionPadding={24}
              className="w-[min(1120px,calc(100vw-48px))] rounded-[14px] px-6 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
            >
              <TeamDirectory className="grid-cols-6" onPick={() => setTeamsOpen(false)} />
            </PopoverContent>
          </Popover>
          {NAV_LINKS.slice(1).map((link) => (
            <Link key={link.to} to={link.to} className={navItem(isActive(link.to))}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden flex-[0_1_380px] lg:block">
          <SearchInput onSearchClose={() => setSearchOpen(false)} onTeamSelect={onTeamSelect} />
        </div>
        {authEnabled && <AccountButton className="hidden lg:flex" />}

        {/* Mobile buttons */}
        <div className="flex gap-2 lg:hidden">
          <button type="button" aria-label="Search players" className={iconButton} onClick={() => setSearchOpen(true)}>
            <LuSearch className="size-4!" />
          </button>
          <button type="button" aria-label="Open menu" className={iconButton} onClick={() => setMenuOpen(true)}>
            <LuMenu />
          </button>
          {authEnabled && <AccountButton compact />}
        </div>
      </div>

      {/* Mobile menu: the same links, then every team by division */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="right" aria-describedby={undefined}>
          <SheetHeader className="border-b border-[#2c2d33]">
            <SheetTitle asChild>
              <div>
                <Brand compact />
              </div>
            </SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 py-5">
            <nav aria-label="Main" className="mb-6 flex flex-col gap-1">
              {[{ label: "Home", to: "/" }, ...NAV_LINKS, { label: "About", to: "/about" }].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMenuOpen(false)}
                  className={navItem(link.to === "/" ? pathname === "/" : isActive(link.to))}
                >
                  {link.label}
                </Link>
              ))}
              <a href="mailto:joseph@codewithjoe.io" className={navItem(false)}>
                Contact
              </a>
            </nav>
            <p className="mb-3 text-[16px] font-bold">Teams</p>
            <TeamDirectory className="grid-cols-2" onPick={() => setMenuOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      {/* Mobile search */}
      <Sheet open={searchOpen} onOpenChange={setSearchOpen}>
        <SheetContent side="top" aria-describedby={undefined}>
          <SheetHeader>
            <SheetTitle>Search players</SheetTitle>
          </SheetHeader>
          <div className="px-6 pb-6">
            <SearchInput onSearchClose={() => setSearchOpen(false)} onTeamSelect={onTeamSelect} />
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
};

export default NavBar;
