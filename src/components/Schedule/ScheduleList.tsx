import { Box, Flex, Grid, Image, Text } from "@chakra-ui/react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { seasonLabel } from "../../utils/season";
import { teamLogo } from "../../utils/teamLogo";
import { ORANGE, panel } from "../Home/panel";
import { GREEN, RED } from "../StatStrip";
import { monthTabs, ScheduleGame } from "./scheduleData";

const dateFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZoneName: "short" });

const COLS = "150px minmax(0, 1fr) 200px 100px 110px";

const Tag = ({ children, solid }: { children: string; solid?: boolean }) => (
  <Text
    as="span"
    flex="none"
    fontSize={{ base: "10px", md: "11px" }}
    fontWeight={700}
    letterSpacing="0.03em"
    borderRadius="4px"
    px={1.5}
    color={solid ? "#111" : ORANGE}
    bg={solid ? ORANGE : "transparent"}
    border={solid ? "none" : "1px solid rgba(248,153,29,0.4)"}
  >
    {children}
  </Text>
);

const Result = ({ g }: { g: ScheduleGame }) => (
  <Flex as="span" align="center" gap={{ base: 1.5, md: 2.5 }} justify={{ base: "flex-end", md: "flex-start" }} fontSize={{ base: "14px", md: "15px" }}>
    <Text as="strong" color={g.result === "W" ? GREEN : RED}>
      {g.result}
    </Text>
    <Text as="span" fontWeight={600} sx={{ fontVariantNumeric: "tabular-nums" }}>
      {g.us}-{g.them}
    </Text>
  </Flex>
);

const BoxLink = ({ g }: { g: ScheduleGame }) =>
  g.boxScoreId ? (
    <Text as={Link} to={`/boxscore/${g.boxScoreId}`} color={ORANGE} fontWeight={600} fontSize={{ base: "12px", md: "14px" }} _hover={{ color: "#ffb84d" }}>
      Box score →
    </Text>
  ) : null;

/** The season by month: results with the running record, then upcoming tip-off times. */
const ScheduleList = ({ games }: { games: ScheduleGame[] }) => {
  const tabs = monthTabs(games);
  const next = games.find((g) => !g.done);
  // Open on the month of the next game (or the last month, once the season is over).
  const [month, setMonth] = useState(next?.month ?? games[games.length - 1]?.month);
  const rows = games.filter((g) => g.month === month);

  return (
    <Box as="section" {...panel} overflow="hidden">
      <Flex align="center" justify="space-between" px={{ base: 3, md: "22px" }} pt={{ base: 3, md: "18px" }} gap={4}>
        <Text as="h2" fontSize={{ base: "16px", md: "20px" }} fontWeight={700}>
          Schedule{" "}
          <Text as="span" fontSize={{ base: "12px", md: "15px" }} color="gray.400" fontWeight={500}>
            · {seasonLabel()}
            <Text as="span" display={{ base: "none", md: "inline" }}> regular season</Text>
          </Text>
        </Text>
        <Text display={{ base: "none", md: "block" }} fontSize="13px" color="gray.400">
          Times in your time zone ·{" "}
          <Text as="span" color={ORANGE} fontWeight={600}>
            NBA Cup
          </Text>{" "}
          games tagged
        </Text>
      </Flex>

      <Flex
        as="nav"
        aria-label="Month"
        gap={{ base: 0, md: 1.5 }}
        px={{ base: 1.5, md: "22px" }}
        pt={{ base: 1, md: 3.5 }}
        borderBottom="1px solid #33343a"
        overflowX="auto"
      >
        {tabs.map((t) => {
          const active = t.key === month;
          return (
            <Box
              as="button"
              key={t.key}
              onClick={() => setMonth(t.key)}
              aria-current={active ? "true" : undefined}
              aria-label={`${t.longLabel}, ${t.sub}`}
              flex={{ base: "none", md: 1 }}
              px={{ base: 2.5, md: 0 }}
              pt={{ base: 3, md: 2 }}
              pb={{ base: 2, md: "7px" }}
              bg={{ base: "transparent", md: active ? "#33343a" : "transparent" }}
              borderRadius="8px 8px 0 0"
              borderBottom="3px solid"
              borderColor={active ? ORANGE : "transparent"}
              color={active ? "white" : "gray.400"}
              _hover={{ color: "white" }}
            >
              <Text as="div" fontSize={{ base: "14px", md: "15px" }} fontWeight={600}>
                {t.label}
              </Text>
              <Text as="div" fontSize={{ base: "11px", md: "12px" }} color="gray.400" whiteSpace="nowrap">
                {t.sub}
              </Text>
            </Box>
          );
        })}
      </Flex>

      {/* Desktop header */}
      <Grid
        display={{ base: "none", md: "grid" }}
        templateColumns={COLS}
        gap="0 16px"
        px="22px"
        py={2.5}
        fontSize="12px"
        fontWeight={700}
        color="gray.400"
        textTransform="uppercase"
        letterSpacing="0.06em"
        borderBottom="1px solid #33343a"
      >
        <Text>Date</Text>
        <Text>Opponent</Text>
        <Text>Result / time</Text>
        <Text>Record</Text>
        <Text />
      </Grid>

      {rows.map((g, i) => {
        const isNext = g === next;
        const opp = (
          <>
            <Text as="span" fontSize={{ base: "14px", md: "15px" }} fontWeight={600} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">
              {g.opponentName}
            </Text>
            {g.cup && <Tag>{"NBA CUP"}</Tag>}
            {isNext && <Tag solid>NEXT</Tag>}
          </>
        );
        return (
          <Box
            key={g.id}
            borderTop={i ? "1px solid #303137" : "0"}
            borderLeft="3px solid"
            borderLeftColor={isNext ? ORANGE : "transparent"}
            bg={isNext ? "rgba(248,153,29,0.07)" : undefined}
          >
            {/* Desktop row */}
            <Grid display={{ base: "none", md: "grid" }} templateColumns={COLS} gap="0 16px" alignItems="center" pl="19px" pr="22px" py={2.5}>
              <Text fontSize="15px" color="gray.200">
                {dateFmt.format(g.start)}
              </Text>
              <Flex align="center" gap={2.5} minW={0}>
                <Text as="span" w="22px" fontSize="14px" color="gray.400" flex="none">
                  {g.home ? "vs" : "@"}
                </Text>
                <Image src={teamLogo(g.opponent)} alt="" boxSize="32px" objectFit="contain" flex="none" />
                {opp}
              </Flex>
              {g.done ? <Result g={g} /> : <Text fontSize="15px" color="gray.200">{timeFmt.format(g.start)}</Text>}
              <Text fontSize="14px" color="gray.400">
                {g.after}
              </Text>
              <Box textAlign="right">
                <BoxLink g={g} />
              </Box>
            </Grid>

            {/* Phone row */}
            <Flex display={{ base: "flex", md: "none" }} align="center" gap={2.5} pl="9px" pr={3} py={2.5}>
              <Image src={teamLogo(g.opponent)} alt="" boxSize="30px" objectFit="contain" flex="none" />
              <Box flex="1" minW={0}>
                <Flex align="center" gap={1.5} minW={0}>
                  <Text as="span" fontSize="14px" color="gray.400" flex="none">
                    {g.home ? "vs" : "@"}
                  </Text>
                  {opp}
                </Flex>
                <Text fontSize="12px" color="gray.400">
                  {dateFmt.format(g.start)}
                </Text>
              </Box>
              <Box textAlign="right" flex="none">
                {g.done ? <Result g={g} /> : <Text fontSize="13px" color="gray.200">{timeFmt.format(g.start)}</Text>}
                <BoxLink g={g} />
              </Box>
            </Flex>
          </Box>
        );
      })}
    </Box>
  );
};

export default ScheduleList;
