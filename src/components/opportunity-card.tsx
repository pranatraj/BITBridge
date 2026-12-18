"use client";
import {
  BriefcaseBusiness,
  Code2,
  CalendarDays,
  GraduationCap,
  MapPin,
  Clock3,
  Bookmark,
  ArrowUpRight,
  Globe2,
  UsersRound,
} from "lucide-react";
import { Opportunity } from "@/lib/types";
import { countdown, formatDate, useStore } from "@/lib/store";
import { Pill, Verification } from "./ui";
export const categoryIcon = {
  Placements: BriefcaseBusiness,
  Internships: GraduationCap,
  Hackathons: Code2,
  "Events & Workshops": CalendarDays,
};
export function OpportunityCard({
  event,
  priority = false,
}: {
  event: Opportunity;
  priority?: boolean;
}) {
  const { user, state, now, toggle, openEvent } = useStore();
  const saved = (state.saved[user.id] || []).includes(event.id);
  const expired = new Date(event.deadline).getTime() <= now;
  const urgent = new Date(event.deadline).getTime() - now < 86400000;
  const Icon = categoryIcon[event.category];
  return (
    <article
      className={
        "opportunity " +
        (priority ? "priority-card" : "") +
        (expired ? " expired" : "")
      }
    >
      <div className="card-top">
        <div
          className={
            "category-icon " +
            (event.category === "Hackathons"
              ? "purple"
              : event.category === "Events & Workshops"
                ? "blue"
                : "")
          }
        >
          <Icon size={21} />
        </div>
        <div className="card-top-right">
          {priority && (
            <Pill tone={urgent ? "red" : "amber"}>
              <Clock3 size={13} /> Closes in {countdown(event.deadline, now)}
            </Pill>
          )}
          <button
            className={"icon-button bookmark " + (saved ? "selected" : "")}
            title={saved ? "Remove bookmark" : "Save opportunity"}
            aria-label={saved ? "Remove bookmark" : "Save opportunity"}
            onClick={() => toggle("saved", event.id)}
          >
            <Bookmark size={19} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>
      </div>
      <div className="card-category">{event.category}</div>
      <button className="card-title" onClick={() => openEvent(event.id)}>
        {event.title}
        <ArrowUpRight size={17} />
      </button>
      <p className="organizer">{event.club}</p>
      <div className="badge-row">
        <Pill tone={event.eligibility === "Mesra Only" ? "neutral" : "green"}>
          {event.eligibility}
        </Pill>
        <Verification verified={event.verified} />
      </div>
      <div className="card-info">
        <span>
          {event.mode.startsWith("Online") ? (
            <Globe2 size={15} />
          ) : (
            <MapPin size={15} />
          )}{" "}
          {event.venue}
        </span>
        <span>
          <CalendarDays size={15} /> {formatDate(event.date)}
        </span>
        {event.travelers.length > 0 && (
          <span>
            <UsersRound size={15} /> {event.travelers.length} traveling from
            Lalpur
          </span>
        )}
      </div>
      <div className="card-bottom">
        <span className={urgent && !expired ? "urgent-text" : "muted"}>
          <Clock3 size={14} />{" "}
          {expired
            ? "Expired"
            : priority
              ? "Deadline " + formatDate(event.deadline)
              : "Closes in " + countdown(event.deadline, now)}
        </span>
        <button className="detail-link" onClick={() => openEvent(event.id)}>
          View details <ArrowUpRight size={15} />
        </button>
      </div>
    </article>
  );
}
