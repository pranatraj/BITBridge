"use client";
import { useState } from "react";
import { Opportunity } from "@/lib/types";
import {
  CalendarPlus,
  MapPin,
  Clock3,
  Bookmark,
  Check,
  Share2,
  UsersRound,
  Send,
  CalendarDays,
} from "lucide-react";
import { useStore, countdown, formatDate, uid } from "@/lib/store";
import { downloadCalendar, whatsappText } from "@/lib/ics";
import { Modal, Pill, Verification, Avatar } from "./ui";
export function OpportunityDrawer({ id }: { id: string }) {
  const { state, user, now, update, toggle, closeEvent, toast } = useStore();
  const event = state.opportunities.find((e) => e.id === id);
  const [question, setQuestion] = useState("");
  const [replyId, setReplyId] = useState("");
  const [reply, setReply] = useState("");
  if (
    !event ||
    (event.status !== "published" &&
      event.authorId !== user.id &&
      user.role !== "Admin" &&
      user.role !== "TnP Moderator")
  )
    return (
      <Modal title="Opportunity unavailable" onClose={closeEvent}>
        <p className="modal-body">This opportunity could not be found.</p>
      </Modal>
    );
  const saved = (state.saved[user.id] || []).includes(id),
    applied = (state.rsvps[user.id] || []).includes(id),
    traveling = event.travelers.includes(user.id),
    expired = new Date(event.deadline).getTime() <= now;
  const action =
    event.category === "Placements" || event.category === "Internships"
      ? "Mark Applied"
      : "RSVP";
  const name = (id: string) =>
    state.users.find((u) => u.id === id)?.name || "BIT student";
  const canAttend =
    event.status === "published" &&
    !expired &&
    (event.eligibility !== "Mesra Only" || user.campus === "BIT Mesra") &&
    event.branches.includes(user.branch);
  const patch = (fn: (e: Opportunity) => Opportunity) =>
    update((s) => ({
      ...s,
      opportunities: s.opportunities.map((e) => (e.id === id ? fn(e) : e)),
    }));
  return (
    <Modal title="Opportunity details" drawer onClose={closeEvent}>
      <div className="modal-body stack">
        <div className="badge-row">
          <Pill>{event.category}</Pill>
          <Pill>{event.mode}</Pill>
          <Pill tone="green">{event.eligibility}</Pill>
          {event.status === "published" ? (
            <Verification verified={event.verified} />
          ) : (
            <Pill tone="amber">
              {event.status === "pending" ? "Pending Review" : "Rejected"}
            </Pill>
          )}
        </div>
        <h1 className="drawer-title">{event.title}</h1>
        <p className="muted">{event.club}</p>
        <div className="deadline-box">
          <Clock3 size={21} />
          <div>
            <strong>
              {expired
                ? "Registration closed"
                : "Closes in " + countdown(event.deadline, now)}
            </strong>
            <small>{new Date(event.deadline).toLocaleString("en-IN")}</small>
          </div>
        </div>
        <p>{event.description}</p>
        <div className="detail-grid">
          <div>
            <CalendarDays size={18} />
            <span>
              <small>Date & time</small>
              <strong>
                {formatDate(event.date)} ·{" "}
                {new Date(event.date).toLocaleTimeString("en-IN", {
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </strong>
            </span>
          </div>
          <div>
            <MapPin size={18} />
            <span>
              <small>Venue</small>
              <strong>{event.venue}</strong>
            </span>
          </div>
        </div>
        <section>
          <h3>Eligibility</h3>
          <div className="badge-row">
            {event.branches.map((b) => (
              <Pill key={b}>{b}</Pill>
            ))}
          </div>
        </section>
        {event.registration ? (
          <a
            className="button secondary"
            href={event.registration}
            target="_blank"
            rel="noreferrer"
          >
            Open registration link ↗
          </a>
        ) : (
          <a className="button secondary" href="#registration-actions">
            Register on BITBridge ↗
          </a>
        )}
        {event.logistics && (
          <section className="logistics stack">
            <h3>
              <MapPin size={18} /> Commute & logistics
            </h3>
            <p>{event.logistics}</p>
            <div className="row">
              <UsersRound size={18} />
              <strong>
                {event.travelers.length} Lalpur students traveling
              </strong>
            </div>
            <div className="traveler-list">
              {event.travelers.map((t) => (
                <span key={t} title={name(t)}>
                  <Avatar name={name(t)} />
                  {name(t).split(" ")[0]}
                </span>
              ))}
            </div>
            <button
              className={"button " + (traveling ? "secondary" : "primary")}
              onClick={() =>
                patch((e) => ({
                  ...e,
                  travelers: traveling
                    ? e.travelers.filter((x) => x !== user.id)
                    : [...e.travelers, user.id],
                }))
              }
            >
              {traveling
                ? "✓ Traveling with the group"
                : "I'm traveling from Lalpur"}
            </button>
          </section>
        )}
        <div className="action-grid" id="registration-actions">
          <button
            disabled={!canAttend && !applied}
            className="button primary"
            onClick={() => {
              toggle("rsvps", id);
              toast(applied ? "Registration removed" : "Registration recorded");
            }}
          >
            <Check size={17} />
            {applied ? "Undo " + action : action}
          </button>
          <button
            className="button secondary"
            onClick={() => toggle("saved", id)}
          >
            <Bookmark size={17} fill={saved ? "currentColor" : "none"} />
            {saved ? "Saved" : "Save"}
          </button>
          <button
            className="button secondary"
            onClick={() => {
              downloadCalendar(event);
              toast("Calendar file downloaded");
            }}
          >
            <CalendarPlus size={17} /> Add to Calendar (.ics)
          </button>
          <button
            className="button secondary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(whatsappText(event));
                toast("WhatsApp summary copied");
              } catch {
                toast("Clipboard unavailable");
              }
            }}
          >
            <Share2 size={17} /> Share to WhatsApp
          </button>
        </div>
        <section className="stack qa">
          <h2>
            Questions & answers{" "}
            <span className="muted">({event.questions.length})</span>
          </h2>
          {event.questions.map((q) => (
            <div className="question" key={q.id}>
              <div className="row">
                <Avatar name={name(q.userId)} />
                <strong>{name(q.userId)}</strong>
              </div>
              <p>{q.text}</p>
              {q.replies.map((r) => (
                <div className="reply" key={r.id}>
                  <div className="row">
                    <Avatar name={name(r.userId)} />
                    <strong>{name(r.userId)}</strong>
                    {r.official && <Pill tone="indigo">Official Answer</Pill>}
                  </div>
                  <p>{r.text}</p>
                </div>
              ))}
              <button
                className="detail-link"
                onClick={() => {
                  setReplyId(replyId === q.id ? "" : q.id);
                  setReply("");
                }}
              >
                Reply
              </button>
              {replyId === q.id && (
                <form
                  className="row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!reply.trim()) return;
                    const r = {
                      id: uid(),
                      userId: user.id,
                      text: reply.trim(),
                      official: user.role !== "Student",
                    };
                    update((s) => ({
                      ...s,
                      opportunities: s.opportunities.map((o) =>
                        o.id === id
                          ? {
                              ...o,
                              questions: o.questions.map((x) =>
                                x.id === q.id
                                  ? { ...x, replies: [...x.replies, r] }
                                  : x,
                              ),
                            }
                          : o,
                      ),
                      notices: [
                        ...s.notices,
                        {
                          id: uid(),
                          userId: q.userId,
                          text: user.name + " replied to your question",
                          eventId: id,
                        },
                      ],
                    }));
                    setReply("");
                    setReplyId("");
                  }}
                >
                  <input
                    required
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Write a reply"
                  />
                  <button className="button primary" aria-label="Send reply">
                    <Send size={16} />
                  </button>
                </form>
              )}
            </div>
          ))}
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!question.trim()) return;
              patch((o) => ({
                ...o,
                questions: [
                  ...o.questions,
                  {
                    id: uid(),
                    userId: user.id,
                    text: question.trim(),
                    official: false,
                    replies: [],
                  },
                ],
              }));
              setQuestion("");
              toast("Question posted");
            }}
          >
            <textarea
              required
              rows={3}
              placeholder="Ask about eligibility, logistics or registration…"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <button className="button primary">
              <Send size={16} /> Post question
            </button>
          </form>
        </section>
      </div>
    </Modal>
  );
}
