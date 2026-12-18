"use client";
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  CalendarDays,
  Pin,
  ArrowRight,
  Sparkles,
  MapPin,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { categories, modes, branches } from "@/lib/types";
import { OpportunityCard } from "@/components/opportunity-card";
import { CalendarView } from "@/components/calendar-view";
import { Empty, Toggle } from "@/components/ui";
export default function Home() {
  const { user, state, now, pref } = useStore();
  const p = state.preferences;
  const category = String(p.category || "All"),
    search = String(p.search || ""),
    mode = String(p.mode || "All"),
    branch = String(p.branch || "All Branches"),
    lalpur = Boolean(p.lalpur),
    hide = p.hideExpired !== false,
    view = String(p.view || "feed");
  const live = state.opportunities.filter((e) => e.status === "published");
  const filtered = live.filter(
    (e) =>
      (category === "All" || e.category === category) &&
      (mode === "All" || e.mode === mode) &&
      (branch === "All Branches" || e.branches.includes(branch)) &&
      (!lalpur || e.eligibility !== "Mesra Only") &&
      (!hide || new Date(e.deadline).getTime() > now) &&
      [e.title, e.club, ...e.tags]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  const priority = filtered.filter(
      (e) => e.pinned && new Date(e.deadline).getTime() > now,
    ),
    regular = filtered.filter((e) => !priority.includes(e));
  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <MapPin size={14} /> {user.campus} · Campus workspace
          </div>
          <h1>Opportunity hub</h1>
          <p>
            Discover events, internships and opportunities across every BIT
            campus.
          </p>
        </div>
        <div className="date-chip">
          <CalendarDays size={18} />
          {new Date(now).toLocaleDateString("en-IN", {
            weekday: "short",
            day: "numeric",
            month: "short",
          })}
        </div>
      </div>
      <section className="welcome-banner">
        <div>
          <span className="welcome-label">
            <Sparkles size={14} /> GOOD TO SEE YOU,{" "}
            {user.name.split(" ")[0].toUpperCase()}
          </span>
          <h2>Your campus, connected.</h2>
          <p>
            Explore what’s happening across Mesra, Lalpur and all BIT
            extensions.
          </p>
        </div>
        <div className="campus-network">
          <span>Mesra</span>
          <i />
          <span className="network-center">BIT</span>
          <i />
          <span>Lalpur</span>
          <small>Extensions</small>
        </div>
      </section>
      <section className="filter-section">
        <div className="filter-top">
          <div className="tabs category-tabs">
            {["All", ...categories].map((c) => (
              <button
                key={c}
                onClick={() => pref("category", c)}
                className={category === c ? "active" : ""}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="segmented">
            <button
              className={view === "feed" ? "active" : ""}
              onClick={() => pref("view", "feed")}
            >
              <LayoutGrid size={16} /> Feed
            </button>
            <button
              className={view === "calendar" ? "active" : ""}
              onClick={() => pref("view", "calendar")}
            >
              <CalendarDays size={16} /> Calendar
            </button>
          </div>
        </div>
        <div className="filters">
          <div className="search-field">
            <Search size={18} />
            <input
              aria-label="Search opportunities"
              placeholder="Search events, clubs, tags..."
              value={search}
              onChange={(e) => pref("search", e.target.value)}
            />
          </div>
          <select
            aria-label="Campus or mode"
            value={mode}
            onChange={(e) => pref("mode", e.target.value)}
          >
            {["All", ...modes].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <select
            aria-label="Branch"
            value={branch}
            onChange={(e) => pref("branch", e.target.value)}
          >
            {["All Branches", ...branches].map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
          <button
            className={"button filter-pill " + (lalpur ? "chosen" : "")}
            onClick={() => pref("lalpur", !lalpur)}
            aria-pressed={lalpur}
          >
            <SlidersHorizontal size={15} /> Open to Lalpur Only
          </button>
          <Toggle
            label="Hide Expired"
            checked={hide}
            onChange={() => pref("hideExpired", !hide)}
          />
        </div>
      </section>
      {view === "calendar" ? (
        <CalendarView events={filtered} />
      ) : (
        <>
          {priority.length > 0 && (
            <section className="priority-section">
              <div className="section-heading">
                <h2>
                  <Pin size={19} /> Priority opportunities{" "}
                  <span className="live-dot" />
                </h2>
                <span className="muted">
                  Verified by TnP · Act before the deadline
                </span>
              </div>
              <div className="priority-grid">
                {priority.map((e) => (
                  <OpportunityCard key={e.id} event={e} priority />
                ))}
              </div>
            </section>
          )}
          <section>
            <div className="section-heading">
              <h2>
                Discover opportunities{" "}
                <span className="count">{regular.length}</span>
              </h2>
              <button
                className="detail-link"
                onClick={() => {
                  pref("category", "All");
                  pref("search", "");
                  pref("mode", "All");
                  pref("branch", "All Branches");
                  pref("lalpur", false);
                  pref("hideExpired", true);
                }}
              >
                Clear filters <ArrowRight size={15} />
              </button>
            </div>
            {regular.length ? (
              <div className="card-grid">
                {regular.map((e) => (
                  <OpportunityCard key={e.id} event={e} />
                ))}
              </div>
            ) : (
              <Empty text="No opportunities match these filters." />
            )}
          </section>
        </>
      )}
    </div>
  );
}
