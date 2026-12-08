import { extendTheme, ThemeConfig } from "@chakra-ui/react";

const config: ThemeConfig = {
  initialColorMode: "dark",
};

const breakpoints = {
  sm: "480px", // Small screens like mobile devices
  md: "860px", // Medium screens like tablets
  lg: "1200px", // Large screens like laptops
  xl: "1400px", // Extra large screens like desktops (your custom value)
  "2xl": "1600px", // Optional for very large screens
};

const theme = extendTheme({
  config,
  breakpoints, // Apply the updated breakpoints here
  styles: {
    global: () => ({
      body: {
        bg: "#1f2024",
      },
    }),
  },
  components: {
    // Loading placeholders in the site's card colors (Chakra's default is light gray).
    Skeleton: {
      baseStyle: {
        "--skeleton-start-color": "#26272c",
        "--skeleton-end-color": "#2f3037",
        _dark: { "--skeleton-start-color": "#26272c", "--skeleton-end-color": "#2f3037" },
        opacity: 1,
        borderRadius: "6px",
      },
    },
  },
  fonts: {
    heading: `'Poppins', sans-serif`,
    body: `'Poppins', sans-serif`,
  },
  colors: {
    gray: {
      50: "#f9f9f9",
      100: "#ededed",
      200: "#d3d3d3",
      300: "#b3b3b3",
      400: "#a0a0a0",
      500: "#999999", // 4.5:1 on the darkest card hover (#2f3037)
      600: "#6c6c6c",
      700: "#202020",
      800: "#121212",
      900: "#111",
    },
  },
});

export default theme;
