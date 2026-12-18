"use client";
import {
  CalendarDays,
  LayoutGrid,
  Search,
  Pin,
  Clock3,
  Users,
  Globe,
  School,
  ArrowUpRight,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { active, hybrid, matches, recruiting, useStore } from "@/lib/store";
import { categories, modes, branches } from "@/lib/types";
import { Button, Input, Pick, Sections, Toggle, Empty } from "@/components/ui";
import { OpportunityCard } from "@/components/opportunity-card";
import { CalendarView } from "@/components/calendar-view";
const defaults = {
  category: "All",
  mode: "All",
  branch: "All Branches",
  search: "",
  lalpur: false,
  urgent: false,
  recommended: false,
  hideExpired: true,
};
export default function Home() {
  const { state, user, now, update, pref } = useStore(),
    router = useRouter();
  const p = { ...defaults, ...state.preferences } as typeof defaults;
  const calendar = state.preferences.view === "calendar";
  const live = state.opportunities.filter((e) => active(e, now));
  function reset(extra: Partial<typeof defaults> = {}) {
    update((s) => ({
      ...s,
      preferences: { ...s.preferences, ...defaults, ...extra },
    }));
  }
  const urgent = (deadline: string) =>
    Date.parse(deadline) > now && Date.parse(deadline) - now < 172800000;
  const stats = [
    {
      title: "Open to Lalpur",
      icon: School,
      count: live.filter((e) => e.eligibility !== "Mesra Only").length,
      click: () => reset({ lalpur: !p.lalpur }),
    },
    {
      title: "Urgent <48h",
      icon: Clock3,
      count: live.filter((e) => urgent(e.deadline)).length,
      click: () => reset({ urgent: !p.urgent }),
    },
    {
      title: "Active hybrid teams",
      icon: Users,
      count: state.teams.filter(
        (t) =>
          hybrid(t, state) &&
          recruiting(t, now) &&
          live.some((e) => e.id === t.eventId),
      ).length,
      click: () => {
        pref("teamFocus", "hybrid");
        router.push("/teams");
      },
    },
    {
      title: "All BIT online",
      icon: Globe,
      count: live.filter((e) => e.mode === modes[2]).length,
      click: () => reset({ mode: p.mode === modes[2] ? "All" : modes[2] }),
    },
  ];
  const results = state.opportunities.filter(
    (e) =>
      e.status === "published" &&
      !e.archived &&
      (!p.hideExpired || active(e, now)) &&
      (!p.urgent || urgent(e.deadline)) &&
      (p.category === "All" || p.category === e.category) &&
      (p.mode === "All" || p.mode === e.mode) &&
      (p.branch === defaults.branch || e.branches.includes(p.branch)) &&
      (!p.lalpur || e.eligibility !== "Mesra Only") &&
      [e.title, e.club, ...e.tags]
        .join(" ")
        .toLowerCase()
        .includes(p.search.toLowerCase()) &&
      (!p.recommended ||
        ((user.campus === "BIT Mesra" || e.eligibility !== "Mesra Only") &&
          e.branches.includes(user.branch) &&
          (matches(user, e) ||
            user.skills.some((skill) =>
              e.tags.some(
                (t) => t.toLowerCase() === skill.trim().toLowerCase(),
              ),
            )))),
  );
  const pins = results.filter((e) => e.pinned && active(e, now)),
    rest = results.filter((e) => !pins.includes(e));
  return (
    <div className="flex min-w-0 flex-col gap-5 md:gap-6">
      <div className="flex flex-wrap items-center gap-2.5 justify-between">
        <h1>Opportunity Hub</h1>
        <div className="flex flex-wrap items-center gap-2.5 rounded-lg border p-1 bg-white border-border">
          {[false, true].map((v) => (
            <Button
              key={String(v)}
              size="sm"
              variant={calendar === v ? "default" : "ghost"}
              onClick={() => pref("view", v ? "calendar" : "feed")}
            >
              {v ? (
                <>
                  <CalendarDays />
                  Calendar
                </>
              ) : (
                <>
                  <LayoutGrid />
                  Feed
                </>
              )}
            </Button>
          ))}
        </div>
      </div>
      <div
        data-tour="hub-stats"
        className="grid grid-cols-2 overflow-hidden rounded-xl bg-[image:radial-gradient(#ffffff18_1px,transparent_1px),var(--slate)] bg-[size:13px_13px,100%_100%] lg:grid-cols-4"
      >
        {stats.map(({ title, icon: Icon, count, click }, index) => (
          <Button
            key={title}
            variant="ghost"
            onClick={click}
            className="h-auto min-w-0 justify-start gap-2 rounded-none border-r border-b border-white/15 px-2 py-3 text-left text-[11px] font-normal text-white hover:bg-white/10 hover:text-white sm:gap-3.5 sm:px-5 sm:py-5 sm:text-[13px] lg:border-b-0"
          >
            <Icon
              className={
                [
                  "bg-teal-400/15 text-teal-300",
                  "bg-rose-400/15 text-rose-300",
                  "bg-blue-400/15 text-blue-300",
                  "bg-teal-400/15 text-teal-300",
                ][index] +
                " size-[30px]! rounded-lg p-1.5 sm:size-[42px]! sm:p-2.5"
              }
            />
            <div className="min-w-0 whitespace-normal">
              <b className="mb-1 block text-xl leading-none font-semibold sm:text-[26px]">
                {count}
              </b>
              {title}
            </div>
            <ArrowUpRight className="ml-auto hidden opacity-60 sm:block" />
          </Button>
        ))}
      </div>
      {!calendar && !!pins.length && (
        <section data-tour="hub-priority">
          <h2 className="mb-4 flex flex-wrap items-center gap-2.5">
            <Pin className="text-destructive" size={19} />
            Priority opportunities
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {pins.map((e) => (
              <OpportunityCard key={e.id} event={e} />
            ))}
          </div>
        </section>
      )}
      <section className="flex min-w-0 flex-col gap-4">
        <div data-tour="hub-filters" className="flex min-w-0 flex-col gap-4">
          <Sections
            items={["All", ...categories]}
            value={p.category}
            change={(v) => pref("category", v)}
          />
          <div className="flex flex-wrap items-center gap-2.5 [&_[data-slot=select-trigger]]:min-w-[120px] [&_[data-slot=select-trigger]]:flex-1 md:[&_[data-slot=select-trigger]]:flex-none">
            <div className="relative min-w-0 basis-full md:flex-1">
              <Search
                className="absolute top-2.5 left-3 text-muted-foreground"
                size={16}
              />
              <Input
                type="search"
                className="pl-9"
                placeholder="Search opportunities, clubs, skills…"
                value={p.search}
                onChange={(e) => pref("search", e.target.value)}
              />
            </div>
            <Pick
              label="Campus"
              value={p.mode}
              options={["All", ...modes]}
              labels={{ All: "All campuses" }}
              onChange={(v) => pref("mode", v)}
            />
            <Pick
              label="Branch"
              value={p.branch}
              options={[defaults.branch, ...branches]}
              onChange={(v) => pref("branch", v)}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2.5 gap-5">
            {(["lalpur", "recommended", "hideExpired"] as const).map((k, i) => (
              <Toggle
                key={k}
                label={
                  ["Open to Lalpur Only", "Recommended for Me", "Hide Expired"][i]
                }
                checked={p[k]}
                onChange={() => pref(k, !p[k])}
              />
            ))}
            {p.urgent && (
              <Button variant="outline" onClick={() => pref("urgent", false)}>
                Urgent ×
              </Button>
            )}
            {Object.keys(defaults).some(
              (k) => p[k as keyof typeof p] !== defaults[k as keyof typeof p],
            ) && (
              <Button variant="link" onClick={() => reset()}>
                Clear Filters
              </Button>
            )}
          </div>
        </div>
        <div data-tour="hub-feed" className="min-w-0">
          {calendar ? (
            <CalendarView events={results} />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {rest.map((e) => (
                <OpportunityCard key={e.id} event={e} />
              ))}
            </div>
          )}
        </div>
        {!results.length && <Empty text="No matching opportunities" />}
      </section>
    </div>
  );
}
