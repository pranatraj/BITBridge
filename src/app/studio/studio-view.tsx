"use client";
import { useState } from "react";
import { Sparkles, FileText, Upload, ShieldCheck, PenLine } from "lucide-react";
import { useStore, uid, matches, useDemoDraft } from "@/lib/store";
import { Draft, emptyDraft, parseNotice, sampleNotice } from "@/lib/parser";
import {
  categories,
  modes,
  eligibilities,
  branches,
  Opportunity,
} from "@/lib/types";
import { Pill, Toggle } from "@/components/ui";
export default function Studio() {
  const { user, state, update, toast } = useStore();
  const [raw, setRaw] = useDemoDraft("notice-raw", "");
  const [fileName, setFileName] = useDemoDraft("notice-file", "");
  const [draft, setDraft] = useDemoDraft<Draft>("notice-form", emptyDraft());
  const [extracted, setExtracted] = useDemoDraft("notice-extracted", false);
  const [error, setError] = useState("");
  const patch = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));
  if (user.role === "Student")
    return (
      <div className="page">
        <div className="page-heading">
          <div>
            <h1>Publish studio</h1>
            <p>Turn campus notices into structured opportunities.</p>
          </div>
        </div>
        <div className="access-panel">
          <div className="category-icon">
            <ShieldCheck size={28} />
          </div>
          <h2>Publishing requires a verified role</h2>
          <p>
            Switch to a Club / CR Lead, TnP Moderator or Admin to publish
            notices.
          </p>
          <button
            className="button primary"
            onClick={() => update((s) => ({ ...s, activeId: "rohan" }))}
          >
            Switch to Club Lead
          </button>
        </div>
      </div>
    );
  const canPublish = user.role !== "Club Lead";
  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <PenLine size={15} /> Campus publishing
          </div>
          <h1>Publish studio</h1>
          <p>Convert a messy broadcast into a clear, verified campus notice.</p>
        </div>
        <Pill tone="indigo">{user.role}</Pill>
      </div>
      <section className="parser-panel">
        <div className="row">
          <div className="category-icon">
            <Sparkles size={23} />
          </div>
          <div>
            <h2>WhatsApp / Poster-to-Post</h2>
            <p className="muted">
              Extract structured fields from a notice in seconds.
            </p>
          </div>
        </div>
        <div className="row wrap">
          <button
            className="button secondary small"
            onClick={() => {
              setRaw(sampleNotice(1));
              setExtracted(false);
            }}
          >
            <FileText size={16} /> Load sample hackathon notice
          </button>
          <button
            className="button secondary small"
            onClick={() => {
              setRaw(sampleNotice(2));
              setExtracted(false);
            }}
          >
            <FileText size={16} /> Load sample TnP internship
          </button>
        </div>
        <textarea
          rows={7}
          value={raw}
          onChange={(e) => {
            setRaw(e.target.value);
            setExtracted(false);
          }}
          placeholder="Paste a raw WhatsApp announcement here…"
        />
        <div className="row wrap">
          <label className="button secondary upload">
            <Upload size={17} />
            {fileName || "Upload poster / text file"}
            <input
              type="file"
              accept="image/*,.txt,.md,.csv,.pdf"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setFileName(f.name);
                const text =
                  /text|csv/.test(f.type) || /\.(txt|md|csv)$/i.test(f.name)
                    ? await f.text()
                    : f.name.replace(/\.[^.]+$/, "").replace(/[_-]/g, " ");
                setRaw((r) => (r ? r + "\n" + text : text));
                setExtracted(false);
              }}
            />
          </label>
          <button
            className="button primary"
            disabled={!raw.trim()}
            onClick={() => {
              setDraft(parseNotice(raw));
              setExtracted(true);
              toast("Fields extracted. Review before submitting.");
            }}
          >
            <Sparkles size={17} /> Auto-Extract Fields
          </button>
          {extracted && <Pill tone="green">Extraction complete</Pill>}
        </div>
      </section>
      <form
        className="panel stack"
        onSubmit={(e) => {
          e.preventDefault();
          if (new Date(draft.deadline) >= new Date(draft.date)) {
            setError("Registration deadline must be before the event date.");
            return;
          }
          if (draft.registration && !/^https?:\/\//i.test(draft.registration)) {
            setError("Use an HTTP or HTTPS registration link.");
            return;
          }
          if (!draft.branches.length) {
            setError("Select at least one eligible branch.");
            return;
          }
          const event: Opportunity = {
            ...draft,
            id: uid(),
            date: new Date(draft.date).toISOString(),
            deadline: new Date(draft.deadline).toISOString(),
            status: canPublish ? "published" : "pending",
            verified: canPublish ? "TnP" : "Club Lead",
            pinned: canPublish && draft.pinned,
            authorId: user.id,
            travelers: [],
            questions: [],
          };
          update((s) => ({
            ...s,
            opportunities: [event, ...s.opportunities],
            notices: canPublish
              ? [
                  ...s.notices,
                  ...s.users
                    .filter((u) => matches(u, event))
                    .map((u) => ({
                      id: uid(),
                      userId: u.id,
                      text: "New verified opportunity · " + event.title,
                      eventId: event.id,
                    })),
                ]
              : s.notices,
          }));
          setDraft(emptyDraft());
          setRaw("");
          setFileName("");
          setExtracted(false);
          setError("");
          toast(
            canPublish
              ? "Opportunity published"
              : "Notice submitted for approval",
          );
        }}
      >
        <div className="section-heading">
          <h2>Structured notice</h2>
          {extracted && <Pill tone="amber">Review extracted fields</Pill>}
        </div>
        <div className="form-grid">
          <label>
            Title {extracted && <Pill tone="green">Extracted</Pill>}
            <input
              required
              value={draft.title}
              onChange={(e) => patch("title", e.target.value)}
            />
          </label>
          <label>
            Organiser{" "}
            {extracted && (
              <Pill
                tone={/organis[ez]er:|club:|by:/i.test(raw) ? "green" : "amber"}
              >
                {/organis[ez]er:|club:|by:/i.test(raw)
                  ? "High confidence"
                  : "Review"}
              </Pill>
            )}
            <input
              required
              value={draft.club}
              onChange={(e) => patch("club", e.target.value)}
            />
          </label>
          <label>
            Category {extracted && <Pill tone="indigo">Keyword inference</Pill>}
            <select
              value={draft.category}
              onChange={(e) =>
                patch("category", e.target.value as Draft["category"])
              }
            >
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Campus / mode
            <select
              value={draft.mode}
              onChange={(e) => patch("mode", e.target.value as Draft["mode"])}
            >
              {modes.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <label>
            Eligibility{" "}
            {extracted && <Pill tone="indigo">Keyword inference</Pill>}
            <select
              value={draft.eligibility}
              onChange={(e) =>
                patch("eligibility", e.target.value as Draft["eligibility"])
              }
            >
              {eligibilities.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Venue
            <input
              required
              value={draft.venue}
              onChange={(e) => patch("venue", e.target.value)}
            />
          </label>
          <label>
            Event date and time{" "}
            {extracted && (
              <Pill tone={/date:|when:/i.test(raw) ? "green" : "amber"}>
                {/date:|when:/i.test(raw) ? "High confidence" : "Review"}
              </Pill>
            )}
            <input
              required
              type="datetime-local"
              value={draft.date}
              onChange={(e) => patch("date", e.target.value)}
            />
          </label>
          <label>
            Registration deadline{" "}
            {extracted && (
              <Pill
                tone={
                  /deadline:|last date:|register by:/i.test(raw)
                    ? "green"
                    : "amber"
                }
              >
                {/deadline:|last date:|register by:/i.test(raw)
                  ? "High confidence"
                  : "Review"}
              </Pill>
            )}
            <input
              required
              type="datetime-local"
              value={draft.deadline}
              onChange={(e) => patch("deadline", e.target.value)}
            />
          </label>
          <label>
            Registration URL
            <input
              type="url"
              value={draft.registration}
              onChange={(e) => patch("registration", e.target.value)}
              placeholder="https://…"
            />
          </label>
          <label>
            Tags (comma separated)
            <input
              value={draft.tags.join(",")}
              onChange={(e) => patch("tags", e.target.value.split(","))}
            />
          </label>
        </div>
        <label>Eligible branches</label>
        <div className="badge-row">
          {branches.map((b) => (
            <button
              type="button"
              key={b}
              className={
                "button filter-pill " +
                (draft.branches.includes(b) ? "chosen" : "")
              }
              onClick={() =>
                patch(
                  "branches",
                  draft.branches.includes(b)
                    ? draft.branches.filter((x) => x !== b)
                    : [...draft.branches, b],
                )
              }
            >
              {b}
            </button>
          ))}
        </div>
        <label>
          Description
          <textarea
            required
            rows={4}
            value={draft.description}
            onChange={(e) => patch("description", e.target.value)}
          />
        </label>
        <label>
          Commute / reporting details
          <textarea
            rows={2}
            value={draft.logistics}
            onChange={(e) => patch("logistics", e.target.value)}
          />
        </label>
        {canPublish && (
          <Toggle
            checked={draft.pinned}
            label="Priority Pin"
            onChange={() => patch("pinned", !draft.pinned)}
          />
        )}
        <div className="row between wrap">
          <Pill tone={canPublish ? "green" : "amber"}>
            {canPublish
              ? "Publishes immediately · Verified"
              : "Pending review by moderation team"}
          </Pill>
          <button className="button primary">
            {canPublish ? "Publish verified notice" : "Submit for approval"}
          </button>
        </div>
        {error && <p className="error">{error}</p>}
      </form>
      <section className="panel stack">
        <h2>My submissions</h2>
        {state.opportunities
          .filter((e) => e.authorId === user.id)
          .map((e) => (
            <div className="row between" key={e.id}>
              <strong>{e.title}</strong>
              <Pill
                tone={
                  e.status === "published"
                    ? "green"
                    : e.status === "pending"
                      ? "amber"
                      : "red"
                }
              >
                {e.status}
                {e.rejection ? " · " + e.rejection : ""}
              </Pill>
            </div>
          ))}
      </section>
    </div>
  );
}
