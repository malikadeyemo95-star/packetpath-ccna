# PacketPath — CCNA 200-301

A complete, offline-capable, interactive CCNA study web app. No accounts, no backend, no tracking — a static site whose progress lives in your browser's localStorage.

**Open `index.html` in a browser to start** (or serve the folder with any static server, e.g. `python3 -m http.server`).

## What's inside

- **30 lessons across 7 modules**, mirroring the six official exam domains and their weights (Network Fundamentals 20%, Network Access 20%, IP Connectivity 25%, IP Services 10%, Security 15%, Automation 10%).
- **90-day JITL route** — every Jeremy's IT Lab topic is mapped to the matching PacketPath lesson, lab, drill, flashcards, or practice exam, with saved daily progress.
- Every lesson has: objectives, teaching sections with SVG diagrams and real IOS CLI examples, exam tips and gotcha callouts, a **Packet Tracer lab**, an 8-question **quiz** (pass at 70% to complete the lesson), and 10 **flashcards**.
- **Flashcards** — Leitner-style spaced repetition; cards unlock as you pass lessons.
- **Subnetting trainer** — infinite generated questions in four modes (analyze, prefix↔mask, design-for-N-hosts, same-subnet) with worked solutions and a session score.
- **Exam simulator** — 20/40/60 questions drawn from the whole bank, weighted like the real blueprint, with a timer and per-domain score breakdown.
- **Resources screen** — a curated short list (Jeremy's IT Lab, OCG, Boson, Packet Tracer) plus an 8–12 week study plan.
- Dark/light theme, mobile-friendly, works from file:// with zero dependencies.

## Architecture

- `index.html` — application shell
- `assets/app.css` — design tokens and components
- `assets/app.js` — routing, quiz engine, SRS, subnet generator, exam simulator
- `content/index.js` — course manifest + resources
- `content/jitl.js` — 90-day JITL curriculum and PacketPath mappings
- `content/m1l1.js … m7l2.js` — one file per lesson, lazy-loaded

## Suggested workflow

1. Open the JITL plan and follow one day at a time: video, matching PacketPath lesson, practical work, then mark the day complete.
2. Keep flashcards green daily (Cards tab).
3. Drill subnetting until any question takes under 30 seconds.
4. Run 60-question exam sims until you consistently clear 85%, then buy Boson ExSim for final validation.
