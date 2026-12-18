"use client";
import {
  Bookmark,
  CalendarClock,
  CheckCircle2,
  UsersRound,
  UserRound,
} from "lucide-react";
import { useStore, countdown, formatDate } from "@/lib/store";
import { branches, interests, reminders, Campus } from "@/lib/types";
import { OpportunityCard } from "@/components/opportunity-card";
import { TeamCard } from "@/components/team-card";
import { Avatar, Empty, Pill, Toggle } from "@/components/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
const tabs = [
  "Saved",
  "Upcoming Deadlines",
  "My RSVPs",
  "My Teams & Requests",
  "Profile & Alert Preferences",
];
export default function Dashboard() {
  const router = useRouter();
  const { state, user, pref, update, now, openEvent, toast } = useStore();
  const tab = String(state.preferences.dashboardTab || tabs[0]);
  const saved = state.saved[user.id] || [],
    rsvps = state.rsvps[user.id] || [];
  const teams = state.teams.filter(
    (t) =>
      t.members.includes(user.id) ||
      t.requests.some((r) => r.userId === user.id),
  );
  const events = state.opportunities.filter((e) => e.status === "published");
  const change = (patch: Partial<typeof user>) =>
    update((s) => ({
      ...s,
      users: s.users.map((u) => (u.id === user.id ? { ...u, ...patch } : u)),
    }));
  const flip = (field: "interests" | "reminders", value: string) =>
    change({
      [field]: user[field].includes(value)
        ? user[field].filter((x) => x !== value)
        : [...user[field], value],
    });
  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <UserRound size={15} /> Personal workspace
          </div>
          <h1>My dashboard</h1>
          <p>
            Stay on top of applications, teams and the opportunities you care
            about.
          </p>
        </div>
        <div className="row">
          <Avatar name={user.name} />
          <div>
            <strong>{user.name}</strong>
            <p className="muted">
              {user.campus} · {user.branch}
            </p>
          </div>
        </div>
      </div>
      <div className="stat-grid">
        {[
          { label: "Saved opportunities", value: saved.length, icon: Bookmark },
          {
            label: "Upcoming deadlines",
            value: events.filter((e) => new Date(e.deadline).getTime() > now)
              .length,
            icon: CalendarClock,
          },
          { label: "My RSVPs", value: rsvps.length, icon: CheckCircle2 },
          { label: "Teams & requests", value: teams.length, icon: UsersRound },
        ].map((x) => (
          <div className="stat" key={x.label}>
            <x.icon size={20} />
            <strong>{x.value}</strong>
            <small>{x.label}</small>
          </div>
        ))}
      </div>
      <div className="tabs dashboard-tabs">
        {tabs.map((t) => (
          <button
            key={t}
            className={tab === t ? "active" : ""}
            onClick={() => pref("dashboardTab", t)}
          >
            {t}
          </button>
        ))}
      </div>
      {(tab === "Saved" || tab === "My RSVPs") &&
        (() => {
          const list = events.filter((e) =>
            (tab === "Saved" ? saved : rsvps).includes(e.id),
          );
          return list.length ? (
            <div className="card-grid">
              {list.map((e) => (
                <OpportunityCard key={e.id} event={e} />
              ))}
            </div>
          ) : (
            <Empty
              text={
                tab === "Saved"
                  ? "Save an opportunity to see it here."
                  : "Your applications and RSVPs will appear here."
              }
            />
          );
        })()}
      {tab === "Upcoming Deadlines" && (
        <div className="list-panel">
          {events
            .filter((e) => new Date(e.deadline).getTime() > now)
            .sort((a, b) => a.deadline.localeCompare(b.deadline))
            .map((e) => (
              <button
                className="deadline-row"
                key={e.id}
                onClick={() => openEvent(e.id)}
              >
                <CalendarClock size={21} />
                <span>
                  <strong>{e.title}</strong>
                  <small>
                    {formatDate(e.deadline)} · {e.club}
                  </small>
                </span>
                <Pill
                  tone={
                    new Date(e.deadline).getTime() - now < 86400000
                      ? "red"
                      : "amber"
                  }
                >
                  {countdown(e.deadline, now)}
                </Pill>
              </button>
            ))}
        </div>
      )}
      {tab === "My Teams & Requests" &&
        (teams.length ? (
          <div className="team-grid">
            {teams.map((t) => (
              <TeamCard
                key={t.id}
                team={t}
                onJoin={() => {
                  router.push("/teams");
                }}
              />
            ))}
          </div>
        ) : (
          <div className="stack">
            <Empty text="You have no teams or requests yet." />
            <Link href="/teams" className="button primary">
              Find a team
            </Link>
          </div>
        ))}
      {tab === "Profile & Alert Preferences" && (
        <div className="profile-grid">
          <section className="panel stack">
            <h2>Utility profile</h2>
            <div className="row">
              <Avatar name={user.name} />
              <div>
                <strong>{user.name}</strong>
                <p className="muted">{user.email}</p>
              </div>
            </div>
            <label>
              Campus
              <select
                value={user.campus}
                onChange={(e) => change({ campus: e.target.value as Campus })}
              >
                {["BIT Lalpur", "BIT Mesra", "BIT Extension"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Branch
              <select
                value={user.branch}
                onChange={(e) => change({ branch: e.target.value })}
              >
                {branches.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </label>
            <label>
              Graduation year
              <input
                type="number"
                min={2020}
                max={2040}
                value={user.year}
                onChange={(e) => change({ year: Number(e.target.value) })}
              />
            </label>
            <label>
              Skills (comma separated)
              <input
                value={user.skills.join(",")}
                onChange={(e) => change({ skills: e.target.value.split(",") })}
              />
            </label>
            <button
              className="button primary"
              onClick={() => {
                change({
                  skills: user.skills.map((x) => x.trim()).filter(Boolean),
                });
                toast("Profile saved");
              }}
            >
              Save profile
            </button>
          </section>
          <section className="panel stack">
            <h2>Alert preferences</h2>
            <p className="muted">
              Choose the opportunities and reminders you want to receive.
            </p>
            <h3>Interests</h3>
            <div className="badge-row">
              {interests.map((i) => (
                <button
                  className={
                    "button filter-pill " +
                    (user.interests.includes(i) ? "chosen" : "")
                  }
                  key={i}
                  onClick={() => flip("interests", i)}
                  aria-pressed={user.interests.includes(i)}
                >
                  {i}
                </button>
              ))}
            </div>
            <h3>Reminder frequency</h3>
            {reminders.map((r) => (
              <Toggle
                key={r}
                checked={user.reminders.includes(r)}
                label={r}
                onChange={() => flip("reminders", r)}
              />
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
