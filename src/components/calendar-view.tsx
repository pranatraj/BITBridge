"use client";
import { isSameDay, isSameMonth, format } from "date-fns";
import { Calendar } from "./ui/calendar";
import { Button, Card, Empty } from "./ui";
import { Opportunity } from "@/lib/types";
import { useStore } from "@/lib/store";
export function CalendarView({ events }: { events: Opportunity[] }) {
  const { state, pref, now, openEvent } = useStore(),
    p = state.preferences;
  const month = new Date(
      String(p.calendarMonth || new Date(now).toISOString()),
    ),
    day = p.selectedDate ? new Date(String(p.selectedDate)) : undefined;
  const agenda = events
    .filter((e) => (day ? isSameDay(day, e.date) : isSameMonth(month, e.date)))
    .sort((a, b) => a.date.localeCompare(b.date));
  const dates = (kind: string) =>
    events
      .filter((e) => e.category.startsWith(kind))
      .map((e) => new Date(e.date));
  const groups = [
    [...dates("Placement"), ...dates("Intern")],
    dates("Hack"),
    dates("Events"),
  ];
  const match = (mask: number) => (date: Date) =>
    groups.reduce(
      (flags, group, index) =>
        flags |
        (group.some((eventDate) => isSameDay(date, eventDate))
          ? 1 << index
          : 0),
      0,
    ) === mask;
  const dot =
    "relative after:pointer-events-none after:absolute after:bottom-0.5 after:left-1/2 after:size-1.5 after:rounded-full after:content-['']";
  return (
    <Card className="grid border-t-[3px] border-t-teal-600 [&>div]:min-w-0 [&_[data-slot=calendar]]:mx-auto  md:grid-cols-[auto_1fr]">
      <div>
        <Calendar
          mode="single"
          month={month}
          onMonthChange={(d) => {
            pref("calendarMonth", d.toISOString());
            pref("selectedDate", "");
          }}
          selected={day}
          onSelect={(d) => pref("selectedDate", d?.toISOString() || "")}
          className="p-1 sm:p-3"
          modifiers={{
            jobs: match(1),
            hack: match(2),
            work: match(4),
            jobsHack: match(3),
            jobsWork: match(5),
            hackWork: match(6),
            all: match(7),
          }}
          modifiersClassNames={{
            jobs: dot + " after:bg-red-700",
            hack: dot + " after:bg-blue-600",
            work: dot + " after:bg-emerald-600",
            jobsHack:
              dot +
              " after:-translate-x-1 after:bg-red-700 after:shadow-[8px_0_#2563eb]",
            jobsWork:
              dot +
              " after:-translate-x-1 after:bg-red-700 after:shadow-[8px_0_#059669]",
            hackWork:
              dot +
              " after:-translate-x-1 after:bg-blue-600 after:shadow-[8px_0_#059669]",
            all:
              dot +
              " after:bg-blue-600 after:shadow-[-8px_0_#b91c1c,8px_0_#059669]",
          }}
        />
        <div className="flex flex-wrap items-center justify-center gap-2.5 text-xs">
          <span className="text-red-800">● Careers</span>
          <span className="text-blue-800">● Hackathons</span>
          <span className="text-teal-800">● Events</span>
        </div>
      </div>
      <div>
        <h2>{format(day || month, day ? "d MMMM" : "MMMM")} agenda</h2>
        {day && (
          <Button variant="link" onClick={() => pref("selectedDate", "")}>
            Full month
          </Button>
        )}
        {agenda.map((e) => (
          <Button
            className="flex w-full justify-start whitespace-normal h-auto py-3 text-left border-b border-border"
            variant="ghost"
            key={e.id}
            onClick={() => openEvent(e.id)}
          >
            {format(e.date, "d MMM · p")} — {e.title}
          </Button>
        ))}
        {!agenda.length && <Empty text="No events scheduled" />}
      </div>
    </Card>
  );
}
