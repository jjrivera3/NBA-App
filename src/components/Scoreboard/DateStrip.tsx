import { ChevronLeftIcon, ChevronRightIcon } from "@chakra-ui/icons";
import { Box, Button, Flex, IconButton, Popover, PopoverBody, PopoverContent, PopoverTrigger, Spinner, Text, useDisclosure } from "@chakra-ui/react";
import { addDays, isSameDay, monthDay, weekdayShort } from "../../utils/dates";
import { lazy, Suspense } from "react";
import { FaCalendarAlt } from "react-icons/fa";

// The calendar library is most of this page's download; fetch it on first open.
const CalendarPicker = lazy(() => import("./CalendarPicker"));

interface Props {
  selected: Date;
  onChange: (d: Date) => void;
}

/** A week of dates around the selected day, with arrows, Today and a calendar. */
const DateStrip = ({ selected, onChange }: Props) => {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => addDays(selected, i - 3));
  const cal = useDisclosure();

  return (
    <Flex align="center" gap={2}>
      <IconButton
        aria-label="Previous day"
        icon={<ChevronLeftIcon boxSize={5} />}
        onClick={() => onChange(addDays(selected, -1))}
        size="sm"
        bg="#26272c"
        color="gray.300"
        _hover={{ bg: "#2f3037" }}
        display={{ base: "none", md: "inline-flex" }}
      />
      <Flex as="nav" aria-label="Dates" flex="1" gap={2} overflowX="auto" sx={{ scrollbarWidth: "none" }} ml={{ base: -4, md: 0 }} pl={{ base: 4, md: 0 }}>
        {days.map((d) => {
          const on = isSameDay(d, selected);
          const isToday = isSameDay(d, today);
          return (
            <Box
              as="button"
              key={d.toISOString()}
              onClick={() => onChange(d)}
              aria-current={on ? "date" : undefined}
              flex={{ base: "none", md: 1 }}
              w={{ base: "68px", md: "auto" }}
              py={2}
              borderRadius="12px"
              border="1px solid"
              borderColor={on ? "#f8991d" : "#33343a"}
              bg={on ? "#f8991d" : "transparent"}
              color={on ? "#111" : "white"}
              _hover={on ? undefined : { bg: "#26272c" }}
              textAlign="center"
            >
              <Text fontSize="12px" fontWeight={600} color={on ? "#111" : "gray.300"}>
                {weekdayShort(d)}
                {isToday && <Text as="span" display={{ base: "none", md: "inline" }}> · Today</Text>}
              </Text>
              <Text fontSize={{ base: "14px", md: "16px" }} fontWeight={700}>
                {monthDay(d)}
              </Text>
            </Box>
          );
        })}
      </Flex>
      <IconButton
        aria-label="Next day"
        icon={<ChevronRightIcon boxSize={5} />}
        onClick={() => onChange(addDays(selected, 1))}
        size="sm"
        bg="#26272c"
        color="gray.300"
        _hover={{ bg: "#2f3037" }}
        display={{ base: "none", md: "inline-flex" }}
      />
      <Popover isOpen={cal.isOpen} onOpen={cal.onOpen} onClose={cal.onClose} placement="bottom-end" isLazy>
        <PopoverTrigger>
          <IconButton aria-label="Pick a date" icon={<FaCalendarAlt />} size="sm" bg="#26272c" color="gray.300" _hover={{ bg: "#2f3037" }} />
        </PopoverTrigger>
        <PopoverContent w="auto" bg="white" border="none">
          <PopoverBody p={0}>
            <Suspense fallback={<Flex w="240px" h="250px" align="center" justify="center"><Spinner color="gray.500" /></Flex>}>
              <CalendarPicker
                selected={selected}
                onPick={(d) => {
                  onChange(d);
                  cal.onClose();
                }}
              />
            </Suspense>
          </PopoverBody>
        </PopoverContent>
      </Popover>
    </Flex>
  );
};

export const TodayButton = ({ onClick }: { onClick: () => void }) => (
  <Button size="sm" onClick={onClick} bg="#26272c" border="1px solid #3a3b42" color="white" borderRadius="10px" fontWeight={600} _hover={{ bg: "#2f3037" }}>
    Today
  </Button>
);

export default DateStrip;
