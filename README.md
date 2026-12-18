# BITBridge

A Hackademia prototype for Computer Science Society, BIT Mesra Lalpur Unit. BITBridge connects opportunities, students and verified campus organisers across Mesra, Lalpur and BIT extension branches.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. The default persona is Aarav Sharma, a Lalpur student.

## Demo walkthrough

- **Opportunity hub** — filter opportunities, switch to the calendar, register, bookmark, coordinate transport, download calendar files and ask questions.
- **Team finder** — create a team, send join requests and accept the seeded pending request as Aarav.
- **My dashboard** — see saved opportunities, RSVPs, deadlines, teams, profile and alert settings.
- **Publish studio** — switch to Club Lead, load a sample notice, extract fields and submit it for approval.
- **Moderation** — switch to Platform Admin, approve or reject a notice and manage user roles.

The prototype runs entirely in the browser using typed local state and localStorage. Sign-in is a simulated BIT-domain validation flow, and poster upload uses text or filename extraction. No API keys or database are required. Reset Demo Data restores the initial dataset.

```bash
npm run lint
npm run build
```
