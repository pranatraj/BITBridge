"use client";
import { useState } from "react";
import { Team, JoinRequest } from "@/lib/types";
import { active, recruiting, useStore, uid } from "@/lib/store";
import {
  Avatar,
  Button,
  Card,
  Confirm,
  Modal,
  Pick,
  Pill,
  Textarea,
} from "./ui";
export function TeamCard({ team: t }: { team: Team }) {
  const { state, user, update, toast, openEvent, now } = useStore();
  const [join, set] = useState(false),
    [role, setRole] = useState(t.skills[0] || "Contributor");
  const owner = user.id === t.ownerId,
    member = t.members.includes(user.id),
    spots = t.size - t.members.length;
  const event = state.opportunities.find((e) => e.id === t.eventId);
  const request = t.requests.findLast((r) => r.userId === user.id);
  const available = event && active(event, now) && recruiting(t, now);
  const person = (id: string) => state.users.find((u) => u.id === id)!;
  function change(patch: Partial<Team>, message: string, to?: string) {
    update((s) => ({
      ...s,
      teams: s.teams.map((team) =>
        team.id === t.id ? { ...team, ...patch } : team,
      ),
      notices: to
        ? [
            {
              id: uid(),
              teamId: t.id,
              userId: to,
              text: t.name + " · " + message,
            },
            ...s.notices,
          ]
        : s.notices,
    }));
    toast(message);
  }
  function decide(r: JoinRequest, status: "accepted" | "declined") {
    change(
      {
        members: status === "accepted" ? [...t.members, r.userId] : t.members,
        requests: t.requests.map((item) =>
          item.id === r.id ? { ...item, status } : item,
        ),
      },
      "Request " + status,
      r.userId,
    );
  }
  return (
    <Card className="relative border-t-[3px] border-t-blue-600">
      <div className="flex flex-wrap items-center gap-2.5 justify-between">
        <Pill tone="blue">{t.mix}</Pill>
        <Pill tone={available ? "green" : ""}>
          {available ? spots + " open" : "Closed"}
        </Pill>
      </div>
      <h3>{t.name}</h3>
      <Button
        className="h-auto whitespace-normal text-left justify-start p-0"
        variant="link"
        onClick={() => openEvent(t.eventId)}
      >
        {event?.title}
      </Button>
      {t.pitch}
      <div className="flex flex-wrap items-center gap-2.5">
        {t.skills.map((s) => (
          <Pill key={s}>{s}</Pill>
        ))}
      </div>
      <strong>
        Members · {t.members.length}/{t.size}
      </strong>
      {t.members.map((id) => (
        <div key={id} className="flex flex-wrap items-center gap-2.5">
          <Avatar name={person(id).name} />
          {person(id).name}
          <Pill>{person(id).campus}</Pill>
          {owner && id !== user.id && (
            <Confirm
              title={"Remove " + person(id).name + "?"}
              action={() =>
                change(
                  {
                    members: t.members.filter((x) => x !== id),
                    requests: t.requests.filter((r) => r.userId !== id),
                  },
                  "Membership ended",
                  id,
                )
              }
            >
              <Button variant="ghost" size="sm">
                Remove member
              </Button>
            </Confirm>
          )}
        </div>
      ))}
      {t.until && (
        <small>
          Recruiting until {new Date(t.until).toLocaleString("en-IN")}
        </small>
      )}
      {owner ? (
        <>
          <Button
            variant="outline"
            disabled={!event || !active(event, now)}
            onClick={() =>
              change(
                t.closed || Date.parse(t.until || "") <= now
                  ? { closed: false, until: event?.deadline }
                  : { closed: true },
                "Recruitment updated",
              )
            }
          >
            {t.closed || Date.parse(t.until || "") <= now ? "Reopen" : "Close"}{" "}
            recruitment
          </Button>
          {t.requests
            .filter((r) => r.status === "pending")
            .map((r) => (
              <div
                className="flex min-w-0 flex-col gap-4 border-t pt-3 border-border"
                key={r.id}
              >
                <strong>
                  {person(r.userId).name} · {r.role}
                </strong>
                {r.note}
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    disabled={!available}
                    onClick={() => decide(r, "accepted")}
                  >
                    Accept
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => decide(r, "declined")}
                  >
                    Decline
                  </Button>
                </div>
              </div>
            ))}
        </>
      ) : member ? (
        <Pill tone="green">Member</Pill>
      ) : request?.status === "pending" ? (
        <div className="flex flex-wrap items-center gap-2.5">
          <Pill tone="blue">Request Pending</Pill>
          <Button
            variant="outline"
            onClick={() =>
              change(
                { requests: t.requests.filter((r) => r.id !== request.id) },
                user.name + " withdrew their request",
                t.ownerId,
              )
            }
          >
            Withdraw
          </Button>
        </div>
      ) : (
        <>
          {request && <small>Request {request.status}</small>}
          <Button disabled={!available} onClick={() => set(true)}>
            Request to Join
          </Button>
        </>
      )}
      {join && (
        <Modal title={"Join " + t.name} onClose={() => set(false)}>
          <form
            className="flex min-w-0 flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const note = String(new FormData(e.currentTarget).get("pitch"));
              change(
                {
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
                },
                user.name + " requested to join",
                t.ownerId,
              );
              set(false);
            }}
          >
            <Pick
              label="Role"
              value={role}
              options={t.skills.length ? t.skills : ["Contributor"]}
              onChange={setRole}
            />
            <Textarea required name="pitch" placeholder="Your pitch" />
            <Button disabled={!available}>Send request</Button>
          </form>
        </Modal>
      )}
    </Card>
  );
}
