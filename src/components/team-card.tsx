"use client";
import { UsersRound, ArrowUpRight, Check, X } from "lucide-react";
import { Team } from "@/lib/types";
import { useStore, uid } from "@/lib/store";
import { Avatar, Pill } from "./ui";
export function TeamCard({
  team,
  onJoin,
}: {
  team: Team;
  onJoin: (team: Team) => void;
}) {
  const { state, user, update, openEvent, toast } = useStore();
  const event = state.opportunities.find((e) => e.id === team.eventId);
  const member = team.members.includes(user.id),
    request = [...team.requests].reverse().find((r) => r.userId === user.id),
    owner = team.ownerId === user.id,
    spots = team.size - team.members.length;
  return (
    <article className="team-card">
      <div className="row between">
        <div className="category-icon">
          <UsersRound size={22} />
        </div>
        <Pill tone={spots ? "green" : "neutral"}>
          {spots} {spots === 1 ? "spot" : "spots"} left
        </Pill>
      </div>
      <h2>{team.name}</h2>
      {request && (
        <Pill
          tone={
            request.status === "accepted"
              ? "green"
              : request.status === "declined"
                ? "red"
                : "amber"
          }
        >
          Request {request.status}
        </Pill>
      )}
      <button className="detail-link" onClick={() => openEvent(team.eventId)}>
        {event?.title} <ArrowUpRight size={14} />
      </button>
      <Pill tone="indigo">{team.mix}</Pill>
      <div className="team-members">
        <h3>
          Members · {team.members.length}/{team.size}
        </h3>
        {team.members.map((id) => {
          const u = state.users.find((u) => u.id === id);
          return (
            u && (
              <div className="row" key={id}>
                <Avatar name={u.name} />
                <strong>{u.name}</strong>
                <Pill>{u.campus.replace("BIT ", "")}</Pill>
                {id === team.ownerId && <small className="muted">Lead</small>}
              </div>
            )
          );
        })}
      </div>
      <div>
        <h3>Open roles & skills</h3>
        <div className="badge-row">
          {team.skills.map((s) => (
            <Pill tone="teal" key={s}>
              {s}
            </Pill>
          ))}
        </div>
      </div>
      {owner ? (
        <div className="stack">
          <h3>Incoming requests</h3>
          {team.requests.filter((r) => r.status === "pending").length === 0 && (
            <p className="muted">No pending requests.</p>
          )}
          {team.requests
            .filter((r) => r.status === "pending")
            .map((r) => (
              <div className="request-box stack" key={r.id}>
                <strong>
                  {state.users.find((u) => u.id === r.userId)?.name} · {r.role}
                </strong>
                <p>{r.note}</p>
                <div className="row">
                  {(["accepted", "declined"] as const).map((status) => (
                    <button
                      key={status}
                      disabled={status === "accepted" && spots <= 0}
                      className={
                        "button small " +
                        (status === "accepted" ? "primary" : "secondary")
                      }
                      onClick={() => {
                        update((s) => ({
                          ...s,
                          teams: s.teams.map((t) =>
                            t.id === team.id
                              ? {
                                  ...t,
                                  members:
                                    status === "accepted"
                                      ? [...t.members, r.userId]
                                      : t.members,
                                  requests: t.requests.map((x) =>
                                    x.id === r.id ? { ...x, status } : x,
                                  ),
                                }
                              : t,
                          ),
                          notices: [
                            ...s.notices,
                            {
                              id: uid(),
                              userId: r.userId,
                              text: team.name + " · Request " + status,
                              href: "/dashboard",
                            },
                          ],
                        }));
                        toast("Request " + status);
                      }}
                    >
                      {status === "accepted" ? (
                        <Check size={15} />
                      ) : (
                        <X size={15} />
                      )}{" "}
                      {status === "accepted" ? "Accept" : "Decline"}
                    </button>
                  ))}
                </div>
              </div>
            ))}
        </div>
      ) : (
        <button
          className="button primary"
          disabled={member || request?.status === "pending" || spots <= 0}
          onClick={() => onJoin(team)}
        >
          {member
            ? "You are a member"
            : request?.status === "pending"
              ? "Request pending"
              : spots <= 0
                ? "Team full"
                : "Request to Join"}
        </button>
      )}
    </article>
  );
}
