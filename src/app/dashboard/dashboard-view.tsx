"use client";
import { useState } from "react";
import { active, countdown, formatDate, useStore } from "@/lib/store";
import { branches, Campus, interests, reminders } from "@/lib/types";
import { downloadCalendar } from "@/lib/ics";
import {
  Button,
  Card,
  Sections,
  Tags,
  Toggle,
  Pick,
  Label,
  Input,
  Empty,
} from "@/components/ui";
import { TeamCard } from "@/components/team-card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
const tabs = [
  "Overview & Deadlines",
  "Saved & RSVPs",
  "My Teams & Requests",
  "Profile & Smart Alerts",
];
function Profile() {
  const { user, update, toast } = useStore(),
    [draft, set] = useState(user);
  return (
    <form
      className="grid md:grid-cols-2 gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        update((s) => ({
          ...s,
          users: s.users.map((u) => (u.id === user.id ? draft : u)),
        }));
        toast("Profile and smart alerts saved");
      }}
    >
      <Card>
        <h2>{user.name}</h2>
        {user.email}
        <Pick
          label="Campus"
          value={draft.campus}
          options={["BIT Mesra", "BIT Lalpur", "BIT Extension"]}
          onChange={(campus: Campus) => set({ ...draft, campus })}
        />
        <Pick
          label="Branch"
          options={branches}
          value={draft.branch}
          onChange={(branch) => set({ ...draft, branch })}
        />
        <Label>
          Graduation year
          <Input
            required
            min={2020}
            max={2050}
            type="number"
            value={draft.year || ""}
            onChange={(e) => set({ ...draft, year: Number(e.target.value) })}
          />
        </Label>
        <strong>Skills</strong>
        <Tags
          values={draft.skills}
          change={(skills) => set({ ...draft, skills })}
        />
      </Card>
      <Card>
        <h2>Smart alerts</h2>
        {(
          [
            ["interests", interests],
            ["reminders", reminders],
          ] as const
        ).map(([key, items]) => (
          <div key={key} className="flex min-w-0 flex-col gap-4">
            <Separator />
            {items.map((i) => (
              <Toggle
                key={i}
                label={i}
                checked={draft[key].includes(i)}
                onChange={() =>
                  set({
                    ...draft,
                    [key]: draft[key].includes(i)
                      ? draft[key].filter((x) => x !== i)
                      : [...draft[key], i],
                  })
                }
              />
            ))}
          </div>
        ))}
        <Button>Save profile & alerts</Button>
      </Card>
    </form>
  );
}
export default function Dashboard() {
  const { state, user, pref, now, toggle, openEvent } = useStore();
  const index = Math.max(
    0,
    tabs.indexOf(String(state.preferences.dashboardTab)),
  );
  const saved = state.saved[user.id] || [],
    registered = state.rsvps[user.id] || [];
  const events = state.opportunities
    .filter(
      (e) =>
        (saved.includes(e.id) || registered.includes(e.id)) &&
        (index || active(e, now)),
    )
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
  const teams = state.teams.filter(
    (t) =>
      t.members.includes(user.id) ||
      t.requests.some((r) => r.userId === user.id),
  );
  return (
    <div className="flex min-w-0 flex-col gap-5 md:gap-6">
      <h1>My Dashboard</h1>
      <div data-tour="dashboard-tabs">
        <Sections
          items={tabs}
          value={tabs[index]}
          change={(v) => pref("dashboardTab", v)}
          tourTargets={{ "Profile & Smart Alerts": "dashboard-alerts" }}
        />
      </div>
      <div data-tour="dashboard-content" className="flex min-w-0 flex-col gap-5">
        {index === 3 ? (
          <Profile />
        ) : index === 2 ? (
          teams.length ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {teams.map((t) => (
                <TeamCard team={t} key={t.id} />
              ))}
            </div>
          ) : (
            <Empty text="No teams or requests yet" />
          )
        ) : events.length ? (
          events.map((e) => (
            <Card key={e.id}>
              <div className="flex flex-wrap items-center gap-2.5 justify-between">
                <Button
                  variant="link"
                  className="h-auto min-w-0 max-w-full whitespace-normal text-left p-0"
                  onClick={() => openEvent(e.id)}
                >
                  {e.title}
                </Button>
                <strong>
                  {e.archived ? "Archived" : countdown(e.deadline, now)} ·{" "}
                  {formatDate(e.deadline)}
                </strong>
              </div>
              {index === 0 ? (
                <>
                  <Progress
                    aria-label="Deadline urgency"
                    value={Math.max(
                      5,
                      100 - (Date.parse(e.deadline) - now) / 6048000,
                    )}
                  />
                  <Button
                    className="self-start"
                    variant="outline"
                    onClick={() => downloadCalendar(e)}
                  >
                    Export .ics
                  </Button>
                </>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5">
                  {saved.includes(e.id) && (
                    <Button
                      variant="outline"
                      onClick={() => toggle("saved", e.id)}
                    >
                      Remove bookmark
                    </Button>
                  )}
                  {registered.includes(e.id) && (
                    <Button
                      variant="outline"
                      onClick={() => toggle("rsvps", e.id)}
                    >
                      Remove RSVP / application
                    </Button>
                  )}
                </div>
              )}
            </Card>
          ))
        ) : (
          <Empty text="Save or register for opportunities to track them here." />
        )}
      </div>
    </div>
  );
}
