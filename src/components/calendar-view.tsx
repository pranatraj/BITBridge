"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Opportunity } from "@/lib/types";
import { useStore } from "@/lib/store";
export function CalendarView({ events }: { events: Opportunity[] }) {
  const { state, pref, openEvent, now } = useStore();
  const month = new Date(
    String(state.preferences.calendarMonth || new Date(now).toISOString()),
  );
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = new Date(first);
  start.setDate(1 - first.getDay());
  const cells = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  return (
    <section className="calendar">
      <div className="calendar-header">
        <h2>
          {month.toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric",
          })}
        </h2>
        <div className="row">
          <button
            className="icon-button"
            aria-label="Previous month"
            onClick={() =>
              pref(
                "calendarMonth",
                new Date(
                  month.getFullYear(),
                  month.getMonth() - 1,
                  1,
                ).toISOString(),
              )
            }
          >
            <ChevronLeft />
          </button>
          <button
            className="button secondary small"
            onClick={() => pref("calendarMonth", new Date(now).toISOString())}
          >
            Today
          </button>
          <button
            className="icon-button"
            aria-label="Next month"
            onClick={() =>
              pref(
                "calendarMonth",
                new Date(
                  month.getFullYear(),
                  month.getMonth() + 1,
                  1,
                ).toISOString(),
              )
            }
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="calendar-grid">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((x) => (
          <div className="weekday" key={x}>
            {x}
          </div>
        ))}
        {cells.map((d) => {
          const dayEvents = events.filter((e) => same(new Date(e.date), d));
          return (
            <div
              className={
                "calendar-cell " +
                (d.getMonth() !== month.getMonth() ? "outside" : "")
              }
              key={d.toISOString()}
            >
              <button
                className={
                  "day-number " + (same(d, new Date(now)) ? "today" : "")
                }
                onClick={() =>
                  dayEvents.length
                    ? openEvent(dayEvents[0].id)
                    : pref("selectedDate", d.toISOString())
                }
              >
                {d.getDate()}
              </button>
              {dayEvents.map((e) => (
                <button
                  key={e.id}
                  className="calendar-event"
                  onClick={() => openEvent(e.id)}
                >
                  {e.title}
                </button>
              ))}
            </div>
          );
        })}
      </div>
      {state.preferences.selectedDate && (
        <p className="calendar-empty">
          Selected{" "}
          {new Date(String(state.preferences.selectedDate)).toLocaleDateString(
            "en-IN",
          )}{" "}
          ·{" "}
          {
            events.filter((e) =>
              same(
                new Date(e.date),
                new Date(String(state.preferences.selectedDate)),
              ),
            ).length
          }{" "}
          opportunities
        </p>
      )}
    </section>
  );
}
