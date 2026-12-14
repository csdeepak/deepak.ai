# Changelog

All notable changes to Deepak Labs are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/).

---

## [Unreleased]

### Added
- **Five projects (D-076):** Waymark, Research Communication Engine, Bob Reliability Engineer, Agent Hub and deepak.ai. Written only from the verified profile, each with its limits stated.

### Fixed
- **The dental project page (D-076)** no longer claims the retired 0.9233 bone-loss F1, the previous detector's 0.810 mAP or "four hospitals"; it now reports the image-blind control and the pre-registered lesion detector. `check:profile` now catches a retired decimal written with more digits.

### Fixed
- **`/skills` listed a project twice under a skill (D-075).** asmos appeared twice under each of Agentic AI, Multi-Agent Systems and AI Agents, and Dental AI twice under Computer Vision. Each was an audited skill addition later promoted into the project's own tags, and the merge never de-duplicated. The doubled counts also skewed the most-evidenced-first order: Deep Learning (3 projects) now ranks above Computer Vision (2), and the three ASMOS skills drop to the single-project tier where they belong. Skill names now compare case- and whitespace-insensitively everywhere on the page. The hero generator shared the bug through a private copy and now calls the same function; the committed hero data is unchanged.

### Added
- **`check:skills`**, in CI. It fails if any project would be listed twice under a skill. Proven to fail with the fix reverted.

### Changed
- **The seven design answers (D-074).** The hero's Dex pill has a gap between its icon and label. The hero headline and support line wrap like the rest of the site. The landing photo strip plays its entrance when it is seen, not off screen at load. Inline links share one underline that fades in. "Selected work" matches the other section headings, and each landing section has its own eyebrow. The hero sub-line cross-fades between beats.
- The JetBrains Mono preload was measured and kept: without it the hero poster paints ~80ms later.

### Changed
- **`db:ingest` is safe (D-073).** It plans before writing (`--dry-run`), never overwrites an item edited in the admin unless `--force`, takes `--only=projects,publications,timeline,settings`, skips unchanged items, and writes in one transaction — a failure part-way leaves the database untouched. Documented in `docs/DEPLOY_RUNBOOK.md` §2a, which had never mentioned the ingest.

### Fixed
- Dex refetched its suggested questions on every open (twice on a reopen); once per page now.

### Changed
- **Performance (D-072).** `/` First Load JS 157.5 → 122.8 kB: the landing's scroll reveal is CSS instead of Motion, and Motion loads only on `/memory`. The 3D hero stops rendering while scrolled out of view (script below the hero −96% on a phone). Gallery tiles no longer preload ahead of the hero poster. Lighthouse `/` mobile 65 → 79.
- **The theme switch is instant and atomic**, as is the nav's flip at the hero edge — both passed through 10–15 half-applied states before.

### Fixed
- Focus rings faded in from white; focus and anchor targets landed under the sticky nav; buttons showed the arrow cursor.
- The landing timeline's gap under its heading (a stray `margin: 0`), and the gallery's hover lift, which a filled entrance animation had blocked since it shipped.
- Carousels: arrows on rows that cannot scroll, clipped focus rings, cards cut off inside the phone screen edge.
- Reveal blocks reached before hydration sat blank (median 1.45 s on a throttled phone); returning with Back replayed reveals already seen.

### Added
- Press feedback on cards, chips and pills; balanced headings and fewer one-word last lines; a Dex entrance from the edge it lives on.

### Added
- **A mobile menu (D-071).** The five-lane nav made every page 498px wide on 320–430px phones, hiding Ask Dex and the theme toggle and letting the page pan sideways. Below 1024px the lanes, the footer's other routes, the CV and the theme toggle live in the bottom sheet `docs/04` §11 specified. Desktop is unchanged; `/` First Load JS is unchanged at 157.5 kB.
- **`check:profile`** — applies the resume system's retired-figure rule (`blocked_terms`, matched as `claimcheck.py` matches them) to the site's content and public PDFs, reading the owner's canonical profile through its own `profile_lib`. Local only: the profile is private, so CI prints SKIP.
- **Education on `/about`** — degree, university and years, from the canonical profile. They appeared nowhere on the site.
- **Per-page link previews and canonical URLs** (`lib/seo.ts`). Every project, post and page previewed as the homepage on LinkedIn and elsewhere. Project descriptions are now their LAW-003 question, ≤ 160 chars.
- A favicon — `/favicon.ico` 404'd on every page.

### Fixed
- **Dex described a Smart Door Lock face-recognition factor** the owner's profile marks do-not-ship (the face step is a timed placeholder). Corrected, along with HandCode's retired figures (now 917 tests, ten-point chaos suite, macOS CI, released on PyPI) and Dental AI's retired parameter count and U-Net/YOLOv12 mentions.
- **The PESU Vault repository link 404'd** — the repo's name ends in a hyphen.
- **Text contrast now meets the 4.5:1 floor `docs/03` promised.** The `faint` token measured 3.27:1. Lighthouse accessibility 94–96 → 100 and best practices 96 → 100 on the pages measured.
- The selected filter chip (3.21:1, a flat accent fill) is ink-filled; `/projects` and `/posts` no longer skip from h1 to h3; backtick spans in project prose render as code.

### Changed
- `memory/KNOWN_LIMITATIONS.md` brought current; D-068 – D-070 backfilled into `DECISIONS.md`, which had stopped at D-067.

### Added
- **Dex Phase 4 (D-062)** — published projects and posts are read live from the content layer and joined to the prompt as a separate labelled block, so Dex stops answering from a corpus frozen at 2026-08-04. Live citations resolve to the page itself (`/projects/<slug>`). Bounded at 24 projects / 15 recent posts / 420 chars, measured at ~9,322 tokens against a 40,000 budget.
- **`CLAUDE.md`** — working notes for AI assistants, including the traps that have already cost time (Python on Windows rewriting LF→CRLF, the dev server's `.next` lock, the two `.env.local` files, the admin's deliberate independence from `contentService`).
- **`check:dex-v2` is in CI** — flagged as worth doing since D-054. No secrets exist in CI, so the INFRA and LIVE sections skip themselves and the offline guardrails run.

### Fixed
- **The Turnstile error code is logged instead of discarded.** Dex v2's LLM path has never run in production: the widget renders but never produces a token, so every question fails closed to the v1 matcher. `error-callback` threw away the code Cloudflare passes it, so the product looked healthy while its best answer path was off. The underlying config is owner-side (`docs/32` Step 4).
- The grounding gate accepts live content ids. Without it, answers grounded in the freshest facts would have been rejected as ungrounded — the newest content would have been the least citable.

### Changed
- **`memory/KNOWN_LIMITATIONS.md` rewritten.** It still read "No application code exists. Tech stack undecided." for a deployed site with a working CMS.

- **Tag filtering on the Work index (D-067)** — filters the DOM rather than re-rendering a list, so no project data crosses the server/client boundary. A tag earns a chip only if it partitions the work: used at least twice and covering no more than 60% of projects ("Python" covers 8 of 9).

### Changed
- **One publish bar for all five content types.** The migration surfaced a real defect: the shared bar offered Publish on archived items, jumping straight back to live and skipping draft, and never offered the Restore that Posts always had. Now mirrors the Posts original across draft / published / archived.
- **`CONTRIBUTING.md` documents the real branch workflow** — it described Git Flow with a `develop` branch that has been untouched since the initial commit and sits 122 commits behind `main`.

### Removed
- Dead `--font-serif` declaration in `globals.css` — it pointed at `--font-newsreader`, which is never loaded, and no rule or component referenced it.


### Added
- **Three projects that existed on GitHub and nowhere on the site (D-066)** — HandCode (effect-safety control plane for LLM agents; 502 tests, nine-point chaos suite, CI on Linux and Windows), Warden (agentic-payments trust layer, Razorpay AI Buildathon 2026; 131 tests, live rail), LinkedIn Writer (style from a measured 116-post corpus).
- **The survey paper** — 47 papers reviewed 2021-2026, four authors, IEEE format. `/publications` had shipped empty the same day.
- **Five Dex knowledge cards** closing gaps `docs/31` section 7.2 documents as standard recruiter screens: open-source work, hackathons, deployment/CI experience, plus the two new projects.

### Changed
- **Measured results now surface.** Dental AI Pipeline gains mAP@0.5 0.810, bone-loss macro F1 0.9233, 58.3% exact FDI end-to-end, four-hospital external validation, 174 tests. ASMOS gains its causal ablation, second-tokenizer re-count and honest FLAT null. Both previously showed a problem statement and nothing measurable.
- **Ordering is now a narrative** — `timelineOrder` 1-9 from agent infrastructure to utility. `featured` narrowed from 8 of 9 to 4.

### Fixed
- **`db-ingest` silently dropped `timelineOrder`** — in the schema since D-058 Phase E, never ingested, so an ordering set in `site.ts` looked applied and was not.
- **`db-ingest` never carried publications** — the array existed in `site.ts` and the script only imported `projects`.


### Added
- **Publications and Skills CRUD (D-065)** — the last two admin stubs. `/admin/publications` was 21 lines reading "ships in the next sprint"; `/admin/skills` was 13. Both schemas had existed since D-043.
- **`/publications`** — the research shelf, each entry led by its plain-language summary rather than its abstract, with copyable BibTeX. Registered while empty on purpose: `docs/SESSION_START` section 6 asks for an empty shelf to be "visibly, unashamedly empty".
- **The Research nav lane now points at `/publications`** — it had been listed and self-hiding since the beginning for want of a page. Nav is now five lanes.
- **`getSkills()`** on the ContentService — `getCurrentSkills()` narrows to `current: true`, which is wrong for a full listing.

### Changed
- **`/skills` merges owner-authored enrichment by name.** A DB row upgrades a taxonomy entry with context/category/current; taxonomy-only skills are untouched; DB-only skills are appended. Enrichment adds, never replaces — making the database authoritative would have blanked a working page until 22 items were re-entered by hand.


### Added
- **Timeline/experience CRUD (D-064)** — `/admin/timeline` was a 13-line stub, so work experience could not be recorded at all. Full editor with version history, mirroring the Posts pattern. Publishing is gated on LAW-003 like every other content type.
- **`/timeline`** — the public career record, plus a short Experience list on `/about`. Both self-hide when nothing is published; `/timeline` is registered in the footer and sitemap but deliberately not a nav lane until it has content.


### Added
- **`/skills` (D-063)** — the owner's real 22-item skill taxonomy, which until now lived in a build script and was rendered only as dots in the 3D hero. Skills evidenced by shipped work link to the projects that prove them; self-reported skills sit in separate labelled groups.
- **`/about` (D-063)** — the page an evaluator looks for by name. "The record" counts are computed from published content at build time, never hand-written.
- **`content/skills.ts`** — one source of truth for the taxonomy, imported by both the hero pipeline and the page so they cannot drift.

### Fixed
- **`/memory` was a blank screen.** 724 lines implementing the project's north-star concept shipped broken: `AnimatePresence mode="wait"` completed its exit animation but never removed the exiting child, so the reconstruction never mounted. Only `mode="wait"` in the codebase, which is why nothing else showed symptoms.
- **The hero's "Read the memory" CTA went to `/projects/asmos`.** Now "Enter the memory", pointing at `/memory`.

### Changed
- **Nav: two lanes → four** (Work | Skills | Posts | About). `/memory` and `/gallery` were live but effectively invisible — `/memory` was in no registry at all, reachable only by typing the URL. Both now reach the footer and the sitemap.


### Added
- **Dex is reachable from every public page (D-061).** `DexNavTrigger` (the presence dot, per `docs/14`) in the nav; `DexContextChip` ("Ask Dex about <project>") on project detail pages, the entry point `docs/12` specified and nobody built; ⌘K/Ctrl+K opens Dex. Previously `DexTrigger` appeared exactly once, in the hero CTA row, and that copy fades out one viewport in.
- **"Selected work" on the landing page** — real project cards, featured-first, between Mission and the posts. The landing had shown zero project cards; the only project presence was six bare titles in the Timeline.
- **Prev/next project navigation and an "All projects" return** at the end of each project detail page, plus a primary Source-code/Live-demo action row beside the title.
- **Structured data (JSON-LD)** — `Person` + `WebSite` on the landing, `SoftwareSourceCode`/`CreativeWork` per project, `BlogPosting` per post, cross-linked by `@id`. The site previously emitted none, against its own "machine-readable by default" principle.
- **`lib/text.ts` + `services/normalize.ts`** — Unicode pseudo-bold (U+1D400–U+1D7FF, plus the Letterlike Symbols holes) mapped back to ASCII on the public read path. 263 such characters were live in post content, where they break screen readers, search indexing and Ctrl+F.
- **`npm run check:typography`** — 22-case guard covering the mapping, idempotency, and the service wiring (including that slugs and dates are left alone). Wired into `ci.yml`.

### Changed
- **`ProjectCard` is scannable.** The summary clamps to 3 lines and the existing `tags[]` now render, with year/role/status in a pinned meta row. Cards measured 424–729px tall with 567–1027 characters and no stack visible on the one page whose job is comparison.
- **Hero shortened 400vh → 320vh** without touching the guided flight: `BEAT.diveEnd` 0.60 → 0.50 holds the flight's scroll distance at exactly 160vh, preserving D-058 Phase B's owner-confirmed dwell tuning, while the untuned face-and-dive prologue drops 240vh → 160vh.
- **`sitemap.xml` lists every published project and post**, with per-item `lastModified`. It previously advertised 4 index URLs and no content.
- **Touch targets** — nav lanes were 16px tall and footer links 17px; both now clear the 24px WCAG 2.5.8 floor comfortably. Theme toggle 32 → 44px.
- **Mobile hero legibility** — the support paragraph measured at y=394–538 on a 375×812 phone while the legibility scrim only began at y=536, leaving 60%-opacity text unprotected over the brightest part of the face. Mobile now has its own scrim curve; the tuned desktop scrim is unchanged.
- The landing's "Posts" carousel excludes the featured posts shown directly above it — the same posts were rendering twice on one page.
- `/api/dex/suggested` sends `s-maxage`/`stale-while-revalidate`; it returns identical static JSON to every visitor and had no cache headers.
- Mission's section heading is an `<h2>` — `aria-labelledby` pointed at a `<p>`, so the landing skipped from `<h1>` to `<h3>`.
- Footer outbound links carry `rel="me noopener noreferrer"` and open in a new tab.

### Fixed
- **`FLIGHT_START` was a hand-copied `0.6`** duplicating `BEAT.diveEnd` with only a comment tying them together. Retuning the beats would have desynced the flight silently; it is now derived.
- **⌘K was bound to a command palette that no component rendered.** `CommandPaletteListener` is removed along with the dead `paletteOpen` store state; `KeyboardShortcuts` opens Dex instead, and ignores the keypress while the visitor is typing.

## [0.9.0-alpha] — Rich Metadata + Media Sprint (typed optional fields · Cloudflare R2)

### Added
- **`docs/28-RICH_METADATA_AND_MEDIA.md`** — field matrix (per-type optional field sets, editor controls, rendering homes) + media architecture; D-048/D-049 rationale.
- **Rich typed columns (D-048)** on `projects` (overview, start/end dates, context, role, collaborators[], liveUrl, videoUrl, outcomes[], skillsLearned[]), `publications` (pubDate, pubStatus, arxivUrl), `timeline_entries` (place, highlights[]), `skills` (category, sinceYear). All optional, all self-hiding (LAW-008). No JSONB bag, no custom-field builder (D-043 upheld).
- **Media pipeline (D-049 — Cloudflare R2):** `media`, `content_media` (typed cover/gallery/attachment roles + reference-checked delete), `content_links` tables; migration `0002_romantic_martin_li.sql` with `ck_image_has_alt` CHECK + `uq_content_media_cover` partial unique index.
- **`lib/media/`** — `storage.ts` (R2 S3 client, server-only), `validate.ts` (magic-byte sniff + size limits + sharp EXIF strip), `url.ts` (env-derived public URLs).
- **`actions/media.ts`** — `uploadMedia` (auth-gated, alt-text-required for images) + reference-checked `deleteMedia`; **`/admin/media`** library page + upload form + `queries/media.ts`.
- **Enriched Project editor** — grouped Basics / Body / Dates & Context / Links / Skills / Media / Advanced; `StringListEditor` (structured add/remove rows), `MediaPicker` (attach library assets). Version snapshot + restore extended to the new fields + media (round-trip verified).
- **Public Project detail rendering** — cover, duration, context/role/collaborators, overview, gallery, outcomes, "What I learned", live/video/PDF evidence, each self-hiding.
- **`scripts/media-backup.ts`** (`npm run media:backup`) — one-command mirror of the entire R2 bucket to local disk (never vendor-hostage).
- `next.config.ts` R2 host allow-list for `next/image`; `.env.example` + README "Media / R2 setup" (bucket, CORS, credentials, backup); OWNER_CONTENT_CHECKLIST optional-enrichment note.

### Changed
- `db-content.ts` reads the rich scalar columns on every project query and loads media on the detail path; `types/content.ts` gained the optional fields + `MediaAsset`/`ExternalLink`. `db-ingest.ts` maps the new fields (empty when absent — no invented values).
- Removed a dead `getFormData` prop thread through `PublishBar`; cleared pre-existing unused-import warnings in `overview/page.tsx` (zero-warning build).

### Budgets
- `/` 152 kB (unchanged); `/projects` 106 kB (unchanged); `/projects/[slug]` 106 → 111 kB (+5 kB `next/image` on the detail route — the required optimization path). three.js, admin, and aws-sdk all absent from every public First Load JS (CI guards pass).

### Decisions
- **D-048** — Rich typed metadata field matrix (accepted; `skillsLearned` dedicated-field amendment).
- **D-049** — Media storage: Cloudflare R2 + `media` schema (accepted; env-only creds + one-command backup + upload constraints).

## [0.7.0-alpha] — DB Sprint (decade-horizon schema · Drizzle · Docker · ingest · ContentService)

### Added
- **`docs/09-DATABASE.md`** — decade-horizon schema document: CTI design rationale, cognitive spine tables, relations taxonomy, lifecycle state machine, FTS, pgvector embeddings, migration story, tooling decisions.
- **Drizzle ORM schema** (`apps/web/src/db/schema.ts`) — 9 tables: `content_items` base spine + CTI child tables (`projects`, `publications`, `posts`, `timeline_entries`, `skills`), `abandoned_branches`, `relations`, `site_settings`.
- **D-043 binding constraints** in migration SQL: lifecycle-aware LAW-003 CHECK (`question` required only for `published` state; drafts freely saveable), self-relation guard, unique `(from_id, to_id, kind)` triple, 10 performance indexes.
- **Docker Compose dev database** (`docker-compose.dev.yml`) using `pgvector/pgvector:pg17` on port 5433 (avoids collision with local Postgres on 5432).
- **Migration** (`apps/web/src/db/migrations/0000_fair_silver_surfer.sql`) — all tables, FKs, D-043 constraints, and indexes in one idempotent file.
- **Lazy DB singleton** (`apps/web/src/db/index.ts`) — `getDb()` only instantiates the pool on first call; module import never attempts a connection.
- **`db-content.ts`** — full `ContentService` implementation via Drizzle; 3-query-per-collection pattern (no N+1): base JOIN + batched branches + batched relations.
- **`services/index.ts`** — `CONTENT_SOURCE` env-var selector: `file` (default) uses the existing file-backed service; `db` routes to Drizzle.
- **`scripts/db-ingest.ts`** — idempotent upsert (ON CONFLICT DO UPDATE) of all 18 projects + site settings from `content/site.ts`.
- Root `package.json` forwarding scripts: `db:generate`, `db:migrate`, `db:ingest`.
- `dotenv` loaded at the top of `drizzle.config.ts` and `db-ingest.ts` — DB scripts work from WSL without manual env-var export.
- `.env.example` updated with `CONTENT_SOURCE` and `DATABASE_URL` documentation.

### Changed
- `/projects` page and `[slug]` page now import from `@/services` (ContentService selector) instead of `@/services/local-content` directly.

### Decisions
- **D-043** — Convergence: Option B (CTI). Three binding conditions: CTI hidden behind ContentService interface; lifecycle-aware LAW-003 CHECK; schema-level relation constraints (no self-relations, unique triples).
- **D-044** — Drizzle ORM (TypeScript-native, SQL-transparent, boring-technology approved).
- **D-045** — Docker Compose for local dev DB (pgvector/pg17, port 5433).

## [0.6.0-alpha] — Launch readiness (release gates · deployment · /projects)

### Added
- **`OWNER_CONTENT_CHECKLIST.md`** (repo root) — the single ordered list of every field the owner must write to make the Tier 0 site deployable: each with file+line, purpose, docs/24 constraints (tone/tense/banned-vocab), the R4 pass protocol, and a guiding question. Covers `site.ts` copy, the inline section headlines, per-project `question`/`abandonedBranches`, and the deploy-blocking ASMOS memory. No placeholder copy was written into `site.ts` (LAW-008).
- **`RELEASE_CHECKLIST.md`** (repo root) — the remaining human gates for the Landing V2 release (content fill, R4 copy tests, real ASMOS memory, look-dev sign-off) + the engineering re-verify steps and the exact first-deploy command sequence. The ASMOS scaffold is a hard, physical release gate here.
- **`docs/10-DEPLOYMENT.md`** — the deployment plan (D-041): vendor comparison (Render primary · Railway · Vercel+Neon) judged against the one-maintainer/decade/monolith-with-workers constraints, domain/DNS, environment strategy, CI pipeline, caching/CDN posture, rollback story, and exactly what changes when the database (docs/09) arrives — designed so the DB is an addition, not a re-architecture.
- **Deployment config:** `render.yaml` (Render Blueprint — web service now; Postgres/worker/cron stubs documented for docs/09), `.github/workflows/ci.yml` (typecheck + build + a scripted **three.js First-Load guard** — CI verifies, the PaaS deploys), `.env.example` (future secret shape; none needed for Tier 0), and a README "Deployment" section with the owner's first-deploy steps.
- **`/projects` Work pages** (Index + Detail archetypes, docs/24 Part 10): the index reads real content through the `ContentService` and renders an honest, designed **empty state** at zero content (no dummy projects, no fake counts); the detail structurally carries the cognitive spine — the **question** that created it (LAW-003, always shown), **abandoned branches** (LAW-004, self-hides when empty), and **evidence** links (Law 6, from `repoUrl` + relations to built routes only — no dead links). New primitive: `EmptyState`.
- `Project` content type extended additively (D-042): `question: string` (required — LAW-003) and `abandonedBranches?: AbandonedBranch[]` (LAW-004). `problem` kept as-is; full Project↔Memory convergence deferred to docs/09.

### Changed
- **Graceful-absence global navigation** (LAW-008): nav lanes and footer links now filter through one shared `BUILT_ROUTES` registry (`constants/routes.ts`) — a link appears only when its page is built; unbuilt routes self-hide (no 404s from chrome, no "coming soon", no dead code). `/projects` is now built, so the "Work" lane and footer link return automatically; everything else stays hidden until it ships.

### Decisions
- **D-040** — v1.5 deferral: the full 3D hero, the Twin, Dex, and all 3D/Blender asset work are frozen until after the launch path; the launch is Tier 0 only. `features/hero-scene/` untouched (stays dev-only at `/dev/hero`).
- **D-041** — deployment vendor: **Render** recommended as primary (pending owner ratification); Railway and Vercel+Neon compared.
- **D-042** — Project model extended with the cognitive spine; Project↔Memory convergence deferred to docs/09 as an explicit open question.

### Verified
- `npm run typecheck` + `npm run build` clean, **zero warnings**, all routes static; `/` held at 152 kB; `/projects` 106 kB, `/projects/[slug]` fully static (SSG). **three.js confirmed absent from First Load JS** across `/`, `/projects`, and `/projects/[slug]` (manifest cross-check). `features/hero-scene/` untouched.

### Landing Experience — full rebuild (product-experience sprint)
- The landing is rebuilt around the live workspace scene as a four-beat story: **Arrival** (identity inside the scene, scroll-choreographed sub-line tracking the scene acts), **Mission** (the researcher-engineer thesis as large editorial type + Build/Research/Explain pillars), **Evidence** (the six domains of work as a hover-alive system + honest status + graceful trust seeds), **Collaborate** (the quiet close). Answers who / what / why-different / why-trust / what-to-explore.
- The hero scene is integrated into `/` in a new **`ambient` mode** (graph = atmosphere, no placeholder node labels/proxies leak to visitors — no-fake-data); the scene runtime is unchanged. Tier-0 floor = the server-rendered Arrival (LCP = headline text; three.js still absent from First Load JS; `/` at 152 kB).
- Removed the five thin self-hiding sections (Featured Work, Research Highlight, Current Focus, Latest Posts, Contact Strip); their intent is merged into Evidence + Collaborate. No project dump on the landing (curiosity over listing); no internal links to unbuilt pages (no dead ends).
- Added: honest `mission` + `domains` copy in `content/site.ts` (real material, owner-editable, R4-gated); an ambient-sound **placeholder** toggle (bible §7.6, off by default, no audio yet).

## [0.5.0-alpha] — V2 Design Bible + Hero Scene V2 (Sprint HS-1)

### Added
- **Deepak Labs V2 Product Design Bible** (`docs/24-DESIGN_BIBLE_V2.md`, D-039) — the definitive redesign spec: the workspace-as-scene thesis, dark-first identity, committed color/type systems, the "settle" motion language, the Digital Twin & Dex specs, IA/navigation, all 15 pages via a 5-archetype system, the full admin CMS, accessibility and performance standards. Frozen as the implementation target.
- **Hero Scene V2 boot sequence** (bible §6.2, Act I): a headless `SceneDirector` drives `bootProgressRef` 0→1 — the "workspace comes online" moment. Once per session (sessionStorage), ≤1.1s, skippable on first scroll/pointer/key, instant under reduced motion (synchronous init + `invalidate()` for demand frameloop).
- **Luminance-not-hue knowledge graph** (bible §6.4): nodes are now unlit (brightness = recency, like data in a dark room); the accent appears only on the active node; a staggered boot draw-in assembles the graph outward from the Twin (recency-as-proximity); groups illuminate as their act is reached; Dex awakens (resting→curious→active) with the narrative. Still 2 draw calls; instances rewrite only while booting or on change (calm at rest).
- Shared `features/hero-scene/shared/ease.ts` (smoothstep / node-reveal) so boot math is defined once.

### Changed
- **Design tokens → V2, dark-first** (`globals.css`, D-039): the palette is now committed (not provisional). Dark is the default identity; light ("Paper") is a first-class equal. New `--scene-*` light/material tokens read live by the scene. Motion tokens updated to bible §12.2 (fast 130 / base 220 / slow 320 / narrative 560 + `settle` easing). `next-themes defaultTheme="dark"`.
- Light rig and Twin/bench materials tokenized — **no hex now lives in scene code** (fixes a D-025 violation); cool key + the single warm task-light per bible §6.5.

### Verified
- Typecheck clean; changed files lint clean; production build succeeds (static generation OK); **three.js remains absent from First Load JS** (tier-gated lazy chunk); shipped landing re-themes to dark-first with First Load JS unchanged.

### Added (previous session, unreleased)
- Personal OS Runtime architecture (`docs/23-PERSONAL_OS_RUNTIME.md`, D-038) — the permanent runtime spine: a two-plane Kernel (Event Bus for choreography + Capability Registry for typed queries) coordinating ten runtimes (Experience, Knowledge, Motion, Navigation, AI/Dex, Content, Analytics, Theme, Accessibility, + Bus). Includes the event catalog, capability contracts, event-flow choreographies, the single-writer ownership law, data/state ownership map grounded in the codebase, bulkhead failure recovery with the floor principle, open/closed extension strategy, and an incremental adoption plan. The brief's "event bus only" instruction is overridden with reasons (queries need request→response, not fire-and-forget); the Hero Runtime is reclassified as an unmodified client of this OS.

## [0.4.0-alpha] — Sprint H-01: Hero Runtime Foundation

### Added
- `features/hero-scene/` — the complete runtime infrastructure per docs/22 (D-037): tier gate (RM/save-data/memory/WebGL2 probe before any 3D byte), scroll bridge (native scroll → refs, acts as thresholds), pointer bridge, camera rail (CatmullRom stand-in over five act stations, damped, RM stations model, focus-driven aim), performance governor (DPR-first degradation → bible shedding order → timed recovery), anchor projector (rest-point-only screen projections), focus proxies + scene overlay (DOM captions, aria-live hover labels), scene error boundary + context-loss guard (tier ladder as error architecture), asset manifest/loader contracts (Draco/meshopt/KTX2 paths, versioned CDN scheme), placeholder objects (instanced 24-node graph + merged edges in 2 draw calls, Twin capsule + bench + dock marker, breathing Dex with the scene's only small caster, particles-render-nothing with the emitter API), Leva dev controls (production-stripped), `/dev/hero` laboratory route (404 in production).
- Dependencies: three 0.185, @react-three/fiber 9.6, @react-three/drei 10.7, leva 0.10, @types/three.

### Verified
- Typecheck + build clean, zero warnings; three.js absent from all First Load JS (lazy chunk confirmed); shipped landing untouched.
- Hero Scene Architecture (`docs/17-HERO_SCENE_ARCHITECTURE.md`) — the hero redefined as an interactive 3D scene: scene/object hierarchies (data-driven knowledge graph, the stylized Twin at a workbench, Dex as a spatial entity), scroll-scrubbed camera rail with five acts, lighting system, full interaction model (hover/keyboard-with-focus-proxies/touch/reduced-motion stations), performance budgets as release criteria, asset pipeline with owner sign-off gates, and a three-tier fallback ladder where the shipped Sprint 1 hero is Tier 0.

- Hero Scene Bible (`docs/18-HERO_SCENE_BIBLE.md`) — full creative direction (D-032): per-object bible, Twin style system with likeness gate, Dex life cycle with citation-trail illumination, graph luminance logic + growth-on-publish, five-shot camera grammar, lighting bible (separation light, time-of-day), particles-as-information taxonomy, motion bible, 5%-step scroll timeline, performance/accessibility/asset bibles, Hero v2/v3 visions.
- Hero Art Direction (`docs/19-HERO_ART_DIRECTION.md`) — eight divergent directions fully attributed and ranked; **"The Drafted Laboratory"** hybrid (Warm Lab × Drafting Space) ratified as D-033 with tier-continuity as the decisive argument and a 5-frame gate #1 packet defined.
- Hero Moodboard Specification (`docs/20-HERO_MOODBOARD.md`) — the look-dev contract (D-034): material family with roughness targets, lighting rig in Kelvin, lens settings, governed absences (no bloom / no mirrors / no in-scene glass), negative-space law, DOM typography with leader-line annotations, licensed micro-details, 16-tile reference list, acceptance checklist.
- Blender Production Pipeline (`docs/21-HERO_BLENDER_PIPELINE.md`) — the artist's handbook (D-035): Blender/runtime boundary ("the .blend is not the scene"), asset slate (Twin, bench set, camera rail — everything else is procedural), collections/naming/QC, 23-bone rig contract, five animation clips, LOD chain, hard poly/texture budgets, glTF→Draco→KTX2 export chain with per-GLB size targets, production start order.
- Hero Runtime Architecture (`docs/22-HERO_RUNTIME_ARCHITECTURE.md`) — engine ratified as React Three Fiber (D-036, closes the docs/06 queue item): scene-as-enhancement-layer principle, tier gate before any 3D download, three state domains, native-scroll rail sampling, GSAP/Motion division of labor, instancing (graph in 2 draw calls), progressive LOD with never-swap-while-observed, PerfGovernor with DPR-first degradation, FocusProxies at rail rest-points, error ladder where every failure resolves to a designed lesser tier, explicit memory disposal contracts.

### Changed
- Decisions D-030/D-031 logged: owner supersession of D-020 (likeness ban lifted for a stylized, non-photoreal hero representation only), D-026 (typographic hero demoted to Tier 0 fallback, retained verbatim), and D-027 (hero-scope findings); D-016 amended for the hero scene only. Vocabulary: "the Twin" = the 3D representation; "Dex" remains the AI.
- `specs/landing.md` → v1.2: §2.1 superseded by docs/17; S2–S8 unchanged.
- `docs/17` refined by the bible in three named places (separation hairlight, time-of-day key lighting, particle taxonomy) — logged in D-032.

## [0.3.0-alpha] — Sprint 1: Landing Page Implementation

### Added
- Landing page implemented per `specs/landing.md` v1.1: Hero (CSS-only entrance, graph motif with once-per-session draw-in under R2 guardrails, R5 staleness rule), Featured Work, Research Highlight, Current Focus, Latest Posts, Contact strip (v1.0 resolution beat per R3), sitemap-of-record Footer with build-date freshness stamp.
- Reusable additions: `CopyButton` (flagship micro-interaction), `ThemeToggle`, CSS `animate-entrance` utility, local `ContentService` implementation over typed `content/` files, proper 404 page per IA error grammar.
- Implementation patterns logged as D-029 (CSS-first LCP, Motion pathLength over GSAP for the motif, data-driven graceful absence, build-date stamps).

### Changed
- Nav shell: 4 lanes + theme toggle; footer shell replaced by the real Footer.
- Landing sections self-hide until real content exists — no fake data renders anywhere.

### Notes
- Not rendered by design: Dex Preview (v1.5, D-004) and News slot (v2, D-006) — graceful absence.
- Public release gated on: real content, R4 identity-sentence tests, R2 motif hallway test.

## [0.2.0-alpha] — Documentation Stack + Frontend Foundation

### Added — Sprint 0: Frontend Foundation
- Frontend stack ratified in `docs/06-TECH_STACK.md` (Next.js App Router, TypeScript strict, Tailwind v4, Motion, GSAP lazy-only, Lucide, next-themes, Radix-based primitives, Zustand) — D-028.
- `apps/web` application in the npm-workspaces monorepo: design tokens as Tailwind v4 `@theme` (three-tier system, provisional color primitives), layout system (Container/Section/Grid, nav/footer shells), motion recipes with global reduced-motion parity, UI primitive scaffolds (Button, Card, Badge/Tag, Input, Dialog, Sheet, Tooltip, Skeleton, Portrait), content-variant scaffolds (ProjectCard, PublicationRow, PostRow, Timeline, Prose), content types + interface-only content service, command-palette ⌘K wiring, Dex feature boundary (graceful-absence placeholder).
- Build verified: compile + lint + typecheck + static generation.

### Added — Documentation
- Product Requirements Document (`docs/02-PRODUCT.md`) — the single source of truth for product scope, with strategic assessment, personas, prioritization tiers, metrics, risks, and constraints.
- Vision document completed (`docs/01-VISION.md`).
- Feature catalog prioritized into P0/P1/P2 tiers (`docs/05-FEATURES.md`).
- Product decisions D-004–D-006 logged (phased delivery; Posts as publishing, not social; News rescoped as "Radar" and deferred to v2.0).

- System Architecture Document (`docs/11-SYSTEM_ARCHITECTURE.md`) — the technical source of truth: 20 sections, trade-off analysis, diagrams, and appendices.
- Architecture decisions D-007–D-014 logged (modular monolith; PostgreSQL + pgvector + FTS; RAG AI; cached GitHub; Postgres search first; managed PaaS; object storage + CDN; single-admin auth with future-ready RBAC).
- Experience Architecture (`docs/12-EXPERIENCE_ARCHITECTURE.md`) — the experience source of truth: visitor journey, per-page purposes, navigation philosophy (command palette), motion doctrine with 15 technique verdicts, Digital Twin experience design, accessibility strategy, risks.
- Experience decisions D-015–D-017 logged (Twin represents-never-impersonates; motion teach-structure-not-perform verdicts; persistent nav + Cmd/K palette + contextual graph).
- Design System & Visual Language (`docs/03-DESIGN_LANGUAGE.md`) — brand identity, typography (Inter + JetBrains Mono), "Graphite & Paper" color philosophy with single accent, layout system, component language, iconography, glass/3D/photography charters, data-viz style, accessibility floors, responsive behavior, 25 design laws, 15 anti-patterns. The Twin is named **Dex**.
- Animation Guidelines ratified (`docs/08-ANIMATION_GUIDELINES.md`) — motion tokens, context rules, Dex motion, reduced-motion parity mapping, performance rules.
- Design decisions D-018–D-020 logged (design language ratified; Twin named Dex with presence-dot identity; glass finalized to two surfaces with liquid glass permanently rejected + 3D dormant charter).
- Information Architecture & UX Blueprint (`docs/04-INFORMATION_ARCHITECTURE.md`) — sitemap/routes, content model with closed relation taxonomy, navigation architecture, page blueprints for ~20 surfaces, 9 user flows, search architecture, Dex placement, empty/error states, mobile-intentional design.
- IA decisions D-021–D-022 logged (4-lane nav + 3-level depth + relation taxonomy; landing capped at 8 sections with Mission/News-preview cuts).
- Master Wireframe Specification (`docs/13-WIREFRAME_SPEC.md`) — 5 screen archetypes, structural specs for ~26 screens with ASCII layouts, component/interaction/layout inventories, responsive blueprint, cross-cutting loading/empty/error states, implementation notes for high-fidelity design.
- Wireframe decision D-023 logged (archetype system; brief's 12-section landing reconciled onto D-022's 8; closed sticky list; load-more over infinite scroll; triage-grade mobile admin; alt-text enforced at media library; full content export in admin settings).
- Brand Identity & Visual DNA (`docs/14-BRAND_IDENTITY.md`) — brand narrative, personality dials, visual DNA, typography/motion identity, logo direction (wordmark-first + monogram), icon/photography/illustration charters, Dex brand sheet, brand voice with banned vocabulary, design vocabulary (plain places, coined inventions), brand anti-patterns, 5–10 year evolution policy.
- Brand decision D-024 logged (wordmark-first with dL monogram; dot reserved for Dex; navigation renaming rejected; drawn-line as sole illustration language; no generative/AI-enhanced imagery anywhere).
- Design Token System & Component Architecture (`docs/15-DESIGN_TOKENS.md`) — framework-agnostic foundations (spacing, sizing, type, radius, z-bands, motion, delays, focus, a11y — all non-color values ratified), three-tier color token architecture (hex deferred), motion recipes with reduced-motion equivalents, layering contracts, component architecture for 24 families with universal contracts, composition rules, governance model.
- Token decision D-025 logged (three-tier architecture; per-domain color groups rejected; Avatar rejected for Portrait; one overlay contract; Cards+Rows as the only content-display families; closed-sets governance).
- Sprint 1: Landing Page master specification (`specs/landing.md`) — the first Specified feature: 8-beat narrative storyboard, deep section specs with hero fully detailed, scroll choreography, motion strategy with numeric budget, content strategy, independent mobile design, accessibility checklist, performance budget, implementation notes.
- Landing decision D-026 logged (typographic hero with the drawn graph motif replacing the requested 3D portrait; 85vh hero; ambient field declined; ≤3 narrative motions per session; claims-in-S1-only rule).
- Landing Page design review (`docs/16-LANDING_REVIEW.md`) — full scorecard (84/100), deep per-section review, hero/motion/AI/performance/accessibility/originality reviews, risk analysis, verdict: Approved with Changes.
- Landing spec amended to v1.1 (R1–R6): chevron cut; graph-motif guardrails + kill criterion; v1.0 ending choreographed; identity-sentence test protocol; hero staleness rule; S2/S5 differentiation, peek clamps, palette hint, Dex-offline state (D-027).

### Changed
- `ROADMAP.md` — Phases 0–1 marked complete; Phase 5 restructured around PRD tiers.
- `docs/06-TECH_STACK.md` — reframed as "awaiting ratification"; architecture-level datastore/hosting decisions recorded, concrete vendor picks deferred.
- `memory/ARCHITECTURE.md` — rewritten from "undecided" to the decided architecture.
- `docs/README.md` — indexed the new architecture document.
- `memory/` files synchronized (CURRENT_STATE, AI_HANDOFF, FEATURE_STATUS, DECISIONS).

## [0.1.0-alpha] — Repository Initialization

### Added
- Initial monorepo directory structure (`apps/`, `packages/`, `docs/`, `memory/`, `specs/`, `prompts/`, `scripts/`, `assets/`).
- Root documentation: `README.md`, `CONTRIBUTING.md`, `ROADMAP.md`, `CHANGELOG.md`, `VERSION.md`, `LICENSE`, `.gitignore`.
- Architecture and product documentation templates in `docs/`.
- AI-facing context files in `memory/`.
- Feature specification templates in `specs/`.
- Per-tool prompt directories in `prompts/`.
- Repository conventions, standards, and versioning strategy.

[Unreleased]: https://example.com/compare/v0.1.0-alpha...HEAD
[0.1.0-alpha]: https://example.com/releases/tag/v0.1.0-alpha
