import {
  Box,
  Button,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  Flex,
  HStack,
  IconButton,
  Image,
  Popover,
  PopoverBody,
  PopoverContent,
  PopoverTrigger,
  Portal,
  Text,
  VStack,
  useDisclosure,
} from "@chakra-ui/react";
import { ChevronDownIcon, HamburgerIcon, SearchIcon } from "@chakra-ui/icons";
import React from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../assets/logo.svg";
import SearchInput from "./SearchInput";
import TeamDirectory from "./TeamDirectory";
import { teamSlugs } from "../utils/teams";

interface NavBarProps {
  onTeamSelect: (teamId: string | null, teamAbv: string) => void;
  selectedTeamId: string | null;
}

const NAV_LINKS = [
  { label: "Scores", to: "/scoreboard" },
  { label: "Standings", to: "/standings" },
  { label: "Compare", to: "/compare-players" },
];

const navItemProps = (active: boolean) => ({
  px: 3.5,
  py: 2,
  borderRadius: "lg",
  fontSize: "15px",
  fontWeight: active ? 600 : 500,
  color: active ? "white" : "gray.300",
  bg: active ? "#2a2b31" : "transparent",
  _hover: { color: "white", bg: "#2a2b31" },
});

const Brand = ({ compact }: { compact?: boolean }) => (
  <Flex as={Link} to="/" align="center" gap={2} flex="none">
    <Image src={logo} alt="" height={compact ? "24px" : "26px"} width="auto" />
    <Text fontSize={compact ? "16px" : "18px"} fontFamily="'Poppins', sans-serif" whiteSpace="nowrap">
      <Text as="span" fontWeight={700} color="#f8991d">
        Heat Check
      </Text>{" "}
      <Text as="span" fontWeight={500} color="white">
        Hub
      </Text>
    </Text>
  </Flex>
);

const NavBar: React.FC<NavBarProps> = ({ onTeamSelect }) => {
  const menu = useDisclosure();
  const search = useDisclosure();
  const teams = useDisclosure();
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
    <Box
      as="header"
      bg="#111214"
      borderBottom="1px solid #2c2d33"
      position="sticky"
      top={0}
      zIndex="sticky"
    >
      <Flex
        maxW="1304px"
        mx="auto"
        px={{ base: 4, md: 8 }}
        py={3}
        align="center"
        gap={{ base: 3, lg: 8 }}
      >
        <Box display={{ base: "none", lg: "block" }}>
          <Brand />
        </Box>
        <Box display={{ base: "block", lg: "none" }} flex="1">
          <Brand compact />
        </Box>

        {/* Desktop links */}
        <HStack as="nav" aria-label="Main" spacing={1} display={{ base: "none", lg: "flex" }}>
          <Button as={Link} to="/scoreboard" variant="unstyled" height="auto" {...navItemProps(isActive("/scoreboard"))}>
            Scores
          </Button>
          <Popover
            isOpen={teams.isOpen}
            onOpen={teams.onOpen}
            onClose={teams.onClose}
            placement="bottom-start"
            gutter={10}
            // Keep the wide menu on screen instead of running off the right edge.
            modifiers={[{ name: "preventOverflow", options: { padding: 24, altAxis: true, tether: false } }]}
            isLazy
          >
            <PopoverTrigger>
              <Button
                variant="unstyled"
                height="auto"
                display="flex"
                rightIcon={<ChevronDownIcon boxSize={5} transform={teams.isOpen ? "rotate(180deg)" : undefined} />}
                {...navItemProps(onTeamPage || teams.isOpen)}
              >
                Teams
              </Button>
            </PopoverTrigger>
            <Portal>
              <PopoverContent
                width="min(1120px, calc(100vw - 48px))"
                bg="#232429"
                borderColor="#3a3b42"
                borderRadius="14px"
                boxShadow="0 24px 60px rgba(0,0,0,0.55)"
                color="white"
                _focus={{ boxShadow: "0 24px 60px rgba(0,0,0,0.55)" }}
              >
                <PopoverBody px={6} py={5}>
                  <TeamDirectory columns={6} onPick={teams.onClose} />
                </PopoverBody>
              </PopoverContent>
            </Portal>
          </Popover>
          {NAV_LINKS.slice(1).map((link) => (
            <Button
              key={link.to}
              as={Link}
              to={link.to}
              variant="unstyled"
              height="auto"
              {...navItemProps(isActive(link.to))}
            >
              {link.label}
            </Button>
          ))}
        </HStack>

        <Box ml="auto" flex="0 1 380px" display={{ base: "none", lg: "block" }}>
          <SearchInput onSearchClose={search.onClose} onTeamSelect={onTeamSelect} />
        </Box>

        {/* Mobile buttons */}
        <HStack spacing={2} display={{ base: "flex", lg: "none" }}>
          <IconButton
            aria-label="Search players"
            icon={<SearchIcon />}
            onClick={search.onOpen}
            bg="#232429"
            color="gray.100"
            _hover={{ bg: "#2f3037" }}
          />
          <IconButton
            aria-label="Open menu"
            icon={<HamburgerIcon boxSize={5} />}
            onClick={menu.onOpen}
            bg="#232429"
            color="gray.100"
            _hover={{ bg: "#2f3037" }}
          />
        </HStack>
      </Flex>

      {/* Mobile menu: the same links, then every team by division */}
      <Drawer isOpen={menu.isOpen} placement="right" onClose={menu.onClose} size="sm">
        <DrawerOverlay />
        <DrawerContent bg="#1b1c20" color="white">
          <DrawerCloseButton />
          <DrawerHeader borderBottomWidth="1px" borderColor="#2c2d33">
            <Brand compact />
          </DrawerHeader>
          <DrawerBody px={4} py={5}>
            <VStack align="stretch" spacing={1} mb={6} as="nav" aria-label="Main">
              {[{ label: "Home", to: "/" }, ...NAV_LINKS, { label: "About", to: "/about" }].map((link) => (
                <Button
                  key={link.to}
                  as={Link}
                  to={link.to}
                  onClick={menu.onClose}
                  variant="unstyled"
                  height="auto"
                  textAlign="left"
                  {...navItemProps(link.to === "/" ? pathname === "/" : isActive(link.to))}
                >
                  {link.label}
                </Button>
              ))}
              <Button
                as="a"
                href="mailto:joseph@heatcheckhub.com"
                variant="unstyled"
                height="auto"
                textAlign="left"
                {...navItemProps(false)}
              >
                Contact
              </Button>
            </VStack>
            <Text fontSize="16px" fontWeight={700} mb={3}>
              Teams
            </Text>
            <TeamDirectory columns={2} onPick={menu.onClose} />
          </DrawerBody>
        </DrawerContent>
      </Drawer>

      {/* Mobile search */}
      <Drawer isOpen={search.isOpen} placement="top" onClose={search.onClose}>
        <DrawerOverlay />
        <DrawerContent bg="#1b1c20" color="white">
          <DrawerCloseButton />
          <DrawerHeader>Search players</DrawerHeader>
          <DrawerBody overflow="visible" pb={6}>
            <SearchInput onSearchClose={search.onClose} onTeamSelect={onTeamSelect} />
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Box>
  );
};

export default NavBar;
