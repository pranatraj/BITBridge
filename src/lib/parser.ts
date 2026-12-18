import { Opportunity, branches, modes } from "./types";
export type Draft = Pick<
  Opportunity,
  | "title"
  | "category"
  | "club"
  | "mode"
  | "eligibility"
  | "branches"
  | "date"
  | "deadline"
  | "venue"
  | "registration"
  | "description"
  | "tags"
  | "logistics"
  | "pinned"
>;
const localDate = (date: Date) =>
  new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
export function emptyDraft(): Draft {
  return {
    title: "",
    category: "Hackathons",
    club: "",
    mode: modes[0],
    eligibility: "Open to Lalpur",
    branches: [...branches],
    date: localDate(new Date(Date.now() + 86400000 * 7)),
    deadline: localDate(new Date(Date.now() + 86400000 * 3)),
    venue: "",
    registration: "",
    description: "",
    tags: [],
    logistics: "",
    pinned: false,
  };
}
export function sampleNotice(type: number) {
  const base = new Date();
  const day = (n: number) =>
    new Date(base.getTime() + n * 86400000).toISOString().slice(0, 10);
  return type === 1
    ? `🚨 ACM BIT MESRA presents CodeVerse 2027! 36-hour HACKATHON
Organiser: ACM BIT Mesra
Date: ${day(7)} 09:00 AM
Deadline: ${day(3)} 11:59 PM
Venue: CAT Hall, BIT Mesra
Gate: Main Gate → CAT Hall, shuttle from Lalpur 8 AM
Lalpur allowed! Open to all BIT branches. CSE, MCA, BCA.
Build with React, AI/ML and UI/UX. Teams of 4. Register ASAP!`
    : `URGENT ⚠️ SUMMER INTERNSHIP — Product Engineering
Organiser: Training & Placement Cell
Date: ${day(5)} 10:00 AM
Deadline: ${day(1)} 06:00 PM
Venue: Online assessment
Open to all BIT branches! CSE, MCA, ECE.
Backend / Python / AI/ML. Apply before deadline.`;
}
function parseDate(s: string) {
  const iso = s.match(
    /(\d{4}-\d{2}-\d{2}|\d{1,2}\s+[A-Za-z]{3,9}(?:\s+\d{4})?|\d{1,2}\/\d{1,2}\/\d{4})(?:[T\s,]+(\d{1,2}:\d{2})(?:\s*(AM|PM))?)?/i,
  );
  if (!iso) return "";
  let dateText = iso[1];
  if (/^\d{1,2}\//.test(dateText)) {
    const [d, m, y] = dateText.split("/");
    dateText = y + "-" + m.padStart(2, "0") + "-" + d.padStart(2, "0");
  }
  if (!/\d{4}/.test(dateText)) dateText += " " + new Date().getFullYear();
  const d = new Date(
    dateText + " " + (iso[2] || "09:00") + " " + (iso[3] || ""),
  );
  return Number.isNaN(d.getTime()) ? "" : localDate(d);
}
export function parseNotice(text: string): Draft {
  const draft = emptyDraft();
  const field = (regex: RegExp) => text.match(regex)?.[1]?.trim() || "";
  const low = text.toLowerCase();
  const category = /internship|intern drive/.test(low)
    ? "Internships"
    : /placement|recruitment|interview/.test(low)
      ? "Placements"
      : /hackathon|ctf|codesprint/.test(low)
        ? "Hackathons"
        : "Events & Workshops";
  const eligibility = /mesra only|only mesra/.test(low)
    ? "Mesra Only"
    : /open to all bit|all bit branches/.test(low)
      ? "All BIT Branches"
      : /lalpur allowed|open to lalpur/.test(low)
        ? "Open to Lalpur"
        : draft.eligibility;
  const mode = /online|remote|virtual/.test(low)
    ? modes[2]
    : /venue:[^\n]*lalpur/i.test(text)
      ? modes[1]
      : modes[0];
  const found = branches.filter((b) =>
    new RegExp("\\b" + b.replace("/", "\\/") + "\\b", "i").test(text),
  );
  return {
    ...draft,
    title:
      field(/(?:title|event):\s*([^\n]+)/i) ||
      text
        .split("\n")
        .find((l) => l.trim())
        ?.replace(/^[\p{Emoji_Presentation}\s]+/u, "")
        .trim() ||
      "",
    club:
      field(/(?:organiser|organizer|club|by):\s*([^\n]+)/i) ||
      (/tnp|training & placement/i.test(text)
        ? "Training & Placement Cell"
        : ""),
    category,
    eligibility,
    mode,
    branches: found.length ? found : draft.branches,
    date:
      parseDate(field(/(?:event date|date|when):\s*([^\n]+)/i)) || draft.date,
    deadline:
      parseDate(
        field(/(?:deadline|last date|register by|apply by):\s*([^\n]+)/i),
      ) || draft.deadline,
    venue:
      field(/(?:venue|location):\s*([^\n]+)/i) ||
      (mode === modes[2] ? "Online" : ""),
    registration: text.match(/https?:\/\/[^\s]+/)?.[0] || "",
    description: text,
    logistics: field(/(?:gate|reporting|commute):\s*([^\n]+)/i),
    tags: [
      "React",
      "Rust",
      "AI/ML",
      "UI/UX",
      "Python",
      "Backend",
      "Web/Systems",
      "DSA",
    ].filter((t) => low.includes(t.toLowerCase())),
    pinned: /urgent|priority/i.test(text),
  };
}
