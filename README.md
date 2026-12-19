# StudySprint — Smart Study Planner

A focused, browser-based study planner built with a clean black and dark blue interface. Log daily study sessions, monitor your weekly study-hours goal (last 7 days), spot weak or neglected subjects, and get automatic smart alerts—all saved locally in your browser with no login or backend required.

## Core Features (F1–F6)

- **F1 — Add an entry**: Form for **Date**, **Subject** (supports presets and custom names like `Maths – Algebra`), **Minutes studied**, and **Confidence (1–5)** with strict inline validation rejecting blank fields, zero/negative/non-integer minutes, impossible dates, and future dates.
- **F2 — Saved history**: Displays all saved sessions newest first and persists automatically in `localStorage` across refreshes. Starts with fictional sample sessions anchored to today's date.
- **F3 — Edit and delete**: Update or remove any saved session (with inline delete confirmation). Dashboard totals, chart, weakest subject, progress bar, and smart alerts update immediately.
- **F4 — Filter and search**: Search by subject/date, filter by subject, pick a custom date range, or toggle **Last 7 days**.
- **F5 — Goal and dashboard**: Set or edit your weekly study-hours goal, view total hours studied in the last 7 days, inspect the weakest subject (based on the lowest recorded confidence), track progress with an animated progress bar, and review a **Study Time per Subject** bar chart.
- **F6 — Smart alerts**: Dynamic alerts that update as data changes:
  - Inactive subject reminder (e.g. `"You haven't studied Science for 3 days. Time to revise it!"`)
  - Weekly target gap alert (e.g. `"You're 7 hours short of this week's target."`)
  - Weakest subject alert when lowest recorded confidence is 1 or 2.

## Tools & Libraries Used

- React 19 & TypeScript
- Vite
- Tailwind CSS v4
- Recharts (responsive bar chart)
- Framer Motion (subtle transitions & reduced-motion support)
- Lucide React (icons)

## Running Locally

```bash
npm install
npm run dev
```
