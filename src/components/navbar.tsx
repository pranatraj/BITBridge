"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useState, useEffect } from "react";
import {
  Bell,
  ChevronDown,
  LogIn,
  Menu,
  Search,
  RotateCcw,
  MessageSquare,
  School,
  Users,
  LayoutDashboard,
  PenLine,
  ShieldCheck,
  Compass,
  Check,
  HelpCircle,
} from "lucide-react";
import { useStore, alerts } from "@/lib/store";
import {
  Avatar,
  Button,
  Confirm,
  Empty,
  IconAction,
  Input,
  Modal,
  Pill,
  Sections,
  Textarea,
} from "./ui";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
} from "./ui/dropdown-menu";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandGroup,
  CommandItem,
  CommandEmpty,
} from "./ui/command";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { Toaster } from "./ui/sonner";
import { OpportunityDrawer } from "./opportunity-drawer";
import { PageWalkthrough } from "./page-walkthrough";
const links = [
  ["/", "Hub", Compass],
  ["/teams", "Teams", Users],
  ["/dashboard", "Dashboard", LayoutDashboard],
  ["/studio", "Studio", PenLine],
  ["/admin", "Admin", ShieldCheck],
] as const;
export function Shell({ children }: { children: ReactNode }) {
  const { state, user, now, update, pref, toast, reset, openEvent, eventId } =
    useStore();
  const [panel, set] = useState(""),
    [error, setError] = useState(""),
    [tourSignal, setTourSignal] = useState(0);
  const path = usePathname(),
    router = useRouter();
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        set((p) => (p === "search" ? "" : "search"));
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const close = () => set("");
  function go(href: string, team = "") {
    close();
    if (href === "/teams") pref("teamFocus", team);
    router.push(href);
  }
  function switchTo(id: string) {
    update((s) => ({ ...s, activeId: id }));
    close();
    toast("Demo persona switched");
  }
  const list = alerts(state, user, now),
    read = state.read[user.id] || [],
    unread = list.filter((n) => !read.includes(n.id));
  function mark(ids: string[]) {
    update((s) => ({
      ...s,
      read: { ...s.read, [user.id]: [...new Set([...read, ...ids])] },
    }));
  }
  const nav = links.map(([href, title, Icon]) => (
    <Button
      key={href}
      variant="ghost"
      className={path === href ? "bg-secondary text-primary" : ""}
      onClick={() => go(href)}
    >
      <Icon />
      {title}
    </Button>
  ));
  const events = state.opportunities.filter(
    (e) => e.status === "published" && !e.archived,
  );
  return (
    <TooltipProvider>
      <Toaster richColors theme="light" />
      <header className="sticky top-0 z-20 border-b bg-white bg-[image:radial-gradient(#dde5ee88_0.7px,transparent_0.9px)] bg-size-[12px_12px] before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-(image:--stripe) before:content-[''] border-border">
        <div className="w-full px-3 md:px-5 xl:px-6 flex h-[65px] items-center gap-1 md:h-[76px] md:gap-2.5">
          <Button
            className="lg:hidden"
            variant="ghost"
            size="icon"
            aria-label="Menu"
            onClick={() => set("menu")}
          >
            <Menu />
          </Button>
          <Link
            className="flex items-center gap-2.5 text-lg leading-tight font-extrabold tracking-[-1px] md:mr-6 md:text-[22px] [&>svg]:hidden md:[&>svg]:block [&>svg]:h-[41px] [&>svg]:w-10 [&>svg]:rounded-[10px] [&>svg]:bg-(image:--crimson) [&>svg]:p-[7px] [&>svg]:text-white [&_span]:text-primary [&_small]:hidden md:[&_small]:block [&_small]:text-[11px] [&_small]:tracking-normal"
            href="/"
          >
            <School />
            <div>
              BIT<span>Bridge</span>
              <small>BIT Mesra • Lalpur Unit</small>
            </div>
          </Link>
          <nav className="hidden lg:flex">{nav}</nav>
          <Button
            variant="outline"
            className="ml-auto"
            aria-label="Quick search"
            onClick={() => set("search")}
          >
            <Search />
            <span className="hidden xl:block">Search</span>
            <kbd className="hidden md:block">⌘ K</kbd>
          </Button>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                aria-label="Page Tour"
                onClick={() => setTourSignal((n) => n + 1)}
              >
                <HelpCircle />
                <span className="hidden md:inline">Page Tour</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>Replay walkthrough for this page</TooltipContent>
          </Tooltip>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Notifications"
            className="relative"
            onClick={() => set("alerts")}
          >
            <Bell />
            {!!unread.length && (
              <b className="absolute -top-0.5 right-0 rounded-xl bg-destructive px-[5px] text-[10px] text-white">
                {unread.length}
              </b>
            )}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="px-1" aria-label="Demo role">
                <Avatar name={user.name} />
                <div className="hidden xl:block text-left">
                  {user.name}
                  <small>
                    {user.role} · {user.campus.replace("BIT ", "")}
                  </small>
                </div>
                <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="max-h-[80dvh] overflow-auto"
            >
              <DropdownMenuLabel>Switch demo persona</DropdownMenuLabel>
              {state.users
                .filter(
                  (u, i) => i < 5 || u.role !== "Student" || u.id === user.id,
                )
                .map((u) => (
                  <DropdownMenuItem key={u.id} onSelect={() => switchTo(u.id)}>
                    <Avatar name={u.name} />
                    <div>
                      {u.name}
                      <small>{u.campus}</small>
                    </div>
                    <Pill tone="blue">
                      {u.role === "Admin" ? "Platform Admin" : u.role}
                    </Pill>
                    {u.id === user.id && <Check />}
                  </DropdownMenuItem>
                ))}
              <DropdownMenuItem
                onSelect={() => {
                  setError("");
                  set("auth");
                }}
              >
                <LogIn />
                Sign in with BIT
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <main
        className="min-h-[80vh] w-full px-3 py-5 md:px-5 md:pt-[30px] md:pb-12 xl:px-6"
        key={user.id}
      >
        {children}
      </main>
      <footer className="flex w-full flex-wrap items-center gap-2.5 border-t px-3 py-5 text-xs text-muted-foreground md:px-5 xl:px-6 border-border">
        <span className="mr-auto">
          Built for Hackademia ’26 • CSS BIT Lalpur • Team X-Force
        </span>
        <Button variant="ghost" size="sm" onClick={() => set("feedback")}>
          <MessageSquare />
          Report Feedback
        </Button>
        <Confirm title="Reset demo data?" action={reset}>
          <Button variant="ghost" size="sm">
            <RotateCcw />
            Reset Demo Data
          </Button>
        </Confirm>
      </footer>
      {eventId && <OpportunityDrawer key={eventId} id={eventId} />}
      <PageWalkthrough
        replaySignal={tourSignal}
        blocked={Boolean(panel || eventId)}
      />
      {panel === "menu" && (
        <Modal drawer title="BITBridge" onClose={close}>
          {nav}
        </Modal>
      )}
      <CommandDialog
        open={panel === "search"}
        onOpenChange={(v) => {
          if (!v) close();
        }}
      >
        <CommandInput placeholder="Search events, clubs, skills, teams…" />
        <CommandList>
          <CommandEmpty>No results</CommandEmpty>
          <CommandGroup heading="Navigate">
            {links.map(([href, title, Icon]) => (
              <CommandItem key={href} onSelect={() => go(href)}>
                <Icon />
                {title}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Opportunities & clubs">
            {events.map((e) => (
              <CommandItem
                key={e.id}
                value={[e.title, e.club, ...e.tags, e.id].join(" ")}
                onSelect={() => {
                  close();
                  openEvent(e.id);
                }}
              >
                {e.title} · {e.club}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandGroup heading="Teams">
            {state.teams.map((t) => (
              <CommandItem
                key={t.id}
                value={[t.name, ...t.skills, t.id].join(" ")}
                onSelect={() => go("/teams", t.id)}
              >
                {t.name} · {t.skills.join(", ")}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
      {panel === "alerts" && (
        <Modal drawer title="Notifications" onClose={close}>
          <div className="flex flex-wrap items-center gap-2.5 justify-between">
            <Sections
              items={["All", "Unread"]}
              value={String(state.preferences.inbox || "All")}
              change={(v) => pref("inbox", v)}
            />
            <Button
              variant="outline"
              onClick={() => mark(list.map((n) => n.id))}
            >
              Mark all as read
            </Button>
          </div>
          {(state.preferences.inbox === "Unread" ? unread : list).map((n) => (
            <div key={n.id} className="flex border-b pb-3 gap-2 border-border">
              <Button
                variant="ghost"
                className="flex-1 h-auto whitespace-normal justify-start text-left"
                onClick={() => {
                  mark([n.id]);
                  close();
                  if (n.teamId) go("/teams", n.teamId);
                  else if (n.eventId) openEvent(n.eventId);
                  else if (n.id.startsWith("digest-")) {
                    update((s) => ({
                      ...s,
                      preferences: {
                        ...s.preferences,
                        view: "feed",
                        category: "All",
                        mode: "All",
                        branch: "All Branches",
                        lalpur: false,
                        urgent: false,
                        search: "",
                        recommended: true,
                        hideExpired: true,
                      },
                    }));
                    go("/");
                  } else if (n.href) {
                    pref("dashboardTab", "My Teams & Requests");
                    go(n.href);
                  } else go("/studio");
                }}
              >
                {!read.includes(n.id) && (
                  <i className="size-2 shrink-0 rounded-full bg-primary" />
                )}
                {n.text}
              </Button>
              {!read.includes(n.id) && (
                <IconAction title="Mark as read" onClick={() => mark([n.id])}>
                  <Check />
                </IconAction>
              )}
            </div>
          ))}
          {!(state.preferences.inbox === "Unread" ? unread : list).length && (
            <Empty text="You're all caught up." />
          )}
        </Modal>
      )}
      {panel === "auth" && (
        <Modal title="BIT Google Account · Demo" onClose={close}>
          <form
            className="flex min-w-0 flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const email = String(
                new FormData(e.currentTarget).get("email"),
              ).toLowerCase();
              if (!/^[^@\s]+@(bitmesra|bitlalpur)\.ac\.in$/.test(email))
                return setError("Use @bitmesra.ac.in or @bitlalpur.ac.in");
              const id = email.includes("@bitlalpur") ? "aarav" : "priya";
              update((s) => ({
                ...s,
                users: s.users.map((u) => (u.id === id ? { ...u, email } : u)),
              }));
              switchTo(id);
            }}
          >
            <Input
              type="email"
              name="email"
              required
              placeholder="student@bitmesra.ac.in"
            />
            {error}
            <Button>Continue with BIT Google Account</Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => switchTo("aarav")}
            >
              Enter Instant Demo
            </Button>
          </form>
        </Modal>
      )}
      {panel === "feedback" && (
        <Modal title="Report Bug / Feedback" onClose={close}>
          <form
            className="flex min-w-0 flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const text = String(
                new FormData(e.currentTarget).get("feedback"),
              );
              update((s) => ({
                ...s,
                feedback: [...s.feedback, { userId: user.id, text }],
              }));
              close();
              toast("Feedback recorded");
            }}
          >
            <Textarea
              required
              name="feedback"
              placeholder="What could we improve?"
            />
            <Button>Submit feedback</Button>
          </form>
        </Modal>
      )}
    </TooltipProvider>
  );
}
