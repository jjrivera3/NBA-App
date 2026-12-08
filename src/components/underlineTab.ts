import { ORANGE } from "./Home/panel";

/** Style for Chakra <Tab> in the orange-underline tab bars (box score, player). */
export const underlineTab = {
  px: 0,
  pb: 3,
  mr: { base: 5, md: 7 },
  fontSize: { base: "14px", md: "15px" },
  fontWeight: 500,
  color: "gray.300",
  borderBottom: "3px solid transparent",
  whiteSpace: "nowrap" as const,
  flex: "none",
  _selected: { color: "white", fontWeight: 600, borderColor: ORANGE },
  _hover: { color: "white" },
};
