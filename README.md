# BITBridge

**Hackademia ’26 · Computer Science Society, BIT Mesra Lalpur Unit · Team X-Force**

BITBridge is a cross-campus opportunity and collaboration platform for students, club organisers and placement coordinators at BIT Mesra, Lalpur and extension centres.

Campus announcements are often scattered across WhatsApp groups and individual clubs. BITBridge brings them into one searchable hub with explicit eligibility, registration deadlines, team formation, travel coordination and verified publishing workflows.

## Getting started

### Requirements

- Node.js 20.9 or later
- npm

Clone the repository and install its dependencies.

```bash
git clone https://github.com/pranatraj/BITBridge.git
cd BITBridge
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Aarav Sharma, a BIT Lalpur student, is the default demo persona. No environment variables, database, external authentication credentials or API keys are required.

## Features

| Module | Route | What it does |
| --- | --- | --- |
| Opportunity Hub | [`/`](http://localhost:3000) | Live campus statistics, pinned placement drives, searchable opportunity feed, eligibility and campus filters, personalized recommendations, and monthly calendar agenda |
| Team Finder | [`/teams`](http://localhost:3000/teams) | Inter-campus teams, event and skill filters, recruitment deadlines, team creation, join requests, withdrawal, acceptance and decline, member removal, and recruitment controls |
| My Dashboard | [`/dashboard`](http://localhost:3000/dashboard) | Saved notices, RSVPs and applications, upcoming deadlines with urgency bars, calendar export, team management, editable student profile and alert preferences |
| Publish Studio | [`/studio`](http://localhost:3000/studio) | WhatsApp notice extraction, poster previews, sample announcements, structured notice editor, live card preview, and role-based submission or publication |
| Admin & Moderation | [`/admin`](http://localhost:3000/admin) | Governance statistics, approval queue, verified publishing, rejection feedback, priority pinning, post editing, archiving, restoration, deletion and user role management |

### Opportunity discovery

- Browse placements, internships, hackathons, events and workshops.
- Filter by campus, event mode, branch, eligibility and deadline. **Open to Lalpur Only** highlights accessible opportunities, while **Recommended for Me** uses the active student's profile and interests.
- Open an opportunity to review its details, RSVP or mark an application, bookmark it, or follow an available registration link.
- Export an event as an `.ics` calendar file or copy a formatted WhatsApp announcement with a link back to the opportunity.
- Ask questions, reply to discussions and mark helpful answers. Official organiser and faculty replies carry a distinct badge.
- Coordinate offline travel using bus or shuttle, cab split, and bike or carpool preferences, departure time slots and a shared demo traveler roster.

### Team collaboration

Students can create teams linked to active opportunities, define required skills and campus mix, specify a recruitment deadline and manage incoming requests. Applicants can submit a role and pitch, track their request status or withdraw a pending request. Team owners can accept or decline applications, remove members, and close or reopen recruitment.

### Publishing and moderation

1. A club lead pastes a notice, loads one of the built-in samples or uploads a poster.
2. The deterministic parser extracts available fields from the text. The publisher reviews the editable dates, venue, eligibility, category, tags and other details alongside a live card preview.
3. Club lead submissions enter the approval queue. TnP moderators and admins can publish verified opportunities directly.
4. Moderators review submissions, approve and verify them, optionally pin them, or reject them with a reason.
5. Published opportunities appear in the Hub, and matching students receive in-app notifications.

Admins can also reassign roles and club verification badges.

### Navigation and onboarding

- **Quick search** — press `Ctrl+K` on Windows/Linux or `Cmd+K` on macOS to search opportunities, clubs, skills and teams, or jump to a page.
- **Page Tour** — each of the five routes has a guided first-visit walkthrough. Use the navbar's Page Tour button to replay it. Automatic walkthroughs can be disabled in the tour.
- **Notifications** — open the bell to see deadline reminders, daily digests, approved notices, team request updates and Q&A replies. Switch between All and Unread and mark notifications individually or together.
- **Reset Demo Data** — restore the original demo records and walkthrough preferences from the footer.

## Demo personas

Use the avatar dropdown to switch between the seeded personas.

| Persona | Campus | Role |
| --- | --- | --- |
| Aarav Sharma | BIT Lalpur | MCA student (default) |
| Priya Verma | BIT Mesra | CSE student |
| Rohan Das | BIT Mesra | Club Lead |
| Dr. S. K. Mishra | BIT Mesra | TnP Moderator |
| Ananya Singh | BIT Lalpur | Platform Admin |

The role switcher gives judges immediate access to the student, publishing and moderation workflows. Students visiting a restricted page also receive a role-switch prompt.

### Suggested hackathon demo

1. Start as **Aarav Sharma** on the Hub. Inspect the pinned internship drive and apply the Lalpur eligibility filter.
2. Open **Mesra CodeSprint 4.0** using quick search. Save the event, RSVP, join the travel roster and explore the Q&A.
3. Visit **Team Finder**. Accept the seeded request for Campus Catalysts, or create a new hybrid team.
4. Open **My Dashboard** to verify saved events, team membership and upcoming deadlines. Adjust profile skills and smart alert preferences.
5. Switch to **Rohan Das** and open Publish Studio. Load the sample Mesra hackathon notice, extract its fields and submit it for approval.
6. Switch to **Ananya Singh** or **Dr. S. K. Mishra**. Review the submission and select **Approve & Verify** or **Approve + Priority Pin**.
7. Switch back to a student and inspect the published opportunity in the Hub and the matching notification.

The initial dataset contains 11 example opportunities (including pending and expired notices), four teams, 20 demo users, seeded Q&A conversations and an existing join request. Deadlines are generated relative to the initial load or reset time so countdowns remain useful during demonstrations.

## Technical stack

| Technology | Purpose |
| --- | --- |
| Next.js 16.5.3 / React 19 | App Router, page routing and interactive UI |
| TypeScript | Typed domain models, component props and state |
| Tailwind CSS 4 | Full-width responsive layout and component-level styling |
| shadcn/ui / Radix UI | Reusable accessible UI primitives, dialogs, sheets, selects, tabs and tables |
| cmdk | Global command search |
| react-day-picker / date-fns | Event calendar, date pickers and date formatting |
| Lucide React | Interface icons |
| Sonner | Toast notifications |
| React Context / localStorage | Shared demo state and browser persistence |
| ESLint / Turbopack | Code quality and development/build tooling |

The visual theme follows the Hackademia pitch identity using BIT crimson, cobalt blue, emerald teal and slate. Theme variables live in [`src/app/globals.css`](src/app/globals.css), with layout and component styles implemented using Tailwind utilities.

## Project structure

```text
src/
├── app/
│   ├── layout.tsx              # Application shell and store provider
│   ├── globals.css             # Tailwind imports and design tokens
│   ├── page.tsx                # Opportunity Hub route
│   ├── hub-view.tsx            # Search, filtering, feed and calendar
│   ├── teams/                  # Team Finder route and UI
│   ├── dashboard/              # Personal dashboard route and UI
│   ├── studio/                 # Notice publishing route and UI
│   └── admin/                  # Moderation route and UI
├── components/
│   ├── ui/                     # shadcn/ui primitives
│   ├── ui.tsx                  # Shared BITBridge component wrappers
│   ├── navbar.tsx              # Navigation, personas, notifications and search
│   ├── opportunity-card.tsx    # Opportunity feed cards and badges
│   ├── opportunity-drawer.tsx  # Details, travel roster and Q&A
│   ├── calendar-view.tsx       # Monthly calendar and agenda
│   ├── team-card.tsx           # Recruitment and membership workflows
│   ├── editor.tsx              # Shared publishing and post editing form
│   └── page-walkthrough.tsx    # Guided page tours
└── lib/
    ├── types.ts                # Domain models and enumerations
    ├── seed-data.ts            # Demo records and relative deadlines
    ├── store.tsx               # Context, persistence and alert logic
    ├── parser.ts               # Notice parser and sample notices
    ├── ics.ts                  # Calendar export and WhatsApp summary
    ├── walkthrough-steps.ts    # Route-specific onboarding steps
    └── utils.ts                # Tailwind class merging utility
components.json                 # shadcn/ui configuration
next.config.ts                  # Next.js and Tailwind/Turbopack setup
```

## Data and prototype scope

BITBridge is a browser-local hackathon prototype. React Context holds shared state, and changes are persisted in localStorage under `bitbridge-demo-v1`. Walkthrough preferences are stored separately under `bitbridge_walkthrough_seen_v1`.

- Demo personas and BIT email-domain validation simulate the authentication experience. Production Google OAuth and server-side authorization would require a backend.
- Notices, RSVPs, team membership, travel coordination, votes, profiles and notifications are stored in the current browser. The prototype has no shared database or multi-device synchronization.
- Notice extraction uses regular expressions and keyword heuristics. Image uploads provide a poster preview and filename/caption-based extraction. Full image OCR and external AI services are outside the current implementation.
- Notifications are generated in the running application. Background email, push delivery and external registration processing require additional integrations.
- Seeded students, notices and campus activities are demonstration data.

## Development commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npx tsc --noEmit` | Check TypeScript types |
| `npm run lint` | Run ESLint |
| `npm run build` | Create the optimized production build |
| `npm run start` | Serve the production build locally |

To preview a production build locally:

```bash
npm run build
npm run start
```

## Credits

Built by **Team X-Force** for **Hackademia ’26**, organised by the Computer Science Society, BIT Mesra Lalpur Unit.

[GitHub repository](https://github.com/pranatraj/BITBridge)
