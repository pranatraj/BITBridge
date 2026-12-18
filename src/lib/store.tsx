"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  Dispatch,
  SetStateAction,
} from "react";
import { seedData } from "./seed-data";
import { State, User, Opportunity, Notice } from "./types";
import { toast as notify } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { WALKTHROUGH_STORAGE_KEY } from "./walkthrough-steps";
const key = "bitbridge-demo-v1";
type Store = {
  state: State;
  user: User;
  update: Dispatch<SetStateAction<State>>;
  toast: (text: string) => void;
  reset: () => void;
  pref: (key: string, value: string | boolean) => void;
  toggle: (field: "saved" | "rsvps", id: string) => void;
  openEvent: (id: string) => void;
  eventId: string | null;
  closeEvent: () => void;
  now: number;
};
const Context = createContext<Store | null>(null);
export function useStore() {
  const c = useContext(Context);
  if (!c) throw Error("Missing BITBridge store");
  return c;
}
export const uid = () => crypto.randomUUID();
export function matches(user: User, event: Opportunity) {
  return (
    (user.interests.includes(event.category) ||
      event.tags.some((t) => user.interests.includes(t))) &&
    (!user.interests.includes("Open to Lalpur Only") ||
      event.eligibility !== "Mesra Only") &&
    (user.campus === "BIT Mesra" || event.eligibility !== "Mesra Only") &&
    event.branches.includes(user.branch)
  );
}
export function alerts(state: State, user: User, now: number): Notice[] {
  const matching = state.opportunities.filter(
    (e) =>
      e.status === "published" &&
      !e.archived &&
      new Date(e.deadline).getTime() > now &&
      matches(user, e),
  );
  const reminders = matching.flatMap((e) => {
    const hours = (new Date(e.deadline).getTime() - now) / 3600000;
    const interval =
      hours <= 6 && user.reminders.includes("6h before deadline")
        ? "6h"
        : hours <= 48 && user.reminders.includes("48h before deadline")
          ? "48h"
          : "";
    return interval
      ? [
          {
            id: e.id + interval,
            userId: user.id,
            text: interval + " deadline reminder · " + e.title,
            eventId: e.id,
          },
        ]
      : [];
  });
  const digest: Notice[] =
    user.reminders.includes("Daily Digest Mode") && matching.length
      ? [
          {
            id: "digest-" + new Date(now).toDateString(),
            userId: user.id,
            text:
              "Daily digest · " +
              matching.length +
              " matching upcoming opportunities",
            href: "/",
          },
        ]
      : [];
  const notices = state.notices.filter((n) => {
    if (n.userId !== user.id) return false;
    if (!n.text.startsWith("New verified opportunity")) return true;
    const event = matching.find((e) => e.id === n.eventId);
    return Boolean(event);
  });
  return [...notices, ...reminders, ...digest];
}
export function useDemoDraft<T>(
  name: string,
  initial: T,
): [T, Dispatch<SetStateAction<T>>] {
  const { user, state, update } = useStore();
  const draftKey = user.id + "-draft-" + name;
  function readDraft(s: State): T {
    try {
      return JSON.parse(String(s.preferences[draftKey] ?? "null")) ?? initial;
    } catch {
      return initial;
    }
  }
  return [
    readDraft(state),
    (value) =>
      update((s) => ({
        ...s,
        preferences: {
          ...s.preferences,
          [draftKey]: JSON.stringify(
            typeof value === "function"
              ? (value as (previous: T) => T)(readDraft(s))
              : value,
          ),
        },
      })),
  ];
}
export function countdown(date: string, now: number) {
  const minutes = Math.max(
    0,
    Math.ceil((new Date(date).getTime() - now) / 60000),
  );
  if (!minutes) return "Closed";
  return minutes >= 1440
    ? Math.floor(minutes / 1440) +
        "d " +
        Math.floor((minutes % 1440) / 60) +
        "h"
    : Math.floor(minutes / 60) + "h " + (minutes % 60) + "m";
}
export function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
export function Provider({ children }: { children: ReactNode }) {
  const [state, update] = useState<State | null>(null);

  const [eventId, setEventId] = useState<string | null>(null);
  const [generation, resetView] = useState(0);
  const [now, setNow] = useState(0);
  useEffect(() => {
    const initialize = setTimeout(() => {
      let initial: State;
      try {
        initial = JSON.parse(localStorage.getItem(key) || "null") || seedData();
      } catch {
        initial = seedData();
      }
      update(initial);
      setNow(Date.now());
      setEventId(new URLSearchParams(location.search).get("event"));
    }, 0);
    const timer = setInterval(() => setNow(Date.now()), 15000);
    return () => {
      clearTimeout(initialize);
      clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    if (!state) return;
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      notify.error(
        "Browser storage is unavailable. Changes will last until reload.",
        { id: "storage" },
      );
    }
  }, [state]);
  if (!state) return <Skeleton className="m-8 h-48" />;
  const user =
    state.users.find((u) => u.id === state.activeId) || state.users[0];
  const value: Store = {
    state,
    user,
    update: update as Dispatch<SetStateAction<State>>,
    toast: (text) => notify.success(text),
    now,
    eventId,
    openEvent: setEventId,
    closeEvent: () => {
      setEventId(null);
      if (location.search.includes("event="))
        history.replaceState(null, "", location.pathname);
    },
    reset: () => {
      try {
        localStorage.removeItem(WALKTHROUGH_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      resetView((x) => x + 1);
      update(seedData());
      setEventId(null);
      notify.success("Demo data reset");
    },
    pref: (k, v) =>
      update((s) =>
        s ? { ...s, preferences: { ...s.preferences, [k]: v } } : s,
      ),
    toggle: (field, id) =>
      update((s) => {
        if (!s) return s;
        const list = s[field][user.id] || [];
        return {
          ...s,
          [field]: {
            ...s[field],
            [user.id]: list.includes(id)
              ? list.filter((x) => x !== id)
              : [...list, id],
          },
        };
      }),
  };
  return (
    <Context.Provider key={generation} value={value}>
      {children}
    </Context.Provider>
  );
}
export function active(e: Opportunity, now: number) {
  return (
    e.status === "published" && !e.archived && Date.parse(e.deadline) > now
  );
}
export function hybrid(t: import("./types").Team, state: State) {
  const campuses = t.members.map(
    (id) => state.users.find((u) => u.id === id)?.campus,
  );
  return campuses.includes("BIT Lalpur") && campuses.includes("BIT Mesra");
}
export function recruiting(t: import("./types").Team, now: number) {
  return (
    !t.closed &&
    t.members.length < t.size &&
    (!t.until || Date.parse(t.until) > now)
  );
}
export function publishAlerts(s: State, event: Opportunity) {
  return s.users
    .filter((u) => matches(u, event))
    .map((u) => ({
      id: uid(),
      userId: u.id,
      text: "New verified opportunity · " + event.title,
      eventId: event.id,
    }));
}
