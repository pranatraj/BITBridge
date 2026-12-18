import { Opportunity } from "./types";
const escape = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
const stamp = (s: string) =>
  new Date(s)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
function fold(line: string) {
  const encoder = new TextEncoder();
  let output = "",
    width = 0;
  for (const symbol of line) {
    const size = encoder.encode(symbol).length;
    if (width + size > 75) {
      output += "\r\n ";
      width = 1;
    }
    output += symbol;
    width += size;
  }
  return output;
}
export function downloadCalendar(event: Opportunity) {
  const duration = Number(event.title.match(/(\d+)[ -]hour/i)?.[1] || 1);
  const body =
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//BITBridge//Campus Opportunities//EN",
      "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      "UID:" + event.id + "@bitbridge",
      "DTSTAMP:" + stamp(new Date().toISOString()),
      "DTSTART:" + stamp(event.date),
      "DTEND:" +
        stamp(
          new Date(
            new Date(event.date).getTime() + duration * 3600000,
          ).toISOString(),
        ),
      "SUMMARY:" + escape(event.title),
      "LOCATION:" + escape(event.venue),
      "DESCRIPTION:" + escape(event.description),
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .map(fold)
      .join("\r\n") + "\r\n";
  const url = URL.createObjectURL(
    new Blob([body], { type: "text/calendar;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = event.id + ".ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function whatsappText(event: Opportunity) {
  return (
    "*" +
    event.title +
    "*\nDate: " +
    new Date(event.date).toLocaleString("en-IN") +
    "\nEligibility: " +
    event.eligibility +
    "\nDeadline: " +
    new Date(event.deadline).toLocaleString("en-IN") +
    "\n" +
    location.origin +
    "/?event=" +
    event.id
  );
}
