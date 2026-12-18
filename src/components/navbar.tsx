"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  LayoutGrid,
  UsersRound,
  LayoutDashboard,
  PenLine,
  ShieldCheck,
  ChevronDown,
  ArrowUpRight,
  GitMerge,
  MessageSquare,
  RotateCcw,
  LogIn,
  Menu,
  X,
} from "lucide-react";
import { ReactNode, useState } from "react";
import { alerts, useStore } from "@/lib/store";
import { Avatar, Modal, Empty, Pill } from "./ui";
import { OpportunityDrawer } from "./opportunity-drawer";
const nav = [
  { href: "/", label: "Opportunity hub", icon: LayoutGrid },
  { href: "/teams", label: "Team finder", icon: UsersRound },
  { href: "/dashboard", label: "My dashboard", icon: LayoutDashboard },
  { href: "/studio", label: "Publish studio", icon: PenLine },
  { href: "/admin", label: "Moderation", icon: ShieldCheck },
];
const personas = [
  ["aarav", "Student · Lalpur"],
  ["priya", "Student · Mesra"],
  ["rohan", "Club / CR Lead"],
  ["faculty", "TnP / Faculty"],
  ["admin", "Platform Admin"],
];
export function Shell({ children }: { children: ReactNode }) {
  const { state, user, update, now, toast, reset, openEvent, eventId } =
    useStore();
  const path = usePathname();
  const router = useRouter();
  const [panel, setPanel] = useState("");
  const [mobile, setMobile] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const notifications = alerts(state, user, now);
  const read = state.read[user.id] || [];
  const unread = notifications.filter((n) => !read.includes(n.id)).length;
  return (
    <div className="app-shell">
      {mobile && (
        <button
          className="mobile-scrim"
          aria-label="Close menu"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={"sidebar " + (mobile ? "mobile-open" : "")}>
        <Link className="brand" href="/" onClick={() => setMobile(false)}>
          <span className="brand-mark">
            <GitMerge size={23} />
          </span>
          <span>
            BIT<span className="brand-accent">Bridge</span>
            <small>Campus connect</small>
          </span>
        </Link>
        <div className="nav-label">WORKSPACE</div>
        <nav>
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMobile(false)}
              className={"nav-link " + (path === href ? "active" : "")}
            >
              <Icon size={19} />
              {label}
              {href === "/admin" &&
                user.role !== "Student" &&
                state.opportunities.some((o) => o.status === "pending") && (
                  <span className="nav-dot" />
                )}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="campus-box">
            <div className="campus-icon">
              <GitMerge size={18} />
            </div>
            <strong>One BIT. Many campuses.</strong>
            <small>Mesra · Lalpur · Extensions</small>
            <span className="connection">
              <i /> All campuses connected
            </span>
          </div>
          <button className="text-button" onClick={() => setPanel("feedback")}>
            <MessageSquare size={15} /> Report Bug / Feedback
          </button>
          <button className="text-button" onClick={() => setPanel("reset")}>
            <RotateCcw size={15} /> Reset Demo Data
          </button>
          <div className="sidebar-credit">HACKADEMIA · CSS BIT LALPUR</div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="top-left">
            <button
              className="icon-button mobile-toggle"
              aria-label="Menu"
              onClick={() => setMobile(!mobile)}
            >
              {mobile ? <X /> : <Menu />}
            </button>
            <Link className="mobile-brand" href="/">
              BIT<span className="brand-accent">Bridge</span>
            </Link>
            <span className="breadcrumb">
              Workspace <span>/</span>{" "}
              <strong>
                {nav.find((n) => n.href === path)?.label || "BITBridge"}
              </strong>
            </span>
          </div>
          <div className="top-actions">
            <span className="demo-indicator">
              <i /> Demo mode
            </span>
            <button
              className="icon-button bell"
              aria-label="Notifications"
              onClick={() => setPanel("notifications")}
            >
              <Bell size={21} />
              {unread > 0 && <b>{unread}</b>}
            </button>
            <div className="role-picker">
              <Avatar name={user.name} />
              <div className="role-text">
                <strong>{user.name}</strong>
                <select
                  aria-label="Demo role"
                  value={user.id}
                  onChange={(e) => {
                    update((s) => ({ ...s, activeId: e.target.value }));
                    toast("Switched demo persona");
                  }}
                >
                  {personas.map(([id, label]) => (
                    <option value={id} key={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <ChevronDown size={14} />
            </div>
            <button
              className="icon-button"
              title="Sign in"
              aria-label="Sign in"
              onClick={() => setPanel("auth")}
            >
              <LogIn size={19} />
            </button>
          </div>
        </header>
        <main className="main-content">{children}</main>
        <footer className="footer">
          <span>© BITBridge · A Hackademia initiative by CSS BIT Lalpur</span>
          <button onClick={() => setPanel("feedback")}>
            Feedback <ArrowUpRight size={13} />
          </button>
        </footer>
      </div>
      {eventId && <OpportunityDrawer id={eventId} />}
      {panel === "notifications" && (
        <Modal title="Notifications" drawer onClose={() => setPanel("")}>
          <div className="modal-body">
            <div className="row between">
              <p className="muted">{unread} unread alerts</p>
              <button
                className="button secondary small"
                onClick={() =>
                  update((s) => ({
                    ...s,
                    read: {
                      ...s.read,
                      [user.id]: notifications.map((n) => n.id),
                    },
                  }))
                }
              >
                Mark all as read
              </button>
            </div>
            {notifications.length ? (
              notifications.map((n) => (
                <button
                  className={
                    "notification " + (!read.includes(n.id) ? "unread" : "")
                  }
                  key={n.id}
                  onClick={() => {
                    update((s) => ({
                      ...s,
                      read: {
                        ...s.read,
                        [user.id]: [
                          ...new Set([...(s.read[user.id] || []), n.id]),
                        ],
                      },
                    }));
                    if (n.href) {
                      setPanel("");
                      if (n.href === "/dashboard")
                        update((s) => ({
                          ...s,
                          preferences: {
                            ...s.preferences,
                            dashboardTab: n.id.startsWith("digest-")
                              ? "Upcoming Deadlines"
                              : "My Teams & Requests",
                          },
                        }));
                      router.push(n.href);
                    } else if (n.eventId) {
                      setPanel("");
                      openEvent(n.eventId);
                    }
                  }}
                >
                  <Bell size={17} />
                  <span>{n.text}</span>
                  {!read.includes(n.id) && <i />}
                </button>
              ))
            ) : (
              <Empty text="You're all caught up." />
            )}
          </div>
        </Modal>
      )}
      {panel === "auth" && (
        <Modal title="Sign in to BITBridge" onClose={() => setPanel("")}>
          <form
            className="modal-body stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^[^\s@]+@(bitmesra|bitlalpur)\.ac\.in$/i.test(email)) {
                setError(
                  "Use a valid @bitmesra.ac.in or @bitlalpur.ac.in email.",
                );
                return;
              }
              update((s) => ({
                ...s,
                activeId: email.toLowerCase().endsWith("@bitlalpur.ac.in")
                  ? "aarav"
                  : "priya",
                users: s.users.map((u) =>
                  u.id ===
                  (email.toLowerCase().endsWith("@bitlalpur.ac.in")
                    ? "aarav"
                    : "priya")
                    ? { ...u, email }
                    : u,
                ),
              }));
              setPanel("");
              toast("BIT account verified for demo sign-in");
            }}
          >
            <Pill tone="teal">BIT Google OAuth · Demo</Pill>
            <p className="muted">
              Continue with BIT Google Account (@bitmesra.ac.in)
            </p>
            <label>
              BIT email
              <input
                required
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                placeholder="student@bitmesra.ac.in"
              />
            </label>
            {error && <p className="error">{error}</p>}
            <button className="button primary">
              Continue with BIT Google Account
            </button>
            <button
              type="button"
              className="button secondary"
              onClick={() => {
                update((s) => ({ ...s, activeId: "aarav" }));
                setPanel("");
                toast("Instant demo ready");
              }}
            >
              Enter Instant Demo
            </button>
          </form>
        </Modal>
      )}
      {panel === "feedback" && (
        <Modal title="Report Bug / Feedback" onClose={() => setPanel("")}>
          <form
            className="modal-body stack"
            onSubmit={(e) => {
              e.preventDefault();
              update((s) => ({
                ...s,
                feedback: [...s.feedback, { userId: user.id, text: feedback }],
              }));
              setFeedback("");
              setPanel("");
              toast("Feedback submitted. Thank you!");
            }}
          >
            <label>
              Your feedback
              <textarea
                required
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Tell us what happened or what we can improve."
                rows={5}
              />
            </label>
            <button className="button primary">Submit feedback</button>
          </form>
        </Modal>
      )}
      {panel === "reset" && (
        <Modal title="Reset demo data?" onClose={() => setPanel("")}>
          <div className="modal-body stack">
            <p>
              This restores the original opportunities, teams, personas and
              preferences.
            </p>
            <div className="row">
              <button className="button secondary" onClick={() => setPanel("")}>
                Cancel
              </button>
              <button
                className="button primary"
                onClick={() => {
                  reset();
                  setPanel("");
                }}
              >
                Reset Demo Data
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
