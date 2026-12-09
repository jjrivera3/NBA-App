import { lazy, Suspense, useState } from "react";
import { FaCalendarAlt } from "react-icons/fa";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { addDays, isSameDay, monthDay, weekdayShort } from "../../utils/dates";

// The calendar library is most of this page's download; fetch it on first open.
const CalendarPicker = lazy(() => import("./CalendarPicker"));

interface Props {
  selected: Date;
  onChange: (d: Date) => void;
}

const iconButton =
  "inline-flex size-8 flex-none items-center justify-center rounded-md bg-card text-[14px] text-gray-300 transition-colors hover:bg-raised-2 focus-visible:outline-2 focus-visible:outline-orange";

/** A week of dates around the selected day, with arrows, Today and a calendar. */
const DateStrip = ({ selected, onChange }: Props) => {
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => addDays(selected, i - 3));
  const [calendarOpen, setCalendarOpen] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <button type="button" aria-label="Previous day" onClick={() => onChange(addDays(selected, -1))} className={cn(iconButton, "hidden md:inline-flex")}>
        <MdChevronLeft className="size-5" />
      </button>
      <nav aria-label="Dates" className="-ml-4 flex flex-1 gap-2 overflow-x-auto pl-4 [scrollbar-width:none] md:ml-0 md:pl-0">
        {days.map((d) => {
          const on = isSameDay(d, selected);
          const isToday = isSameDay(d, today);
          return (
            <button
              type="button"
              key={d.toISOString()}
              onClick={() => onChange(d)}
              aria-current={on ? "date" : undefined}
              className={cn(
                "w-[68px] flex-none rounded-xl border py-2 text-center md:w-auto md:flex-1",
                on ? "border-orange bg-orange text-[#111]" : "border-line text-white hover:bg-card",
              )}
            >
              <p className={cn("text-[12px] font-semibold", on ? "text-[#111]" : "text-gray-300")}>
                {weekdayShort(d)}
                {isToday && <span className="hidden md:inline"> · Today</span>}
              </p>
              <p className="text-[14px] font-bold md:text-[16px]">{monthDay(d)}</p>
            </button>
          );
        })}
      </nav>
      <button type="button" aria-label="Next day" onClick={() => onChange(addDays(selected, 1))} className={cn(iconButton, "hidden md:inline-flex")}>
        <MdChevronRight className="size-5" />
      </button>
      <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
        <PopoverTrigger asChild>
          <button type="button" aria-label="Pick a date" className={iconButton}>
            <FaCalendarAlt />
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" sideOffset={8} className="w-auto border-none bg-white p-0">
          <Suspense
            fallback={
              <div className="flex h-[250px] w-[240px] items-center justify-center">
                <div className="size-6 animate-spin rounded-full border-2 border-gray-500 border-t-transparent" />
              </div>
            }
          >
            <CalendarPicker
              selected={selected}
              onPick={(d) => {
                onChange(d);
                setCalendarOpen(false);
              }}
            />
          </Suspense>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export const TodayButton = ({ onClick }: { onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex h-8 items-center rounded-[10px] border border-line-strong bg-card px-3 text-[14px] leading-[1.2] font-semibold text-white transition-colors hover:bg-raised-2"
  >
    Today
  </button>
);

export default DateStrip;
