import { Box, Flex, Skeleton } from "@chakra-ui/react";

const bar = { startColor: "#3a3b42", endColor: "#4a4b52" } as const;

/** The team header's shape (logo, name, record, next game, tabs) while team data loads. */
const TeamHeadingSkeleton = () => (
  <Box
    mb={{ base: 4, md: 6 }}
    px={{ base: 4, md: 7 }}
    pt={{ base: 5, md: 6 }}
    borderRadius="14px"
    border="1px solid #2c2d33"
    bg="linear-gradient(100deg, #34353b 0%, #2a2b30 35%, #1b1c20 100%)"
    aria-hidden="true"
  >
    <Flex align="center" gap={{ base: 3.5, md: 5 }}>
      <Skeleton boxSize={{ base: "56px", md: "84px" }} borderRadius="full" {...bar} />
      <Box flex="1">
        <Skeleton h={{ base: "22px", md: "34px" }} w="min(360px, 70%)" mb={3} {...bar} />
        <Skeleton h="15px" w="min(240px, 55%)" {...bar} />
      </Box>
      <Skeleton display={{ base: "none", md: "block" }} w="230px" h="70px" borderRadius="12px" startColor="#2a2b30" endColor="#34353b" />
    </Flex>
    <Flex gap={{ base: 5, md: 7 }} mt={{ base: 4, md: 5 }} pb={3.5}>
      {[54, 70, 82, 92].map((w) => (
        <Skeleton key={w} h="15px" w={`${w}px`} {...bar} />
      ))}
    </Flex>
  </Box>
);

export default TeamHeadingSkeleton;
