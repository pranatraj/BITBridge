"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Sparkles } from "lucide-react";
import { uid, useStore, useDemoDraft, publishAlerts } from "@/lib/store";
import {
  noticeDates,
  emptyDraft,
  sampleNotice,
  parseNotice,
  Draft,
} from "@/lib/parser";
import { Opportunity } from "@/lib/types";
import { Button, Card, Input, Textarea, Pill } from "@/components/ui";
import { Editor } from "@/components/editor";
import { OpportunityCard } from "@/components/opportunity-card";
export default function Studio() {
  const { state, user, update, toast } = useStore();
  const [raw, set] = useDemoDraft("notice-raw", ""),
    [draft, edit] = useDemoDraft("notice-form", emptyDraft()),
    [parsed, flag] = useDemoDraft("notice-extracted", false);
  const [image, preview] = useState("");
  useEffect(
    () => () => {
      if (image) URL.revokeObjectURL(image);
    },
    [image],
  );
  if (user.role === "Student")
    return (
      <Card>
        <h1>Publish Studio</h1>Use a publishing persona to submit notices.
        <Button
          onClick={() =>
            update((s) => ({
              ...s,
              activeId:
                s.users.find((u) => u.role === "Club Lead")?.id ||
                s.users.find((u) => u.role === "TnP Moderator")?.id ||
                s.users.find((u) => u.role === "Admin")?.id ||
                s.activeId,
            }))
          }
        >
          {state.users.some((u) => u.role === "Club Lead")
            ? "Switch to Club Lead Demo"
            : "Switch to TnP Moderator Demo"}
        </Button>
      </Card>
    );
  const pin = user.role !== "Club Lead";
  function post(d: Draft, id: string): Opportunity {
    return {
      ...d,
      pinned: pin && d.pinned,
      id,
      authorId: user.id,
      verified: pin ? "TnP" : "Club Lead",
      status: pin ? "published" : "pending",
      questions: [],
      travelers: [],
    };
  }
  return (
    <div className="flex min-w-0 flex-col gap-5 md:gap-6">
      <h1>Publish Studio</h1>
      <div className="grid lg:grid-cols-2 gap-5 items-start">
        <div className="flex min-w-0 flex-col gap-4">
          <Card data-tour="studio-parser" className="border-t-[3px] border-t-teal-600">
            <h2 className="flex flex-wrap items-center gap-2.5">
              <Sparkles />
              WhatsApp & poster parser
            </h2>
            <div className="flex flex-wrap items-center gap-2.5">
              {["Mesra hackathon", "TnP internship"].map((title, i) => (
                <Button
                  key={title}
                  variant="outline"
                  onClick={() => {
                    set(sampleNotice(i + 1));
                    flag(false);
                    preview("");
                  }}
                >
                  Sample {i + 1} · {title}
                </Button>
              ))}
            </div>
            <Textarea
              rows={8}
              placeholder="Paste a WhatsApp notice or poster caption"
              value={raw}
              onChange={(e) => {
                set(e.target.value);
                flag(false);
              }}
            />
            <Input
              type="file"
              accept="image/*,.txt,.md,.csv"
              aria-label="Upload poster"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const poster = f.type.startsWith("image/");
                preview(poster ? URL.createObjectURL(f) : "");
                const text = poster
                  ? f.name.replace(/\.[^.]+$/, "").replace(/[_-]/g, " ")
                  : await f.text();
                set((r) => [r, text].filter(Boolean).join("\n"));
                flag(false);
                e.target.value = "";
              }}
            />
            {image && (
              <Image
                unoptimized
                src={image}
                alt="Poster preview"
                width={160}
                height={120}
              />
            )}
            <Button
              className="bg-(image:--emerald) hover:brightness-95"
              disabled={!raw.trim()}
              onClick={() => {
                edit(parseNotice(raw));
                flag(true);
                toast("Review extracted fields");
              }}
            >
              Auto-Extract Fields
            </Button>
            {parsed && (
              <div className="flex flex-wrap items-center gap-2.5">
                <Pill tone="green">
                  {noticeDates(raw.replace(/[*~]/g, "")).date
                    ? "Date detected"
                    : "Review date"}
                </Pill>
                <Pill tone="green">Eligibility · {draft.eligibility}</Pill>
                <Pill>{draft.venue ? "Venue matched" : "Review venue"}</Pill>
              </div>
            )}
          </Card>
          <div data-tour="studio-preview" className="flex min-w-0 flex-col gap-4">
            <h2>Live card preview</h2>
            <OpportunityCard preview event={post(draft, "preview")} />
          </div>
          <h2>My submissions</h2>
          {state.opportunities
            .filter((o) => o.authorId === user.id)
            .map((e) => (
              <div className="flex flex-wrap items-center gap-2.5" key={e.id}>
                <Pill>{e.status}</Pill>
                {e.title} {e.rejection}
              </div>
            ))}
        </div>
        <Card data-tour="studio-editor">
          <h2>Structured notice</h2>
          <Editor
            draft={draft}
            set={edit}
            pin={pin}
            label={pin ? "Publish verified notice" : "Submit for approval"}
            submit={(d) => {
              const event = post(d, uid());
              update((s) => ({
                ...s,
                opportunities: [event, ...s.opportunities],
                notices: pin
                  ? [...publishAlerts(s, event), ...s.notices]
                  : s.notices,
              }));
              edit(emptyDraft());
              set("");
              preview("");
              flag(false);
              toast(pin ? "Published" : "Submitted for approval");
            }}
          />
        </Card>
      </div>
    </div>
  );
}
