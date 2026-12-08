import { Box, Flex, Grid, Skeleton, SkeletonCircle } from "@chakra-ui/react";
import { panel } from "../Home/panel";

const light = { startColor: "#34353b", endColor: "#3f4047" } as const;

const Team = ({ right }: { right?: boolean }) => (
  <Flex align="center" gap={{ base: 2.5, md: 4 }} direction={right ? "row-reverse" : "row"}>
    <SkeletonCircle size={{ base: "44px", md: "76px" }} {...light} />
    <Box display={{ base: "none", md: "block" }}>
      <Skeleton h="24px" w="130px" mb={2} {...light} />
      <Skeleton h="14px" w="80px" ml={right ? "auto" : 0} {...light} />
    </Box>
  </Flex>
);

/** The box score page's shape (header, leaders, tabs, player table) while it loads. */
const BoxScoreSkeleton = () => (
  <Flex direction="column" gap={{ base: 4, md: 5 }} aria-hidden="true">
    <Skeleton h="16px" w="130px" />

    {/* Header: teams, score, line score */}
    <Flex
      align="center"
      justify="space-between"
      gap={3}
      px={{ base: 4, md: 9 }}
      py={{ base: 5, md: 8 }}
      borderRadius="14px"
      border="1px solid #2c2d33"
      bg="linear-gradient(90deg, #303137 0%, #1b1c20 50%, #303137 100%)"
    >
      <Team />
      <Flex align="center" gap={{ base: 3, md: 8 }}>
        <Skeleton h={{ base: "30px", md: "46px" }} w={{ base: "44px", md: "84px" }} {...light} />
        <Box display={{ base: "none", md: "block" }}>
          <Skeleton h="12px" w="44px" mx="auto" mb={3} {...light} />
          <Skeleton h="34px" w="120px" {...light} />
        </Box>
        <Skeleton h={{ base: "30px", md: "46px" }} w={{ base: "44px", md: "84px" }} {...light} />
      </Flex>
      <Team right />
    </Flex>

    {/* Game leaders */}
    <Grid templateColumns={{ base: "1fr", md: "repeat(3, 1fr)" }} gap={{ base: 3, md: 4 }}>
      {[0, 1, 2].map((i) => (
        <Box key={i} {...panel} px={4} py={3.5} display={{ base: i ? "none" : "block", md: "block" }}>
          <Skeleton h="11px" w="64px" mb={3} {...light} />
          <Flex gap={8}>
            {[0, 1].map((j) => (
              <Flex key={j} align="center" gap={2.5}>
                <Skeleton boxSize="34px" borderRadius="8px" {...light} />
                <Box>
                  <Skeleton h="18px" w="28px" mb={1.5} {...light} />
                  <Skeleton h="11px" w="70px" {...light} />
                </Box>
              </Flex>
            ))}
          </Flex>
        </Box>
      ))}
    </Grid>

    {/* Tabs */}
    <Flex gap={7} pb={3} mt={1} borderBottom="1px solid #2c2d33">
      {[78, 82, 76, 78].map((w, i) => (
        <Skeleton key={i} h="15px" w={`${w}px`} />
      ))}
    </Flex>

    {/* Team switcher and player table */}
    <Skeleton h="40px" w="260px" borderRadius="10px" />
    <Box {...panel} overflow="hidden">
      {Array.from({ length: 11 }, (_, i) => (
        <Flex key={i} align="center" gap={4} px={4} py={2.5} borderTop={i ? "1px solid #303137" : "0"}>
          <Skeleton boxSize="28px" borderRadius="full" flex="none" {...light} />
          <Skeleton h="13px" w={{ base: "110px", md: "150px" }} flex="none" {...light} />
          <Flex flex="1" justify="flex-end" gap={{ base: 4, md: 8 }} overflow="hidden">
            {Array.from({ length: 10 }, (_, j) => (
              <Skeleton key={j} h="13px" w="26px" flex="none" {...light} />
            ))}
          </Flex>
        </Flex>
      ))}
    </Box>
  </Flex>
);

export default BoxScoreSkeleton;
