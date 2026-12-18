export const categories = [
  "Placements",
  "Internships",
  "Hackathons",
  "Events & Workshops",
] as const;
export const branches = ["CSE", "MCA", "BCA", "ECE", "BBA/MBA"];
export const modes = [
  "Mesra (Offline)",
  "Lalpur (Offline)",
  "Online – All BIT Branches",
] as const;
export const eligibilities = [
  "Open to Lalpur",
  "Mesra Only",
  "All BIT Branches",
] as const;
export const roles = [
  "Student",
  "Club Lead",
  "TnP Moderator",
  "Admin",
] as const;
export const mixes = [
  "Hybrid Mesra + Lalpur",
  "Lalpur",
  "Mesra",
  "Any BIT Branch",
];
export const interests = [
  "Placements",
  "Internships",
  "Hackathons",
  "AI/ML",
  "Web/Systems",
  "Open to Lalpur Only",
];
export const reminders = [
  "48h before deadline",
  "6h before deadline",
  "Daily Digest Mode",
];
export type Category = (typeof categories)[number];
export type Role = (typeof roles)[number];
export type Campus = "BIT Lalpur" | "BIT Mesra" | "BIT Extension";
export type User = {
  id: string;
  name: string;
  email: string;
  campus: Campus;
  branch: string;
  year: number;
  skills: string[];
  role: Role;
  clubVerified?: boolean;
  interests: string[];
  reminders: string[];
};
export type Reply = {
  id: string;
  userId: string;
  text: string;
  official: boolean;
  votes?: string[];
};
export type Question = Reply & { replies: Reply[] };
export type Opportunity = {
  id: string;
  title: string;
  category: Category;
  club: string;
  mode: (typeof modes)[number];
  eligibility: (typeof eligibilities)[number];
  branches: string[];
  date: string;
  deadline: string;
  venue: string;
  registration: string;
  description: string;
  tags: string[];
  logistics: string;
  pinned: boolean;
  status: "published" | "pending" | "rejected";
  verified: "TnP" | "Club Lead";
  authorId: string;
  travelers: string[];
  rides?: Record<string, string>;
  archived?: boolean;
  unverified?: boolean;
  questions: Question[];
  rejection?: string;
};
export type JoinRequest = {
  id: string;
  userId: string;
  role: string;
  note: string;
  status: "pending" | "accepted" | "declined";
};
export type Team = {
  id: string;
  name: string;
  eventId: string;
  ownerId: string;
  members: string[];
  size: number;
  skills: string[];
  mix: string;
  closed?: boolean;
  pitch?: string;
  until?: string;
  requests: JoinRequest[];
};
export type Notice = {
  id: string;
  userId: string;
  text: string;
  eventId?: string;
  href?: string;
  teamId?: string;
};
export type State = {
  users: User[];
  activeId: string;
  opportunities: Opportunity[];
  teams: Team[];
  saved: Record<string, string[]>;
  rsvps: Record<string, string[]>;
  read: Record<string, string[]>;
  notices: Notice[];
  feedback: { userId: string; text: string }[];
  preferences: Record<string, string | boolean>;
};
