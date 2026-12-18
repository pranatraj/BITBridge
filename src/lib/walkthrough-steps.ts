export const WALKTHROUGH_STORAGE_KEY = "bitbridge_walkthrough_seen_v1";

export type WalkthroughTone = "blue" | "green" | "red";

export type WalkthroughStep = {
  id: string;
  target: string;
  title: string;
  description: string;
  tone: WalkthroughTone;
};

export type RouteWalkthrough = {
  route: string;
  label: string;
  steps: WalkthroughStep[];
};

export const WALKTHROUGHS: Record<string, RouteWalkthrough> = {
  "/": {
    route: "/",
    label: "Opportunity Hub",
    steps: [
      {
        id: "hub-stats",
        target: '[data-tour="hub-stats"]',
        title: "Live Cross-Campus Pulse",
        description:
          "Instant counts for Lalpur-eligible notices, urgent <48h deadlines, active hybrid teams, and All-BIT online events—click any tile to filter the feed in one tap.",
        tone: "blue",
      },
      {
        id: "hub-priority",
        target: '[data-tour="hub-priority"]',
        title: "Pinned Priority Placements & Drives",
        description:
          "High-stakes TnP placements and flagship hackathons stay pinned at the top so BIT Lalpur students never lose critical drives in WhatsApp group noise.",
        tone: "red",
      },
      {
        id: "hub-filters",
        target: '[data-tour="hub-filters"]',
        title: "Eligibility & Smart Discovery Filters",
        description:
          "Filter by category, campus mode, or branch, and toggle Open to Lalpur Only or Recommended for Me to focus on opportunities you can actually join.",
        tone: "green",
      },
      {
        id: "hub-feed",
        target: '[data-tour="hub-feed"]',
        title: "Unified Feed, Commute & Calendar",
        description:
          "Toggle between Feed and Calendar views, or open any card to RSVP, export .ics, join the Mesra–Lalpur cab-split traveler roster, and ask nested Q&A.",
        tone: "blue",
      },
    ],
  },
  "/teams": {
    route: "/teams",
    label: "Team Finder",
    steps: [
      {
        id: "teams-create",
        target: '[data-tour="teams-create"]',
        title: "Launch a Hybrid Inter-Campus Squad",
        description:
          "Create a team for any live hackathon or competition and recruit teammates across both BIT Mesra and BIT Lalpur.",
        tone: "blue",
      },
      {
        id: "teams-filters",
        target: '[data-tour="teams-filters"]',
        title: "Filter by Skill, Event & Campus Mix",
        description:
          "Search by skill, select a target event, or filter for Hybrid Mesra + Lalpur squads with open spots so students never get stranded solo.",
        tone: "green",
      },
      {
        id: "teams-grid",
        target: '[data-tour="teams-grid"]',
        title: "Join Requests & Roster Management",
        description:
          "Send join requests with your pitch, track pending status, or accept/decline incoming applicants as a team lead.",
        tone: "blue",
      },
    ],
  },
  "/dashboard": {
    route: "/dashboard",
    label: "My Dashboard",
    steps: [
      {
        id: "dashboard-tabs",
        target: '[data-tour="dashboard-tabs"]',
        title: "Personal Command Center",
        description:
          "Switch between live deadline countdowns, Saved & RSVPs, your inter-campus teams, and profile alert controls.",
        tone: "blue",
      },
      {
        id: "dashboard-content",
        target: '[data-tour="dashboard-content"]',
        title: "Urgency Trackers & Calendar Export",
        description:
          "Track every saved or RSVP'd opportunity with a real-time urgency bar and one-click .ics export so you never miss a registration cutoff.",
        tone: "red",
      },
      {
        id: "dashboard-alerts",
        target: '[data-tour="dashboard-alerts"]',
        title: "Tailored Skills & Smart Alerts",
        description:
          "Open Profile & Smart Alerts to keep your campus, branch, skills, 6h/48h deadline reminders, and Daily Digest synced to your interests.",
        tone: "green",
      },
    ],
  },
  "/studio": {
    route: "/studio",
    label: "Publish Studio",
    steps: [
      {
        id: "studio-parser",
        target: '[data-tour="studio-parser"]',
        title: "WhatsApp & Poster Auto-Parser",
        description:
          "Paste raw club forwards or load a sample notice and click Auto-Extract to parse dates, venues, branches, and Lalpur eligibility automatically.",
        tone: "green",
      },
      {
        id: "studio-preview",
        target: '[data-tour="studio-preview"]',
        title: "Live Student Card Preview",
        description:
          "Preview exactly how your opportunity will appear in the Hub—including eligibility pills and urgency cues—before publishing.",
        tone: "blue",
      },
      {
        id: "studio-editor",
        target: '[data-tour="studio-editor"]',
        title: "Structured Publishing & Approval Queue",
        description:
          "Fine-tune extracted fields and submit—Club Leads enter the TnP moderation queue while TnP Moderators and Admins publish verified notices directly.",
        tone: "red",
      },
    ],
  },
  "/admin": {
    route: "/admin",
    label: "Admin & Moderation",
    steps: [
      {
        id: "admin-kpis",
        target: '[data-tour="admin-kpis"]',
        title: "Campus-Wide Governance KPIs",
        description:
          "Track active notices, Lalpur-open share, total student RSVPs, hybrid teams formed, and pending moderation items at a glance.",
        tone: "red",
      },
      {
        id: "admin-tabs",
        target: '[data-tour="admin-tabs"]',
        title: "Approval Queue, Catalog & Access Control",
        description:
          "Switch between vetting pending club submissions, managing all live opportunities, and assigning verified Club Lead or Moderator roles.",
        tone: "blue",
      },
      {
        id: "admin-table",
        target: '[data-tour="admin-table"]',
        title: "One-Click Verification & Priority Pinning",
        description:
          "Preview submissions, Approve & Verify to notify matching students immediately, Priority Pin critical drives, or Reject with feedback.",
        tone: "green",
      },
    ],
  },
};
