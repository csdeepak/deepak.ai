# Known Limitations

> Known gaps, constraints, and open risks. Keep this honest and current so no one is surprised.
>
> **Last reviewed:** 2026-12-14 (D-076).

This file had drifted badly — until this review it still read "No application
code exists. Tech stack undecided. Product scope undefined." for a site that is
deployed, has a working admin CMS, and serves real content. It was the one
memory file that would actively mislead a fresh session, which is the opposite
of its job.

## Current Limitations

| # | Limitation | Impact | Notes |
| --- | --- | --- | --- |
| 1 | **Dex v2's LLM path does not run in production.** The Turnstile widget renders but never produces a token, so every question fails closed to the v1 cached matcher. | Dex answers are the older lexical-match quality, on every page. | Diagnosed 2026-09-18: the sitekey is set and Cloudflare is reached, but the challenge never completes. Top suspect is the hostname allowlist (`docs/32` Step 4) — owner-side, needs the Cloudflare dashboard. The error code is now logged to the console to identify it. |
| 2 | **`/timeline` and `/publications` render empty in production** (measured 2026-10-10), though `content/site.ts` holds the three roles and the survey paper. | The two shelves a recruiter checks first — experience and research — look empty. | **The database has no published rows** — proved on the PR #16 preview, built fresh from the same `DATABASE_URL` as production. Owner: the scoped, admin-safe ingest in `docs/DEPLOY_RUNBOOK.md` §2a (D-073), then redeploy. |
| 3 | **The public CV carries retired figures** ("502 tests", "97.7M", the bone-loss 0.923 — found by D-076's stricter match), and says ASMOS 23.84% where the site says about 22%. | The most-downloaded recruiter artifact disagrees with the site and with the owner's own profile. | It is a Sep 19 build of the resume system. Regenerate there and copy over `public/cv-c-s-deepak.pdf`; `check:profile` stays red until then. D-071. |
| 4 | **`check:profile` is local-only.** | CI cannot catch drift from the canonical profile. | By design: the profile is private (phone, SRN, notes) and never enters this repo. On CI the guard prints SKIP. Run it before shipping content. |
| 5 | **No visitor analytics.** | No page views, referrers or device mix, so no design change can be judged by outcome. `docs/02` lists privacy-respecting aggregate analytics as a requirement. | Owner decision: Vercel Web Analytics (cookieless, aggregate) needs a dashboard toggle. Dex's own question and intake logs are the only behavioural data today. |
| 6 | Dex's curated corpus has real recruiter-facing holes. | Availability, notice period, relocation, certifications are absent. | `docs/31` §7.2. Deliberately absent and should stay absent: salary, visa, anything personal. Two live-battery cases fail on `main` and on D-071 alike ("working on lately" phrasing pair, "what's he bad at"). |
| 7 | Gallery photos have empty `alt`/`caption`/`info`/`place`. | Tiles announce as "Open photo g03" to a screen reader. | It self-hides rather than fabricating labels (LAW-008), but an owner copy pass is needed. `specs/gallery.md` §9. |
| 8 | Gallery photo IDs are positional (`g01…gNN` by sorted filename). | Inserting an earlier-sorting photo silently renumbers the set and breaks `/gallery#g03` deep links. | Needs an owner ruling — `specs/gallery.md` §9. |
| 9 | Every page shares one Open Graph image. | Link previews now carry the right title, URL and description (D-071), but the same picture. | Per-page images via `opengraph-image` are the next step. |
| 10 | Production content that file edits cannot reach. | D-071's HandCode/Dental corrections and the PESU Vault URL fix ship only in `site.ts` and the Dex corpus until ingested — so after merge Dex says 917 tests while the HandCode page (from Neon) says 502; a post lives at `/posts/-`; one title reads "Summer Intership". | Owner, via the admin or the ingest. |
| 11 | `THREE.Clock` deprecation warning on `/`. | One console warning from inside the 3D stack. | Comes from three.js / R3F internals, not app code; clears with a dependency upgrade. |
| 12 | Local dev cannot exercise Dex v2 without setup. | `npm run dev` renders no Turnstile widget and `getDexLlmConfig()` returns null. | The six v2 vars live in the **repo-root** `.env.local`, but `next dev` runs in `apps/web` and reads `apps/web/.env.local`. Copy them across, or load the root file from `next.config.ts`. |
| 13 | License is provisional ("All Rights Reserved"). | May change before public release. | Unchanged from the original entry. |
| 14 | **Local builds cannot measure fonts.** On this Windows machine `next build` emits no font preloads (empty next-font manifest, even on unmodified `main`); Vercel's Linux build emits three. | Font-loading changes cannot be measured from a local build as it is. | D-072. D-074 measured a preload change locally anyway by rewriting the HTML in flight to carry production's exact links (`<link rel=preload>` for the same three files); that works for preload order, not for changes to the font files themselves. A Vercel preview remains the real test. |
| 15 | **Opening Dex costs one ~100–160ms frame** at 4× CPU, with or without its entrance animation. Click-to-paint 112–296ms across runs. | A brief hitch on every open on slow phones; near INP's 200ms "good" line. | D-073 profiled it: Radix Dialog's mount (Presence reads computed `animationName`, FocusScope focuses — each forces style/layout). Removing it means keeping the dialog mounted, which reopens the Turnstile lifecycle D-059/D-060 fixed. |
| 16 | **Touch press states unverified on a real iPhone.** | `:active` was verified with a pointer press; CDP touch never triggers it. | D-072 adds the passive `touchstart` listener iOS Safari needs. Check on a device. |
| 17 | `animations/tokens.ts` durations drift from the CSS tokens (130/120, 220/200, 320/300, 560/550 ms). | None visible — only `/memory`'s Motion code reads `tokens.ts`. | globals.css is the source of truth (DESIGN_SYSTEM §8). Left deliberately (D-072, C22). |
| 18 | **The hero's project graph is two months stale.** `public/hero-face-3d.json` was last generated on 2026-08-13: 6 of today's 9 published projects (no HandCode, Warden or LinkedIn Writer) and 22 of 36 skills. | The hero's "network of the work" omits the three newest projects, including HandCode, first on the timeline. | Owner decision: `npm run hero:enrich --workspace=web` moves every inner node, by up to 0.24 world units. D-075's de-duplication enters the hero only on that run. Measured on a scratch copy, it moves the result by at most 0.020. |
| 19 | **Dex does not know the D-076 projects.** Its corpus still lists the older project set. | Asked about Waymark, the research-writing study, BRE or Agent Hub, Dex cannot answer from its cards. | Refresh `content/dex/` from the profile, under LAW-006 and the Dex guards. D-076. |
| 20 | **The D-076 projects reach production only after an ingest.** | Until then the live `/projects` shows the old set, and the dental page still shows its retired figures. | Owner: `DEPLOY_RUNBOOK.md` §2a with `--only=projects`, then redeploy. |

Resolved since the last review: the CV now exists (D-068); `/about`,
`/skills`, `/publications` and `/timeline` are built (D-063–D-065); `/projects`
filters by tag (D-067); the font-weight item was withdrawn as not a real win
(D-067); `CONTRIBUTING.md` describes the real branch workflow (D-067); the
phone nav overflow, the AA contrast failures and the favicon 404 (D-071);
`/skills` listing a project twice (D-075).

## Open Risks

- **Documentation drift.** This file is the proof it happens. The update protocol in [`AI_HANDOFF.md`](AI_HANDOFF.md) exists precisely to prevent it and was not followed here for roughly a year of work.
- **Silent degradation.** Limitation #1 is the pattern to watch: every Dex guardrail failed closed exactly as designed, so the product looked healthy while its best path was off. Fail-closed behaviour hides misconfiguration — anything that degrades silently needs a log line or a guard, not just correct behaviour.
- **Scope creep** for a "Personal Operating System" — keep priorities disciplined.
- **Single maintainer.** Every recurring cost must justify itself or be cut (product principle #5).

_Update this file whenever a limitation is added, resolved, or changes impact._
