# Campus Buddy — The Smart Campus Companion for ITER Students
**Tagline:** *Your Campus, Connected.*

## Features Included (15 Sections)
1. **Student Dashboard** — Personalized welcome, live Next Class countdown, today's timetable, attendance overview, assignment reminders, demo announcements, and quick access.
2. **Smart Timetable** — Daily & weekly timetable, Lecture/Lab tags, faculty & classroom details, search/filter, and student-customizable daily subject builder.
3. **Attendance Tracker** — Manual subject-wise tracking, 75% target calculator (e.g., `60/80 = 75%`), skip/recovery calculator, and low-attendance warnings. *(Explicitly self-tracked; not connected to official college ERP.)*
4. **Campus Events Hub** — Hackathons, coding competitions, workshops, cultural events, club activities, internships, registration deadlines, search/filters, and admin approval queue.
5. **Lost & Found Hub** — Image uploads, categories (`ID Cards`, `Books`, `Electronics`, `Bags`, `Water Bottles`, `Other Items`), safe in-app messaging without public phone numbers, and mark recovered.
6. **Study Material Hub** — Semester-wise notes, PYQs, lab manuals, assignment resources, download button, bookmarks, and admin approval before publishing.
7. **Campus AI Assistant** — Verified answers grounded in timetable, attendance, events, study materials, and demonstration campus map locations, with explicit "Information Not Available" handling.
8. **Campus Navigation** — Interactive SVG demonstration campus map with search and category filters.
9. **Clubs & Student Community** — Coding, Robotics, Cultural, Sports, and Technical societies with participation toggles and admin-approved club updates.
10. **Student Marketplace** — Verified student-only buy/sell/exchange listings with safe chat and report listing button.
11. **Campus Voice** — Campus suggestions, app feedback, optional anonymous submissions with privacy notice, and live student polls.
12. **Notifications & Alerts** — Unread badge, filterable updates, mark individual or all as read.
13. **Student Profile** — Profile photo upload, department, semester, interests, joined clubs, saved events, and saved study materials.
14. **Settings** — Dark/Light mode, Gmail login/switch, attendance threshold, privacy controls, and optional Supabase configuration.
15. **Admin Dashboard** *(Admin role only)* — Usage stats, role/account management, approval queues (events, study materials, club updates), Lost & Found & marketplace moderation, announcements, clubs, feedback & polls.

## Quick Start (Local)
- Open `index.html` directly in Chrome/Edge, **or** run:
  ```bash
  python -m http.server 8080
  ```
  and visit `http://localhost:8080`.

### Demo Accounts
- **Student:** `student@gmail.com` / `Password123` (or click **Student** / **Continue with Google (Gmail)**)
- **Club Rep:** `clubrep@campusbuddy.demo` / `ClubRep@123`
- **Admin:** `admin@campusbuddy.demo` / `Admin@123`

## Connecting Supabase & Deploying to Vercel
1. Create a Supabase project and run [`supabase-schema.sql`](./supabase-schema.sql) in the SQL Editor.
2. Enter your Supabase Project URL and Anon Key in **Settings → Supabase Integration**.
3. Deploy the folder directly to Vercel (`vercel --prod` or import repo/folder on Vercel; `vercel.json` is preconfigured).
