"use client";
import {
  BadgeCheck,
  Bookmark,
  BriefcaseBusiness,
  Clock3,
  CodeXml,
  GraduationCap,
  MapPin,
  CalendarDays,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Opportunity } from "@/lib/types";
import { useStore, countdown, formatDate } from "@/lib/store";
import { Card, Button, IconAction, Pill } from "./ui";
export function Stamps({ event: e }: { event: Opportunity }) {
  const { state } = useStore();
  const verified =
    !e.unverified &&
    (e.verified === "TnP" ||
      state.users.find((u) => u.id === e.authorId)?.clubVerified !== false);
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {e.status === "pending" ? (
        <Pill>Pending review</Pill>
      ) : (
        verified && (
          <Pill tone={e.verified === "TnP" ? "red" : "green"}>
            <BadgeCheck />
            {e.verified === "TnP" ? "Verified by TnP" : "Verified Club Lead"}
          </Pill>
        )
      )}
      <Pill tone={e.eligibility === "Mesra Only" ? "blue" : "green"}>
        {e.eligibility}
      </Pill>
    </div>
  );
}
export function OpportunityCard({
  event: e,
  preview = false,
}: {
  event: Opportunity;
  preview?: boolean;
}) {
  const { state, user, now, toggle, openEvent, toast } = useStore();
  const saved = state.saved[user.id]?.includes(e.id),
    expired = Date.parse(e.deadline) <= now;
  const Icon =
    e.category === "Hackathons"
      ? CodeXml
      : e.category === "Events & Workshops"
        ? CalendarDays
        : e.category === "Internships"
          ? GraduationCap
          : BriefcaseBusiness;
  return (
    <Card
      className={cn(
        "relative",
        expired
          ? "opacity-60"
          : e.pinned && "border-t-[3px] border-t-[#9e1b32]",
        "[&_[aria-label]]:relative [&_[aria-label]]:z-10",
      )}
    >
      <div className="flex flex-wrap items-center gap-2.5">
        <span
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-lg [&>svg]:size-[21px]",
            e.pinned
              ? "border border-red-200 bg-red-50 text-red-800"
              : "bg-blue-50 text-blue-800",
          )}
        >
          <Icon />
        </span>
        <div className="flex-1">
          <strong
            className={cn(
              "text-xs",
              e.pinned ? "text-red-800" : "text-primary",
            )}
          >
            {e.category}
          </strong>
          <small>{e.club}</small>
        </div>
        {!preview && (
          <IconAction
            title={saved ? "Remove bookmark" : "Save opportunity"}
            onClick={() => {
              toggle("saved", e.id);
              toast(saved ? "Bookmark removed" : "Saved to dashboard");
            }}
          >
            <Bookmark className={saved ? "fill-blue-600 text-blue-600" : ""} />
          </IconAction>
        )}
      </div>
      <h3>{e.title || "Untitled notice"}</h3>
      <Stamps event={e} />
      <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
        <CalendarDays size={15} />
        {formatDate(e.date)}
        <MapPin size={15} />
        {e.venue}
      </div>
      <div className="flex flex-wrap items-center gap-2.5 justify-between mt-auto border-t pt-3 border-border">
        <span
          className={
            "flex flex-wrap items-center gap-2.5 font-semibold text-xs " +
            (Date.parse(e.deadline) - now < 172800000 ? "text-red-800" : "")
          }
        >
          <Clock3 size={15} />
          {expired ? "Expired" : countdown(e.deadline, now) + " left"}
        </span>
        {!preview && (
          <Button
            variant="link"
            className="h-auto p-0 after:absolute after:inset-0 after:content-['']"
            onClick={() => openEvent(e.id)}
          >
            View details <ArrowUpRight />
          </Button>
        )}
      </div>
    </Card>
  );
}
