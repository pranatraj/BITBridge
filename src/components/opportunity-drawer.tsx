"use client";
import { useState } from "react";
import { Stamps } from "./opportunity-card";
import { toast as notify } from "sonner";
import { Opportunity, Reply } from "@/lib/types";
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
import { Modal, Pill, Pick, Button, Input, Textarea, Avatar } from "./ui";
export function OpportunityDrawer({ id }: { id: string }) {
  const { state, user, now, update, toggle, closeEvent, toast } = useStore();
  const event = state.opportunities.find((e) => e.id === id);
  const [question, setQuestion] = useState("");
  const [replyId, setReplyId] = useState("");
  const [reply, setReply] = useState("");
  const rides = ["College Bus / Shuttle", "Cab Split", "Bike / Carpool"],
    slots = ["07:00", "08:00", "09:00", "12:00", "14:00", "16:00"];
  const [ride, setRide] = useState(rides[0]),
    [slot, setSlot] = useState(slots[1]);
  if (
    !event ||
    (event.status !== "published" &&
      event.authorId !== user.id &&
      user.role !== "Admin" &&
      user.role !== "TnP Moderator")
  )
    return (
      <Modal title="Opportunity unavailable" onClose={closeEvent}>
        <p>This opportunity could not be found.</p>
      </Modal>
    );
  const saved = (state.saved[user.id] || []).includes(id),
    applied = (state.rsvps[user.id] || []).includes(id),
    traveling = event.travelers.includes(user.id),
    expired = event.archived || new Date(event.deadline).getTime() <= now;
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
  function helpful(qid: string, post: Reply) {
    const votes = post.votes || [],
      voted = votes.includes(user.id);
    const next = voted
      ? votes.filter((v) => v !== user.id)
      : [...votes, user.id];
    return (
      <Button
        variant={voted ? "secondary" : "ghost"}
        size="sm"
        aria-pressed={voted}
        onClick={() =>
          patch((e) => ({
            ...e,
            questions: e.questions.map((q) =>
              q.id !== qid
                ? q
                : q.id === post.id
                  ? { ...q, votes: next }
                  : {
                      ...q,
                      replies: q.replies.map((r) =>
                        r.id === post.id ? { ...r, votes: next } : r,
                      ),
                    },
            ),
          }))
        }
      >
        Helpful · {votes.length}
      </Button>
    );
  }
  return (
    <Modal title="Opportunity details" drawer onClose={closeEvent}>
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <Pill>{event.category}</Pill>
          <Pill>{event.mode}</Pill>

          {event.status === "published" ? (
            <Stamps event={event} />
          ) : (
            <Pill tone="amber">
              {event.status === "pending" ? "Pending Review" : "Rejected"}
            </Pill>
          )}
        </div>
        <h1>{event.title}</h1>
        <p className="text-muted-foreground">{event.club}</p>
        <div className="flex items-center gap-2.5 rounded-lg border bg-red-50 p-3.5 text-red-800 border-border">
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
        <div className="flex min-w-0 flex-col gap-4 [&>div]:flex [&>div]:items-center [&>div]:gap-2.5">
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
          <div className="flex flex-wrap items-center gap-2.5">
            {event.branches.map((b) => (
              <Pill key={b}>{b}</Pill>
            ))}
          </div>
        </section>
        {event.registration && (
          <Button asChild variant="outline">
            <a href={event.registration} target="_blank" rel="noreferrer">
              Open registration ↗
            </a>
          </Button>
        )}
        <p>
          {Object.values(state.rsvps).filter((ids) => ids.includes(id)).length}{" "}
          registered
        </p>
        <div
          className="flex flex-wrap items-center gap-2.5"
          id="registration-actions"
        >
          <Button
            disabled={!canAttend && !applied}

            onClick={() => {
              toggle("rsvps", id);
              toast(applied ? "Registration removed" : "Registration recorded");
            }}
          >
            <Check size={17} />
            {applied ? "Undo " + action : action}
          </Button>
          <Button variant="outline" onClick={() => toggle("saved", id)}>
            <Bookmark size={17} fill={saved ? "currentColor" : "none"} />
            {saved ? "Saved" : "Save"}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              downloadCalendar(event);
              toast("Calendar file downloaded");
            }}
          >
            <CalendarPlus size={17} /> Add to Calendar (.ics)
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(whatsappText(event));
                notify.success("WhatsApp summary copied", {
                  description: whatsappText(event),
                });
              } catch {
                notify.error("Clipboard unavailable");
              }
            }}
          >
            <Share2 size={17} /> Share to WhatsApp
          </Button>
        </div>
        {!event.mode.startsWith("Online") && (
          <section className="flex min-w-0 flex-col gap-4 bg-teal-50 p-4 rounded-lg">
            <h3>Commute & logistics</h3>
            <p>
              {event.logistics || "Report at the main gate"} ·{" "}
              {event.mode.startsWith("Mesra")
                ? "~35 min from Lalpur"
                : "~10 min from Lalpur Chowk"}
            </p>
            {!traveling && (
              <div className="flex flex-wrap items-center gap-2.5">
                <Pick
                  label="Commute preference"
                  options={rides}
                  value={ride}
                  onChange={setRide}
                />
                <Pick
                  label="Departure"
                  options={slots}
                  value={slot}
                  onChange={setSlot}
                />
              </div>
            )}
            <Button
              disabled={expired && !traveling}
              onClick={() =>
                patch((e) => ({
                  ...e,
                  travelers: traveling
                    ? e.travelers.filter((t) => t !== user.id)
                    : [...e.travelers, user.id],
                  rides: {
                    ...e.rides,
                    [user.id]: traveling ? "" : ride + " · " + slot,
                  },
                }))
              }
            >
              {traveling ? "Leave travel group" : "I'm traveling from Lalpur"}
            </Button>
            <strong className="flex flex-wrap items-center gap-2.5">
              <UsersRound />
              {event.travelers.length} traveling from Lalpur
            </strong>
            <div className="max-h-44 overflow-auto">
              {[...event.travelers].reverse().map((t) => {
                const u = state.users.find((u) => u.id === t);
                return (
                  <div className="py-2 border-b border-border" key={t}>
                    {name(t)} · {u?.campus} · @{u?.email.split("@")[0]}
                    <small>
                      {event.rides?.[t] || "College Bus / Shuttle · 08:00"}
                    </small>
                  </div>
                );
              })}
            </div>
          </section>
        )}
        <section className="flex min-w-0 flex-col gap-4">
          <h2>
            Questions & answers{" "}
            <span className="text-muted-foreground">
              ({event.questions.length})
            </span>
          </h2>
          {event.questions.map((q) => (
            <div
              className="flex w-full flex-col items-start gap-2.5 rounded-lg border p-3.5 border-border"
              key={q.id}
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <Avatar name={name(q.userId)} />
                <strong>{name(q.userId)}</strong>
              </div>
              <p>{q.text}</p>
              {helpful(q.id, q)}
              {q.replies.map((r) => (
                <div
                  className="flex w-full flex-col gap-4 border-l-[3px] border-teal-600 bg-teal-50/50 p-2.5"
                  key={r.id}
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Avatar name={name(r.userId)} />
                    <strong>{name(r.userId)}</strong>
                    {r.official && <Pill tone="indigo">Official Answer</Pill>}
                  </div>
                  <p>{r.text}</p>
                  {helpful(q.id, r)}
                </div>
              ))}
              <Button
                variant="link"
                onClick={() => {
                  setReplyId(replyId === q.id ? "" : q.id);
                  setReply("");
                }}
              >
                Reply
              </Button>
              {replyId === q.id && (
                <form
                  className="flex flex-wrap items-center gap-2.5"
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
                  <Input
                    required
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder="Write a reply"
                  />
                  <Button aria-label="Send reply">
                    <Send size={16} />
                  </Button>
                </form>
              )}
            </div>
          ))}
          <form
            className="flex min-w-0 flex-col gap-4"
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
            <Textarea
              required
              rows={3}
              placeholder="Ask about eligibility, logistics or registration…"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <Button>
              <Send size={16} /> Post question
            </Button>
          </form>
        </section>
      </div>
    </Modal>
  );
}
