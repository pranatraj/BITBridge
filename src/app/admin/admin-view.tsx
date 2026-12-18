"use client";
import { useState } from "react";
import { format } from "date-fns";
import {
  active,
  useStore,
  uid,
  hybrid,
  publishAlerts,
  formatDate,
} from "@/lib/store";
import { Opportunity, roles } from "@/lib/types";
import {
  Button,
  Card,
  Confirm,
  Input,
  Modal,
  Pick,
  Pill,
  Sections,
  Toggle,
  Textarea,
  Empty,
} from "@/components/ui";
import {
  Table,
  TableHead,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { Editor } from "@/components/editor";
import { OpportunityCard } from "@/components/opportunity-card";
function Edit({
  event,
  save,
}: {
  event: Opportunity;
  save: (e: Opportunity) => void;
}) {
  const [draft, set] = useState({
    ...event,
    date: format(event.date, "yyyy-MM-dd'T'HH:mm"),
    deadline: format(event.deadline, "yyyy-MM-dd'T'HH:mm"),
  });
  return (
    <Editor
      pin
      draft={draft}
      set={(v) => set({ ...event, ...v })}
      label="Save changes"
      submit={(v) => save({ ...event, ...v })}
    />
  );
}
export default function Admin() {
  const { state, user, now, update, toast, pref } = useStore();
  const [dialog, set] = useState(""),
    [id, select] = useState("");
  const admin = user.role === "Admin";
  if (!admin && user.role !== "TnP Moderator")
    return (
      <Card data-tour="admin-table">
        <h1>Moderation</h1>Access requires a faculty moderator or administrator.
        <Button
          onClick={() =>
            update((s) => ({
              ...s,
              activeId:
                s.users.find((u) => u.role === "Admin")?.id ||
                s.users.find((u) => u.role === "TnP Moderator")?.id ||
                s.activeId,
            }))
          }
        >
          Switch to Platform Admin
        </Button>
      </Card>
    );
  const tabs = [
    "Approval Queue",
    "Manage All Opportunities",
    ...(admin ? ["Roles & Access Control"] : []),
  ];
  const index = Math.max(0, tabs.indexOf(String(state.preferences.adminTab)));
  const searchKey = "adminSearch" + index,
    query = String(state.preferences[searchKey] || "").toLowerCase();
  const live = state.opportunities.filter((e) => active(e, now)),
    pending = state.opportunities.filter((e) => e.status === "pending");
  const posts =
    index === 0
      ? pending
      : state.opportunities.filter(
          (e) =>
            e.status === "published" &&
            (e.title + " " + e.club).toLowerCase().includes(query),
        );
  const users = state.users.filter((u) =>
    (u.name + " " + u.email + " " + u.role).toLowerCase().includes(query),
  );
  const event = state.opportunities.find((e) => e.id === id);
  function show(title: string, e: Opportunity) {
    select(e.id);
    set(title);
  }
  function change(e: Opportunity, patch: Partial<Opportunity>) {
    const next = { ...e, ...patch };
    update((s) => ({
      ...s,
      opportunities: s.opportunities.map((o) => (o.id === e.id ? next : o)),
      notices: [
        ...(patch.status === "published" && e.status !== "published"
          ? publishAlerts(s, next)
          : []),
        ...(patch.status && e.status === "pending"
          ? [
              {
                id: uid(),
                userId: e.authorId,
                text: e.title + " · " + (next.rejection || next.status),
                eventId: e.id,
              },
            ]
          : []),
        ...s.notices,
      ],
    }));
    set("");
    toast("Notice updated");
  }
  function remove(id: string) {
    const clean = (lists: Record<string, string[]>) =>
      Object.fromEntries(
        Object.entries(lists).map(([key, ids]) => [
          key,
          ids.filter((x) => x !== id),
        ]),
      );
    update((s) => ({
      ...s,
      opportunities: s.opportunities.filter((e) => e.id !== id),
      teams: s.teams.filter((t) => t.eventId !== id),
      saved: clean(s.saved),
      rsvps: clean(s.rsvps),
      notices: s.notices.filter(
        (n) =>
          n.eventId !== id &&
          !s.teams.some((t) => t.eventId === id && t.id === n.teamId),
      ),
      preferences: { ...s.preferences, teamEvent: "All", teamFocus: "" },
    }));
    toast("Deleted");
  }
  function actions(e: Opportunity) {
    return (
      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          size="sm"
          onClick={() =>
            change(e, { status: "published", verified: "TnP", pinned: false })
          }
        >
          Approve & Verify
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            change(e, { status: "published", verified: "TnP", pinned: true })
          }
        >
          Approve + Priority Pin
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => show("Reject with Reason", e)}
        >
          Reject
        </Button>
      </div>
    );
  }
  return (
    <div className="flex min-w-0 flex-col gap-5 md:gap-6">
      <h1>Moderation</h1>
      <div data-tour="admin-kpis" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          live.length,
          live.filter((e) => e.eligibility !== "Mesra Only").length,
          Object.values(state.rsvps).flat().length,
          state.teams.filter((t) => hybrid(t, state)).length,
          pending.length,
        ].map((n, i) => (
          <Card
            key={i}
            className={
              [
                "border-t-[3px] border-t-red-700",
                "border-t-[3px] border-t-teal-600",
                "border-t-[3px] border-t-red-700",
                "border-t-[3px] border-t-blue-600",
                "border-t-[3px] border-t-red-700",
              ][i]
            }
          >
            <h1>{n}</h1>
            {
              [
                "Active notices",
                "Open to Lalpur",
                "Total RSVPs",
                "Hybrid teams formed",
                "Pending queue",
              ][i]
            }
          </Card>
        ))}
      </div>
      <div data-tour="admin-tabs">
        <Sections
          items={tabs}
          value={tabs[index]}
          change={(v) => pref("adminTab", v)}
        />
      </div>
      {index !== 0 && (
        <Input
          type="search"
          placeholder={index === 2 ? "Search users" : "Search posts"}
          value={String(state.preferences[searchKey] || "")}
          onChange={(e) => pref(searchKey, e.target.value)}
        />
      )}
      <Card data-tour="admin-table">
        <Table>
          <TableHeader>
            <TableRow>
              {(index === 2
                ? ["User", "Campus", "Role", "Club verification"]
                : ["Notice", "Status", "Actions"]
              ).map((x) => (
                <TableHead key={x}>{x}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {index === 2
              ? users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      {u.name}
                      <small>{u.email}</small>
                    </TableCell>
                    <TableCell>{u.campus}</TableCell>
                    <TableCell>
                      <Pick
                        label={"Role for " + u.name}
                        options={roles}
                        labels={{ Admin: "Platform Admin" }}
                        value={u.role}
                        onChange={(role) => {
                          if (
                            u.role === "Admin" &&
                            role !== "Admin" &&
                            state.users.filter(
                              (person) => person.role === "Admin",
                            ).length === 1
                          ) {
                            toast("Assign another admin first");
                            return;
                          }
                          update((s) => ({
                            ...s,
                            users: s.users.map((x) =>
                              x.id === u.id ? { ...x, role } : x,
                            ),
                          }));
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      {u.role === "Club Lead" && (
                        <Toggle
                          label="Verified club"
                          checked={u.clubVerified !== false}
                          onChange={() =>
                            update((s) => ({
                              ...s,
                              users: s.users.map((x) =>
                                x.id === u.id
                                  ? {
                                      ...x,
                                      clubVerified: x.clubVerified === false,
                                    }
                                  : x,
                              ),
                            }))
                          }
                        />
                      )}
                    </TableCell>
                  </TableRow>
                ))
              : posts.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="whitespace-normal min-w-48">
                      {e.title}
                      <small>{e.club}</small>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <Pill className="whitespace-nowrap">
                        {!index
                          ? "Pending"
                          : e.archived
                            ? "Archived"
                            : active(e, now)
                              ? "Live"
                              : "Expired"}
                      </Pill>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-2.5 min-w-56">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => show("Preview", e)}
                        >
                          Preview
                        </Button>
                        {!index ? (
                          actions(e)
                        ) : (
                          <>
                            <Button
                              size="sm"
                              onClick={() => show("Edit Post", e)}
                            >
                              Edit Post
                            </Button>
                            <Toggle
                              label="Priority pin"
                              checked={e.pinned}
                              onChange={() => change(e, { pinned: !e.pinned })}
                            />
                            <Toggle
                              label="Verified"
                              checked={!e.unverified}
                              onChange={() =>
                                change(e, { unverified: !e.unverified })
                              }
                            />
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                change(e, { archived: !e.archived })
                              }
                            >
                              {e.archived ? "Restore" : "Archive"}
                            </Button>
                            <Confirm
                              title={"Delete " + e.title + " and linked teams?"}
                              action={() => remove(e.id)}
                            >
                              <Button size="sm" variant="destructive">
                                Delete
                              </Button>
                            </Confirm>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
        {!(index === 2 ? users : posts).length && <Empty text="No entries" />}
      </Card>
      {dialog && event && (
        <Modal title={dialog} onClose={() => set("")}>
          {dialog === "Edit Post" ? (
            <Edit event={event} save={(v) => change(event, v)} />
          ) : dialog === "Preview" ? (
            <>
              <OpportunityCard preview event={event} />
              {event.description}
              <p>
                {event.mode} · {event.branches.join(", ")} · Deadline{" "}
                {formatDate(event.deadline)}
              </p>
              {event.logistics}
              {event.registration}
              {!index && actions(event)}
            </>
          ) : (
            <form
              className="flex min-w-0 flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                change(event, {
                  status: "rejected",
                  rejection: String(
                    new FormData(e.currentTarget).get("reason"),
                  ),
                });
              }}
            >
              <Textarea name="reason" required placeholder="Reason" />
              <Button variant="destructive">Reject notice</Button>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
