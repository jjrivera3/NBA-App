import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./calendar.css";

/** The month calendar behind the scores page's calendar button. Loaded on first open. */
const CalendarPicker = ({ selected, onPick }: { selected: Date; onPick: (d: Date) => void }) => (
  <DatePicker inline selected={selected} onChange={(d: Date | null) => d && onPick(d)} />
);

export default CalendarPicker;
