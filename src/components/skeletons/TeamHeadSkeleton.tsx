import { Box, Flex, Skeleton } from "@chakra-ui/react";

/** Placeholder with the team header's shape while team data loads. */
const TeamHeadingSkeleton = () => (
  <Box
    mb={{ base: 4, md: 6 }}
    px={{ base: 4, md: 7 }}
    pt={{ base: 5, md: 6 }}
    borderRadius="14px"
    border="1px solid #2c2d33"
    pb={4}
    bg="linear-gradient(100deg, #34353b 0%, #1b1c20 100%)"
  >
    <Flex align="center" gap={5}>
      <Skeleton boxSize={{ base: "56px", md: "84px" }} borderRadius="full" startColor="#3a3b42" endColor="#4a4b52" />
      <Box flex="1">
        <Skeleton height={{ base: "22px", md: "34px" }} width="min(360px, 70%)" mb={3} startColor="#3a3b42" endColor="#4a4b52" />
        <Skeleton height="15px" width="min(260px, 55%)" startColor="#3a3b42" endColor="#4a4b52" />
      </Box>
    </Flex>
    <Flex gap={7} mt={{ base: 4, md: 6 }}>
      {[60, 72, 84, 88].map((w) => (
        <Skeleton key={w} height="15px" width={`${w}px`} startColor="#3a3b42" endColor="#4a4b52" />
      ))}
    </Flex>
  </Box>
);

export default TeamHeadingSkeleton;
