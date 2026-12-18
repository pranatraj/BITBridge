"use client";
import { useState } from "react";
import {
  ShieldCheck,
  CalendarDays,
  UsersRound,
  CheckCircle2,
  Clock3,
  MapPin,
} from "lucide-react";
import { useStore, uid, matches, formatDate } from "@/lib/store";
import { Opportunity, roles, Role } from "@/lib/types";
import { Avatar, Empty, Modal, Pill } from "@/components/ui";
export default function Admin() {
  const { state, user, now, update, toast, openEvent } = useStore();
  const [reject, setReject] = useState<Opportunity | null>(null);
  const [reason, setReason] = useState("");
  const allowed = user.role === "Admin" || user.role === "TnP Moderator";
  const live = state.opportunities.filter(
      (e) => e.status === "published" && new Date(e.deadline).getTime() > now,
    ),
    pending = state.opportunities.filter((e) => e.status === "pending");
  const approve = (event: Opportunity, pinned: boolean) => {
    update((s) => ({
      ...s,
      opportunities: s.opportunities.map((e) =>
        e.id === event.id
          ? { ...e, status: "published", pinned, verified: "TnP" }
          : e,
      ),
      notices: [
        ...s.notices,
        ...s.users
          .filter((u) => matches(u, event))
          .map((u) => ({
            id: uid(),
            userId: u.id,
            text: "New verified opportunity · " + event.title,
            eventId: event.id,
          })),
        {
          id: uid(),
          userId: event.authorId,
          text: "Your notice was approved · " + event.title,
          eventId: event.id,
        },
      ],
    }));
    toast("Notice approved & published");
  };
  if (!allowed)
    return (
      <div className="page">
        <div className="page-heading">
          <div>
            <h1>Moderation</h1>
            <p>Review notices and manage platform access.</p>
          </div>
        </div>
        <div className="access-panel">
          <div className="category-icon">
            <ShieldCheck size={28} />
          </div>
          <h2>Moderator access required</h2>
          <p>
            Switch to the TnP Moderator or Platform Admin persona to review
            notices.
          </p>
          <button
            className="button primary"
            onClick={() => update((s) => ({ ...s, activeId: "admin" }))}
          >
            Switch to Platform Admin
          </button>
        </div>
      </div>
    );
  const stats = [
    { label: "Active opportunities", value: live.length, icon: CalendarDays },
    {
      label: "Open to Lalpur",
      value: live.filter((e) => e.eligibility !== "Mesra Only").length,
      icon: MapPin,
    },
    {
      label: "Total RSVPs",
      value: Object.values(state.rsvps).flat().length,
      icon: CheckCircle2,
    },
    {
      label: "Hybrid teams formed",
      value: state.teams.filter((t) => {
        const campuses = t.members.map(
          (id) => state.users.find((u) => u.id === id)?.campus,
        );
        return (
          campuses.includes("BIT Mesra") && campuses.includes("BIT Lalpur")
        );
      }).length,
      icon: UsersRound,
    },
    { label: "Pending approvals", value: pending.length, icon: Clock3 },
  ];
  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <ShieldCheck size={15} /> Platform operations
          </div>
          <h1>Moderation panel</h1>
          <p>
            Maintain trusted campus notices and manage publishing permissions.
          </p>
        </div>
        <Pill tone="indigo">{user.role}</Pill>
      </div>
      <div className="stat-grid five">
        {stats.map((s) => (
          <div className="stat" key={s.label}>
            <s.icon size={21} />
            <strong>{s.value}</strong>
            <small>{s.label}</small>
          </div>
        ))}
      </div>
      <section className="panel stack">
        <div className="section-heading">
          <h2>
            Approval queue <span className="count">{pending.length}</span>
          </h2>
          <Pill tone="amber">Pending review</Pill>
        </div>
        {pending.length ? (
          pending.map((e) => (
            <article key={e.id} className="approval stack">
              <div className="badge-row">
                <Pill>{e.category}</Pill>
                <Pill tone="green">{e.eligibility}</Pill>
              </div>
              <h3>{e.title}</h3>
              <p className="muted">
                {e.club} · Submitted by{" "}
                {state.users.find((u) => u.id === e.authorId)?.name}
              </p>
              <p>{e.description}</p>
              <p className="muted">
                {e.venue} · {formatDate(e.date)} · Deadline{" "}
                {formatDate(e.deadline)}
              </p>
              <div className="row wrap">
                <button
                  className="button primary"
                  onClick={() => approve(e, false)}
                >
                  Approve & Verify
                </button>
                <button
                  className="button secondary"
                  onClick={() => approve(e, true)}
                >
                  Approve + Priority Pin
                </button>
                <button
                  className="button danger"
                  onClick={() => {
                    setReject(e);
                    setReason("");
                  }}
                >
                  Reject
                </button>
                <button className="detail-link" onClick={() => openEvent(e.id)}>
                  Review details ↗
                </button>
              </div>
            </article>
          ))
        ) : (
          <Empty text="No pending notices. You're all caught up." />
        )}
      </section>
      {user.role === "Admin" && (
        <section className="panel stack">
          <h2>Role management</h2>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Campus</th>
                  <th>Branch</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {state.users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="row">
                        <Avatar name={u.name} />
                        <span>
                          <strong>{u.name}</strong>
                          <small>{u.email}</small>
                        </span>
                      </div>
                    </td>
                    <td>{u.campus}</td>
                    <td>{u.branch}</td>
                    <td>
                      <select
                        aria-label={"Role for " + u.name}
                        value={u.role}
                        onChange={(e) => {
                          update((s) => ({
                            ...s,
                            users: s.users.map((x) =>
                              x.id === u.id
                                ? { ...x, role: e.target.value as Role }
                                : x,
                            ),
                          }));
                          toast("Role updated");
                        }}
                      >
                        {roles.map((r) => (
                          <option key={r}>{r}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {reject && (
        <Modal title="Reject notice" onClose={() => setReject(null)}>
          <form
            className="modal-body stack"
            onSubmit={(e) => {
              e.preventDefault();
              update((s) => ({
                ...s,
                opportunities: s.opportunities.map((o) =>
                  o.id === reject.id
                    ? { ...o, status: "rejected", rejection: reason }
                    : o,
                ),
                notices: [
                  ...s.notices,
                  {
                    id: uid(),
                    userId: reject.authorId,
                    text: "Notice rejected · " + reason,
                  },
                ],
              }));
              setReject(null);
              toast("Notice rejected");
            }}
          >
            <p>{reject.title}</p>
            <label>
              Reason for rejection
              <textarea
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
              />
            </label>
            <button className="button danger">Reject notice</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
