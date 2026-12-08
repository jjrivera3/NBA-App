import { Box, Flex, Grid, Skeleton } from "@chakra-ui/react";
import { panel } from "../Home/panel";

const light = { startColor: "#34353b", endColor: "#3f4047" } as const;

/** The player page's shape (hero, season strip, tabs, overview) while it loads. */
const PlayerSkeleton = () => (
  <Flex direction="column" gap={{ base: 3.5, md: 5 }} aria-hidden="true">
    {/* Hero: headshot, name, rating, bio, next game */}
    <Box
      borderRadius="14px"
      border="1px solid #2c2d33"
      bg={{ base: "linear-gradient(160deg, #34353b 0%, #2a2b30 45%, #1b1c20 100%)", md: "linear-gradient(100deg, #34353b 0%, #2a2b30 40%, #1b1c20 100%)" }}
      px={{ base: 4, md: 7 }}
      pt={{ base: 3.5, md: 5 }}
      pb={{ base: 4, md: 0 }}
    >
      <Skeleton h="13px" w="120px" {...light} />
      <Flex align="flex-end" gap={{ base: 3, md: 7 }} mt={{ base: 3, md: 2 }}>
        <Skeleton w={{ base: "110px", md: "260px" }} h={{ base: "90px", md: "200px" }} borderRadius="12px 12px 0 0" flex="none" {...light} />
        <Box flex="1" pb={{ base: 1, md: 6 }}>
          <Skeleton h="14px" w="min(260px, 80%)" mb={3} {...light} />
          <Skeleton h={{ base: "26px", md: "42px" }} w="min(340px, 90%)" mb={3} {...light} />
          <Skeleton h="24px" w="64px" borderRadius="6px" {...light} />
          <Flex gap={7} mt={5} display={{ base: "none", md: "flex" }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Box key={i}>
                <Skeleton h="11px" w="46px" mb={2} {...light} />
                <Skeleton h="15px" w="40px" {...light} />
              </Box>
            ))}
          </Flex>
        </Box>
        <Skeleton display={{ base: "none", lg: "block" }} alignSelf="center" w="230px" h="70px" borderRadius="12px" startColor="#2a2b30" endColor="#34353b" />
      </Flex>
    </Box>

    {/* Season strip */}
    <Grid {...panel} templateColumns={{ base: "repeat(4, 1fr)", md: "170px repeat(7, 1fr)" }} rowGap={3} px={{ base: 3.5, md: "22px" }} py={4}>
      <Box display={{ base: "none", md: "block" }}>
        <Skeleton h="12px" w="60px" mb={2} {...light} />
        <Skeleton h="12px" w="100px" {...light} />
      </Box>
      {Array.from({ length: 7 }, (_, i) => (
        <Flex key={i} direction="column" align="center" gap={2}>
          <Skeleton h="24px" w="44px" {...light} />
          <Skeleton h="10px" w="26px" {...light} />
        </Flex>
      ))}
    </Grid>

    {/* Tabs */}
    <Flex gap={7} pb={3} borderBottom="1px solid #2c2d33">
      {[70, 66, 50, 74].map((w, i) => (
        <Skeleton key={i} h="15px" w={`${w}px`} />
      ))}
    </Flex>

    {/* Overview: last five games, 2K card */}
    <Grid templateColumns={{ base: "1fr", lg: "1fr 360px" }} gap={{ base: 3.5, md: 6 }} alignItems="start">
      <Box {...panel} px={{ base: 3.5, md: "22px" }} py={4}>
        <Skeleton h="20px" w="130px" mb={5} {...light} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Flex key={i} align="center" gap={4} py={3} borderTop={i ? "1px solid #303137" : "0"}>
            <Skeleton h="13px" w="70px" {...light} />
            <Skeleton h="13px" w="90px" {...light} />
            <Skeleton h="13px" flex="1" maxW="300px" ml="auto" {...light} />
          </Flex>
        ))}
      </Box>
      <Box {...panel} px={5} py={4} display={{ base: "none", lg: "block" }}>
        <Flex gap={3.5} align="center" mb={4}>
          <Skeleton boxSize="56px" borderRadius="10px" {...light} />
          <Box flex="1">
            <Skeleton h="11px" w="70px" mb={2} {...light} />
            <Skeleton h="13px" w="150px" {...light} />
          </Box>
        </Flex>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} h="8px" mt={4} {...light} />
        ))}
      </Box>
    </Grid>
  </Flex>
);

export default PlayerSkeleton;
