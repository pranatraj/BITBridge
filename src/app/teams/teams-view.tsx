"use client";
import { useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { mixes } from "@/lib/types";
import { active, hybrid, recruiting, useStore, uid } from "@/lib/store";
import { TeamCard } from "@/components/team-card";
import {
  Button,
  Input,
  Modal,
  Pick,
  Tags,
  DateField,
  Textarea,
  Toggle,
  Empty,
  Label,
} from "@/components/ui";
export default function Teams() {
  const { state, user, pref, now, update } = useStore(),
    p = state.preferences;
  const events = state.opportunities.filter((e) => active(e, now)),
    focus = p.teamFocus;
  const [create, set] = useState(false),
    [id, link] = useState(""),
    [skills, tags] = useState<string[]>([]),
    [mix, choose] = useState(mixes[0]),
    [until, date] = useState("");
  const options = events.map((e) => e.id),
    labels = Object.fromEntries(events.map((e) => [e.id, e.title]));
  function select(id: string) {
    link(id);
    date(
      format(events.find((e) => e.id === id)!.deadline, "yyyy-MM-dd'T'HH:mm"),
    );
  }
  const eventFilter = options.includes(String(p.teamEvent))
    ? String(p.teamEvent)
    : "All";
  const filtered = state.teams.filter((t) =>
    focus
      ? focus === "hybrid"
        ? hybrid(t, state) && options.includes(t.eventId) && recruiting(t, now)
        : t.id === focus
      : (eventFilter === "All" || eventFilter === t.eventId) &&
        (!p.teamMix || p.teamMix === "All" || p.teamMix === t.mix) &&
        (!p.openOnly || (options.includes(t.eventId) && recruiting(t, now))) &&
        [t.name, ...t.skills]
          .join(" ")
          .toLowerCase()
          .includes(String(p.teamSkill || "").toLowerCase()),
  );
  return (
    <div className="flex min-w-0 flex-col gap-5 md:gap-6">
      <div className="flex flex-wrap items-center gap-2.5 justify-between">
        <h1>Team Finder</h1>
        <Button
          data-tour="teams-create"
          disabled={!events.length}
          onClick={() => {
            select(events[0].id);
            tags([]);
            set(true);
          }}
        >
          Create Team
        </Button>
      </div>
      {focus ? (
        <Button
          variant="outline"
          onClick={() =>
            update((s) => ({
              ...s,
              preferences: {
                ...s.preferences,
                teamFocus: "",
                teamEvent: "All",
                teamMix: "All",
                teamSkill: "",
                openOnly: false,
              },
            }))
          }
        >
          Show all teams
        </Button>
      ) : (
        <div
          data-tour="teams-filters"
          className="flex flex-wrap items-center gap-2.5 [&_[data-slot=select-trigger]]:min-w-[120px] [&_[data-slot=select-trigger]]:flex-1 md:[&_[data-slot=select-trigger]]:flex-none"
        >
          <Input
            className="flex-1 min-w-44"
            placeholder="Search team or skill"
            value={String(p.teamSkill || "")}
            onChange={(e) => pref("teamSkill", e.target.value)}
          />
          <Pick
            label="Event"
            options={["All", ...options]}
            labels={{ ...labels, All: "All events" }}
            value={eventFilter}
            onChange={(v) => pref("teamEvent", v)}
          />
          <Pick
            label="Campus mix"
            options={["All", ...mixes]}
            labels={{ All: "All campuses" }}
            value={String(p.teamMix || "All")}
            onChange={(v) => pref("teamMix", v)}
          />
          <Toggle
            label="Open Spots Only"
            checked={!!p.openOnly}
            onChange={() => pref("openOnly", !p.openOnly)}
          />
        </div>
      )}
      <div
        data-tour="teams-grid"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
      >
        {filtered.map((t) => (
          <TeamCard key={t.id} team={t} />
        ))}
      </div>
      {!filtered.length && <Empty text="No teams found" />}
      {create && (
        <Modal title="Create Team" onClose={() => set(false)}>
          <form
            className="flex min-w-0 flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget),
                event = events.find((x) => x.id === id);
              if (!skills.length)
                return toast.error("Add a required skill first");
              if (
                !event ||
                Date.parse(until) <= now ||
                Date.parse(until) > Date.parse(event.deadline)
              )
                return toast.error(
                  "Choose a future recruitment deadline within the registration window",
                );
              const team = {
                id: uid(),
                name: String(data.get("name")),
                eventId: id,
                ownerId: user.id,
                members: [user.id],
                size: Number(data.get("size")),
                pitch: String(data.get("pitch")),
                skills,
                mix,
                until,
                requests: [],
              };
              update((s) => ({
                ...s,
                teams: [team, ...s.teams],
                preferences: {
                  ...s.preferences,
                  teamFocus: team.id,
                  teamEvent: "All",
                  teamMix: "All",
                  teamSkill: "",
                  openOnly: false,
                },
              }));
              toast.success("Team created");
              set(false);
            }}
          >
            <Input required name="name" placeholder="Team name" />
            <Pick
              label="Event"
              options={options}
              labels={labels}
              value={id}
              onChange={select}
            />
            <Pick label="Mix" options={mixes} value={mix} onChange={choose} />
            <Label>
              Maximum size
              <Input
                required
                type="number"
                min={2}
                max={12}
                name="size"
                defaultValue={4}
              />
            </Label>
            <Tags values={skills} change={tags} />
            <Textarea required name="pitch" placeholder="Team pitch" />
            <DateField
              label="Recruitment deadline"
              value={until}
              change={date}
            />
            <Button>Create Team</Button>
          </form>
        </Modal>
      )}
    </div>
  );
}
