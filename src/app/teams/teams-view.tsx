"use client";
import { useState } from "react";
import { Plus, UsersRound } from "lucide-react";
import { useStore, uid } from "@/lib/store";
import { mixes, Team } from "@/lib/types";
import { TeamCard } from "@/components/team-card";
import { Empty, Modal } from "@/components/ui";
export default function Teams() {
  const { state, user, pref, update, toast } = useStore();
  const [modal, setModal] = useState<"create" | "join" | null>(null);
  const [team, setTeam] = useState<Team | null>(null);
  const [name, setName] = useState("");
  const [eventId, setEventId] = useState("");
  const [size, setSize] = useState(4);
  const [skills, setSkills] = useState("");
  const [mix, setMix] = useState(mixes[0]);
  const [role, setRole] = useState("");
  const [note, setNote] = useState("");
  const p = state.preferences,
    eFilter = String(p.teamEvent || "All"),
    sFilter = String(p.teamSkill || ""),
    mFilter = String(p.teamMix || "All");
  const events = state.opportunities.filter((e) => e.status === "published");
  const teams = state.teams.filter(
    (t) =>
      (eFilter === "All" || t.eventId === eFilter) &&
      (mFilter === "All" || t.mix === mFilter) &&
      t.skills.join(" ").toLowerCase().includes(sFilter.toLowerCase()),
  );
  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <UsersRound size={15} /> Inter-campus collaboration
          </div>
          <h1>Team finder</h1>
          <p>
            Find teammates across BIT campuses and build something together.
          </p>
        </div>
        <button
          className="button primary"
          onClick={() => {
            setName("");
            setSkills("");
            setEventId(events[0]?.id || "");
            setSize(4);
            setMix(mixes[0]);
            setModal("create");
          }}
        >
          <Plus size={18} /> Create team
        </button>
      </div>
      <div className="filters filter-section">
        <label>
          Event
          <select
            value={eFilter}
            onChange={(e) => pref("teamEvent", e.target.value)}
          >
            <option value="All">All events</option>
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Required skill
          <input
            value={sFilter}
            onChange={(e) => pref("teamSkill", e.target.value)}
            placeholder="Search skills…"
          />
        </label>
        <label>
          Campus mix
          <select
            value={mFilter}
            onChange={(e) => pref("teamMix", e.target.value)}
          >
            {["All", ...mixes].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="section-heading">
        <h2>
          Teams <span className="count">{teams.length}</span>
        </h2>
      </div>
      {teams.length ? (
        <div className="team-grid">
          {teams.map((t) => (
            <TeamCard
              key={t.id}
              team={t}
              onJoin={(t) => {
                setTeam(t);
                setRole("");
                setNote("");
                setModal("join");
              }}
            />
          ))}
        </div>
      ) : (
        <Empty text="No teams match these filters." />
      )}
      {modal === "create" && (
        <Modal title="Create a team" onClose={() => setModal(null)}>
          <form
            className="modal-body stack"
            onSubmit={(e) => {
              e.preventDefault();
              update((s) => ({
                ...s,
                teams: [
                  ...s.teams,
                  {
                    id: uid(),
                    name: name.trim(),
                    eventId,
                    ownerId: user.id,
                    members: [user.id],
                    size,
                    skills: skills
                      .split(",")
                      .map((x) => x.trim())
                      .filter(Boolean),
                    mix,
                    requests: [],
                  },
                ],
              }));
              setModal(null);
              toast("Team created");
            }}
          >
            <label>
              Team name
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Bridge Builders"
              />
            </label>
            <label>
              Linked event
              <select
                required
                value={eventId}
                onChange={(e) => setEventId(e.target.value)}
              >
                {events.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Maximum team size
              <input
                type="number"
                required
                min={2}
                max={12}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
              />
            </label>
            <label>
              Needed skills (comma separated)
              <input
                required
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="React, UI/UX, Python"
              />
            </label>
            <label>
              Preferred campus mix
              <select value={mix} onChange={(e) => setMix(e.target.value)}>
                {mixes.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
            <button className="button primary">Create team</button>
          </form>
        </Modal>
      )}
      {modal === "join" && team && (
        <Modal title={"Join " + team.name} onClose={() => setModal(null)}>
          <form
            className="modal-body stack"
            onSubmit={(e) => {
              e.preventDefault();
              update((s) => ({
                ...s,
                teams: s.teams.map((t) =>
                  t.id === team.id
                    ? {
                        ...t,
                        requests: [
                          ...t.requests,
                          {
                            id: uid(),
                            userId: user.id,
                            role,
                            note,
                            status: "pending",
                          },
                        ],
                      }
                    : t,
                ),
                notices: [
                  ...s.notices,
                  {
                    id: uid(),
                    userId: team.ownerId,
                    text: user.name + " requested to join " + team.name,
                    href: "/dashboard",
                  },
                ],
              }));
              setModal(null);
              toast("Join request sent");
            }}
          >
            <label>
              Role / skill
              <input
                required
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Frontend developer"
              />
            </label>
            <label>
              Short pitch
              <textarea
                required
                rows={4}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What would you bring to the team?"
              />
            </label>
            <button className="button primary">Send request</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
