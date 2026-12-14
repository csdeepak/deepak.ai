# Current State

> Keep this file current. Update it after every significant piece of work.

**Last updated:** 2026-12-14 (D-076 — four new projects, the dental page
corrected)

## D-076 — new projects (latest)

On `feat/d-076-new-projects`, **pending owner review**. Details:
`DECISIONS.md` → `D-076`.

- **Four projects published:** Waymark, Research Communication Engine, Bob
  Reliability Engineer and deepak.ai itself. A fifth profile project is left
  out: its repo is private and this repo is public. Each `question` is a draft for the owner
  to confirm (LAW-003).
- **The dental page no longer claims** the retired 0.9233 bone-loss F1, the old
  0.810 detection score or "four hospitals".
- **`check:profile` catches longer decimals** of a retired figure.
- **Owner, after merge:** ingest the projects (`DEPLOY_RUNBOOK.md` §2a,
  `--only=projects`), then redeploy; regenerate the CV.

---

**Last updated:** 2026-10-13 (D-075 — `/skills` stops listing a project
twice)

## D-075 — one skill, one listing

On `fix/d-075-skills-evidence-dedup`, off `main`, **pending owner review**.
Details: `DECISIONS.md` → `D-075`.

- **`/skills` duplicates 4 → 0.** asmos was listed twice under three skills
  and Dental AI twice under Computer Vision. Each was an audited skill
  addition that had since been promoted into the stored tags. The dev
  console's four duplicate-key errors are gone, and the "most-evidenced
  first" order is now honest: Deep Learning above Computer Vision, and the
  three ASMOS skills drop to the single-project tier.
- **Skill names compare case-insensitively** through one `skillKey`, as the
  enrichment merge already did.
- **Production needs only a deploy** — `/skills` is static, the fix is code.
- **The hero generator** had a private copy of the bug and now shares the
  fixed function. **`public/hero-face-3d.json` is not regenerated.** It is two
  months stale anyway (6 of 9 projects), which is KNOWN_LIMITATIONS #18 and an
  owner call.
- **New guard `check:skills`** (CI), proven to fail with the fix reverted.

---

**Last updated:** 2026-10-13 (D-074 — the seven design questions, answered)

## D-074 — design answers

**Merged to `main` in PR #19.**
Details and every before/after number: `DECISIONS.md` → `D-074`.

- **The owner said yes to all seven of D-072's design questions.** The hero's
  Dex pill has an 8px icon gap (was 0); the hero wraps like the rest of the
  site (the phone support line no longer ends on one word); the landing photo
  strip plays its entrance when it is seen, not off screen at load; inline
  links share one underline that fades in; "Selected work" matches the other
  section headings (20px → 32/56px) and every section has its own eyebrow;
  the hero sub-line cross-fades between beats.
- **The JetBrains Mono preload stays.** Measured: without it the hero
  poster's LCP is ~80ms later (median of 15 per arm, later in every pair).
- **Found, not fixed:** `/skills` lists a project twice in 4 evidence lists in
  production (tags and audited additions are joined without de-duplication).
  Fixed in D-075.
- The posts rows' new headers were checked on the PR preview: 32px phone /
  56px desktop, eyebrows "The writing" and "Latest".

---

**Last updated:** 2026-10-13 (D-073 — a safe ingest, and the Dex open
measured)

## D-073 — safe ingest

On `feat/d-073-safe-ingest-and-dex`, stacked on D-072, **uncommitted**.
Details: `DECISIONS.md` → `D-073`.

- **`db:ingest` is safe to run against production now.** It plans before it
  writes (`--dry-run`), never overwrites an item edited in the admin unless
  `--force`, can be scoped (`--only=timeline,publications`), and writes in one
  transaction. Verified five ways against a real Postgres.
- **This unblocks owner action #1 below**, with the exact command in
  `docs/DEPLOY_RUNBOOK.md` §2a:
  `DATABASE_URL=<neon> npm run db:ingest --workspace=web -- --dry-run --only=timeline,publications`,
  then the same without `--dry-run`, then redeploy.
- Dex no longer refetches its suggested questions on every open (2 → 0
  requests per reopen). Its ~100–160ms mount frame is Radix Dialog itself;
  measured and documented, not removed.

---

**Last updated:** 2026-10-13 (D-072 — performance and the feel of moving
through the site)

## D-072 — performance and feel (latest)

On `perf/d-072-performance-and-polish`, **uncommitted, pending owner review**.
Full reasoning, every before/after number and the honest limits:
`DECISIONS.md` → `D-072`.

- **`/` First Load JS 157.5 → 122.8 kB** — the landing reveal is CSS, and
  Motion now loads only on `/memory`.
- **The 3D hero stops drawing once scrolled out of view** — script below the
  hero −96% on a phone; ~4 → ~57 fps there on desktop (software GL).
- **Lighthouse `/` (mobile, median of 3): 65 → 79**, LCP 5.5 → 3.5 s.
- **Fifteen feel details**, each with a measured before/after: focus rings in
  their final colour and never under the nav, pointer cursors, an atomic
  theme switch and nav flip, the timeline gap restored, the gallery hover
  that never played, press states on touch, carousels without dead arrows
  or clipped rings, balanced headings, no reveal replay on Back, a Dex
  entrance. The hero is unchanged.
- **Gates:** typecheck clean · build exit 0, no new warnings · `/` 122.8 kB
  ≤ 170 · `check:dex` 34/34 · `check:typography` 22/22 · `check:content` 0
  problems · no hydration warnings in dev on 7 page/viewport checks ·
  `check:profile` red only on the public CV (D-071 owner action).

### Owner decisions waiting (from the Decision agent) — answered in D-074

An 8px icon gap in the hero's Dex pill · balanced wrapping for the hero
headline · scroll-triggered pop-in for the landing photo strip · one
canonical inline-link style · 56px section headings on `/` · a Vercel
preview to measure the mono-font preload · a cross-fading hero sub-line.
D-071's owner actions below are all still open.

---

**Last updated:** 2026-10-10 (D-071 — optimization cycle 1: phones, the
accessibility floor, and drift from the owner's canonical profile)

## D-071 — optimization cycle 1 (latest)

On `feat/d-071-optimization-cycle-1`, **PR open, not merged** — merging deploys.
Full reasoning and every measurement: `DECISIONS.md` → `D-071`.

- **Phones:** the five-lane nav made every page 498px wide on 320–430px phones,
  pushing Ask Dex and the theme toggle off-screen. Below `md` (1024px in this
  project) the lanes now live in the `docs/04` §11 bottom sheet. Desktop is
  unchanged to the pixel.
- **Accessibility:** `faint` text measured 3.27:1 against a 4.5:1 floor the
  design language already promised. Fixed in both themes. Lighthouse
  accessibility 94–96 → **100** and best practices 96 → **100** on the four
  pages measured; the favicon 404 (the only console error) is gone.
- **Accuracy:** Dex was stating a Smart Door Lock face-recognition factor the
  owner's profile marks do-not-ship, plus retired HandCode/Dental figures; the
  PESU Vault repo link 404'd. All corrected from the profile; the three changed
  answers were verified against the live model.
- **`npm run check:profile`** (local only) now applies the resume system's
  retired-figure rule to the site and the public CV.
- **About** states degree, university and years; **every page** now has its
  own canonical and link-preview card (all used to preview as the homepage).

- **Gates:** typecheck clean · `CONTENT_SOURCE=file` build exit 0, no new
  warnings · `/` **157.5 kB** ≤ 170 kB, unchanged · `check:dex` 34/34 ·
  `check:typography` 22/22 · `check:content` 13/13 · `check:dex-v2` 56/58 —
  identical to `main` (two pre-existing live-battery failures) ·
  `check:profile` **red on the CV only** (see below).

### Owner actions, in priority order

1. **`/timeline` and `/publications` are empty on the live site** although
   `site.ts` has the three roles and the survey paper. **The database has no
   published rows** (proved on the PR #16 preview, which shares production's
   `DATABASE_URL`), so a redeploy alone will not fill them. Since D-073 the
   ingest is scoped and protects admin edits: follow `docs/DEPLOY_RUNBOOK.md`
   §2a (`--dry-run --only=timeline,publications` first), then redeploy —
   public pages are static and the ingest does not revalidate them.
2. **Regenerate the public CV** in the resume system and copy it to
   `apps/web/public/cv-c-s-deepak.pdf`. The current one (Sep 19) carries "502
   tests" and "97.7M"; `check:profile` stays red until it is replaced.
3. **Rule on ASMOS: "about 22%" or 23.84%.** The profile now marks 22.09%
   superseded, and the CV this site serves already says 23.84%, while the
   pages around it say about 22% (ten places).
4. **Production DB content the file changes cannot reach** — do this right
   after merging, or Dex (917 tests, PyPI) and the HandCode page (502 tests)
   will contradict each other: HandCode and Dental
   outcomes, the PESU Vault repo URL (needs the trailing hyphen), the post at
   `/posts/-` (its slug is a bare hyphen — title "Adaptive Semantic Memory
   Operating System"), and the "Summer Intership" title typo.
5. **Decide on analytics** — Vercel Web Analytics is the low-cost fit for the
   PRD's "page views and referrers" requirement; it needs the dashboard toggle.
6. Still open from before: the Turnstile hostname (`docs/32` Step 4).

---

**Last updated:** 2026-09-18 (D-062 — Dex Phase 4 live corpus; and the discovery
that Dex v2's LLM path has never actually run in production)

## ⚠️ Dex v2 is not answering in production — one owner action

Traced against the live site on 2026-09-18, not inferred:

`NEXT_PUBLIC_TURNSTILE_SITE_KEY` **is** set (this corrects the older note below
saying the Vercel vars were missing) and Cloudflare *is* reached — the challenge
request fires and returns in 120ms. But the widget's response input stays empty
and `getResponse()` is `undefined`, so every question ships an empty token, the
server reads `turnstile_missing`, and the v1 cached matcher answers. Confirmed:
a live `/api/dex/answer` call returned `kind: "cached"`.

It hid for weeks because `error-callback` discarded Cloudflare's error code.
Every guardrail behaved exactly as D-060 designed — fail closed, fall back,
show no error — so nothing looked broken. **The code is now logged.**

**The one thing left, and it needs a Cloudflare login:** dashboard → Turnstile →
your widget → Hostname management → confirm `deepak-ai-web.vercel.app` is listed
exactly (no `https://`, no trailing slash). That is `docs/32` Step 4, and it is
the top suspect for error `110200`. If the hostname is already there, the newly
logged code will name the real cause.

## D-062 — Dex Phase 4 (latest)

Published projects and posts now join the prompt, so Dex is no longer frozen at
2026-08-04 while the site keeps publishing. Rendered into the same card shape
the curated corpus uses, as a separate labelled block; the grounding gate
accepts live ids (without that, the freshest facts would have been the least
citable); citations resolve to the real page. Fails soft to the curated corpus
if the database is unreachable.

Also closed: `check:dex-v2` is in CI at last (flagged since D-054),
`KNOWN_LIMITATIONS.md` is rewritten from scratch, and `CLAUDE.md` now exists.

Full reasoning: `DECISIONS.md` → `D-062`.

- **Gates:** typecheck clean · build exit 0 · `check:bundle` 157.2 kB ≤ 170 kB ·
  `check:dex` 34/34 · `check:typography` 22/22 · `check:dex-v2` **30/30** (was
  22), with the Phase 4 grounding change proven to fail 2 checks when reverted.
- **Not verified:** Phase 4's effect on real answer quality — that needs a live
  model call, and the Gemini free tier returned `503`/timeouts throughout. It is
  moot in production anyway until the Turnstile hostname above is fixed.

**Last updated:** 2026-09-19 (D-066 — GitHub audit; the strongest work was not
on the site)

## D-066 — GitHub audit (latest)

Audited all 22 repositories against the portfolio. The finding was not that a
few things were missing: **the two strongest projects in the account were
entirely absent, and the two most measurable published projects carried none of
their measurements.**

- **HandCode** (agent-infrastructure control plane; 502 tests, nine-point chaos
  suite with real process death, CI on Linux and Windows) — absent. It is the
  closest thing in the account to the role being targeted.
- **Warden** (Razorpay AI Buildathon 2026; 131 tests, live payment rail) —
  absent. `docs/31` 7.2 lists hackathons as absent from the corpus entirely.
- **The survey paper** — absent, while `/publications` shipped empty that day.
- **Dental AI Pipeline** showed no numbers despite mAP@0.5 0.810, macro F1
  0.9233, 58.3% FDI end-to-end and four-hospital validation sitting in its
  README.

**Owner decision needed — the ASMOS figure.** The repo README now reports
-23.84% +/- 0.15; the site says "about 22%", which is owner-ratified, appears
in ten places, and explicitly superseded an earlier ~24%. The site keeps 22%.
Not a call to make silently.

**Two backend gaps fixed:** `db-ingest` silently dropped `timelineOrder` and
never carried publications at all — both would have made content changes look
applied without being applied.

Full reasoning: `DECISIONS.md` -> `D-066`.

- **Gates:** typecheck clean, build exit 0 with no new warnings, `/` 157.5 kB
  <= 170 kB, `check:dex` 34/34, `check:typography` 22/22, no dangling Dex
  sourceIds. The landing Timeline spine renders in file mode for the first time.

---

**Last updated:** 2026-09-19 (D-065 — Publications and Skills CRUD; every
stubbed content type is now enterable)

## D-065 — the last two stubs are gone (latest)

D-063 named the blocker: three content types had schema, an admin stub, and no
content. D-064 fixed timeline; D-065 fixes publications and skills.

`/admin/publications` was 21 lines reading "ships in the next sprint";
`/admin/skills` was 13. For a site whose thesis is the researcher-engineer dual
identity, the research half could not be entered at all.

**Public result:** `/publications` ships (visible while empty, per
`docs/SESSION_START` section 6), the Research nav lane finally points somewhere,
and `/skills` merges owner enrichment on top of the derived taxonomy. **Nav is
now five lanes**: Work, Skills, Posts, Research, About.

Full reasoning: `DECISIONS.md` -> `D-065`.

**Owner action:** create one row of each type end to end. The admin editors'
rendering is unverified for all four content types — the auth middleware
correctly blocks an AI from logging in, so only queries and compilation were
exercised.

- **Gates:** typecheck clean, build exit 0, `/` 157.5 kB <= 170 kB,
  `check:dex` 34/34, `check:typography` 22/22, `check:dex-v2` 48/52 — the four
  failures all `provider_error` in the live Gemini battery (it ran 52/52 earlier
  the same day; nothing on this branch touches the Dex path).

---

**Last updated:** 2026-09-19 (D-064 — Timeline CRUD, closing the stub that
blocked a whole content type)

## D-064 — experience is now recordable (latest)

D-063 declined to build `/timeline`, `/publications` and `/contact` because each
had schema, an admin **stub**, and no content — the real blocker was the admin.
D-064 removes it for the highest-value one.

Work experience was impossible to record: `timeline_entries` has had a schema
since D-043 and `/admin/timeline` was 13 lines. That is why `docs/31` §7.2 lists
internships as absent from Dex's corpus entirely, while calling it "the single
most common recruiter screen".

Now: full admin CRUD with version history (mirroring Posts), a public
`/timeline`, and an Experience block on `/about`. Both public surfaces self-hide
when empty. `/timeline` is in the footer and sitemap but **not** a nav lane —
a lane pointing at an empty shelf is worse than no lane. One-line promotion once
there is content.

**Owner action:** create one entry end to end at `/admin/timeline/new`. The auth
middleware correctly blocks an AI from logging in, so the editor's rendering is
unverified — only its queries and compilation were exercised.

**Still stubs:** `/admin/publications` (21 lines), `/admin/skills` (13 lines).

- **Gates:** typecheck clean · build exit 0 · `/` 157.5 kB ≤ 170 kB ·
  `check:dex` 34/34 · `check:typography` 22/22 · `check:dex-v2` **52/52
  including the live Gemini battery** — the free tier has recovered, so Phase 4
  can finally be verified live once PR #5 lands.

---

**Last updated:** 2026-09-19 (D-063 — reachability: five live pages, two-lane
nav, and a north-star feature that was broken and unlinked)

## D-063 — what the re-audit found (latest)

Measured against production with `curl` over every specified route: exactly
five returned 200 (`/`, `/memory`, `/gallery`, `/posts`, `/projects`) while the
nav offered two lanes.

- **`/memory` was broken, not just hidden.** 724 lines of `docs/26`'s Living
  Memory left a blank screen: `AnimatePresence mode="wait"` finished its exit
  animation but never removed the exiting child, so the reconstruction never
  mounted. Fixed, and now reachable from the hero.
- **The skill taxonomy existed only as scene decoration.** 22 owner-authored
  skills lived in a build script, rendered as dots in the 3D graph. No page
  showed a skills list. Now `/skills`, with every evidenced skill linking to
  the project that proves it.
- **No About page existed.** Now `/about`, with counts computed from published
  content rather than written by hand.
- **The hero's "Read the memory" CTA pointed at `/projects/asmos`.** Fixed.

Nav is now Work | Skills | Posts | About; the footer carries Memory and
Gallery. Full reasoning: `DECISIONS.md` → `D-063`.

**Deliberately not built:** `/timeline`, `/publications`, `/contact`. All three
have schema, a 13–21 line admin **stub**, and no content. The blocker is admin
CRUD, not the public page — building empty pages would look like progress and
deliver none.

**Owner note:** the `currentFocus` line is dated 2026-07-11, so the "Currently"
block on `/about` is correctly self-hidden by the 30-day freshness rule.

- **Gates:** typecheck clean · build exit 0 · `/` 157.5 kB ≤ 170 kB ·
  `check:dex` 34/34 · `check:typography` 22/22.

---

**Last updated:** 2026-09-18 (D-061 surfacing pass — Dex reachable site-wide, work
shown on the landing, project cards scannable, a11y/SEO gaps closed)

## D-061 — surfacing pass (latest)

An audit measured against the live site, not estimated, found the biggest
problems were **surfacing**, not craft: features that shipped and then could
not be reached, and real content that could not be skimmed.

What the numbers were, before: `DexTrigger` existed in exactly one place (the
hero CTA row, which fades out one viewport in) so the whole Dex v2 pipeline was
unreachable from every other page; the landing showed **zero project cards**
against 12 post cards, with the work represented only by six bare titles;
`/projects` cards ran 424–729px tall with 567–1027 characters and no tags,
though `tags[]` was populated; `/projects/asmos` had **two links in `<main>`**,
the repo one at 81% scroll depth; 263 Unicode pseudo-bold characters were live
in post content; `sitemap.xml` listed 4 URLs and no content pages; there was no
JSON-LD anywhere.

All of that is addressed. Full reasoning, every measurement, and the honest
limits are in `DECISIONS.md` → `D-061`.

- **Gates:** typecheck clean · `CONTENT_SOURCE=file` build exit 0, no new
  warnings · `check:bundle` 157.2 kB ≤ 170 kB, three/gsap/lenis/sharp still
  absent from `/` · `check:dex` 34/34 · `check:typography` 22/22 (new, in CI).
- **`check:dex-v2` is not green, and it is not from this work.** 22/22 offline
  and structural checks pass; 3 live-battery cases failed on Gemini `503` and
  timeouts. `src/lib/dex/` never imports `contentService`, so the new
  normalization layer cannot reach that path. Re-run it when the free tier is
  healthy.
- **⚠️ Owner call, one constant:** the hero is now 320vh instead of 400vh. The
  guided flight's scroll distance is arithmetically unchanged (160vh either
  way) so D-058 Phase B's dwell tuning is preserved exactly — but whether the
  shorter prologue *feels* right is not something a build environment can
  judge. `REGION_VH` in `neural-face/constants.ts` reverts it.
- **Still open from before this pass:** Dex v2 go-live (`docs/32`) and the
  corpus frozen at 2026-08-04 (Phase 4, `docs/31` §7.1) are both untouched by
  this work.

---

**Last updated:** 2026-08-17 (Dex v2 review pass — three code defects and one doc/UI mismatch found in the shipped v2 diff and fixed; browser verification still owner-side)

## Dex v2 (D-059/D-060) — built, credentialed, awaiting real-network verification

The owner reported Dex answering the same question differently when phrased
differently, and returning generic hand-offs to direct questions. **Diagnosed
as a retrieval failure, not a content failure** — `search.ts` matches by
lexical token overlap, so "Why should we hire Deepak?" scored 5 against a
threshold of 8 and fell through to the contact card while a good answer sat
unreached in the corpus; "Tell me about the memory system he built" matched
*Smart Door Lock*. Measured by porting the real scoring against the real JSON.

Dex v2 replaces the matcher with grounded generation: all 43 public knowledge
cards (~8.2k tokens) go into every prompt, a free-tier Gemini model writes a
free-form, natural answer (not a fixed template — D-060 revised this after the
owner asked for Claude/ChatGPT-like responses), and validation runs
server-side before display. **v1 remains live as the fallback** — every
failure path returns to it, so the worst case is today's behaviour.

**D-060 added real abuse guardrails**, at the owner's explicit request ("no
one can bypass and drain the free quota"): a durable Upstash Redis rate
limiter (8 LLM questions/10min per IP, checked before a shared 300/day
ceiling — see `guard.ts` for why that ordering matters) and Cloudflare
Turnstile human verification gating the LLM path. Both fail *closed* — if
Redis or Turnstile can't be reached, the LLM path is denied and Dex falls
back to v1, never fails open to unlimited access.

- **Plan + research + knowledge-gap analysis + Phase 2 detail:** [`../docs/31-DEX-V2-LLM-AGENT.md`](../docs/31-DEX-V2-LLM-AGENT.md)
- **Full reasoning, provider comparison, guardrail design:** `DECISIONS.md` → `D-059`, `D-060`
- **Owner's real credentials are already in `.env.local`** (gitignored, local-only) — Gemini key, Upstash Redis, Turnstile site+secret keys. Not yet in Vercel's production environment variables.
- **Verified:** 18/18 offline + fail-closed checks (`npm run check:dex-v2 --workspace=web`), typecheck clean. The fail-closed behaviour was proven under a **genuine** network failure (real `EAI_AGAIN`/Redis-unreachable errors), not simulated — see below.
- **Live-verified 2026-08-14 by the owner, from their own machine: 50/50 checks pass.** Real Upstash round-trips succeed; real Gemini answers ground correctly, including under an adversarial battery added specifically to stress-test this — twisted/skeptical phrasings of real facts, disguised injection dressed as being about Deepak, and (highest-stakes) direct questions hitting real corpus gaps (notice period, relocation, certifications, open source, hackathons, salary, visa) that correctly came back `unknown` instead of fabricated. One real bug found and fixed along the way: the first live run hit Gemini's free-tier RPM cap partway through (the ~30-call battery, unpaced, not a guardrail issue) — fixed by pacing the test script itself, not the production code.
- **Review pass 2026-08-17 — three code defects fixed, one doc claim corrected.** The one that mattered in production: the Turnstile widget never re-rendered after the Dex panel was closed and reopened (Radix unmounts the container; the retained widget id then blocked every later render), so from the second open onward every question shipped an empty token and silently answered from v1. Also: the fabrication scrub's link allowlist used `endsWith`, which accepts `fake-linkedin.com`; and an empty question spent a unit of the shared daily budget before being rejected as empty. Full detail in `docs/31` §8. Offline guard suite now **20/20** (two new scrub checks, confirmed to fail when the fix is reverted); `check:dex` 34/34; typecheck clean.
- **⚠️ Local dev cannot exercise Dex v2 as configured.** The six v2 vars are in the **repo-root** `.env.local`, but `next dev` runs in `apps/web` and reads `apps/web/.env.local`, which has none of them — so `npm run dev` renders no Turnstile widget and `getDexLlmConfig()` returns null. `check:dex-v2` doesn't reveal this because it loads the root file by explicit path. Copy the six vars into `apps/web/.env.local`, or load the root file from `next.config.ts`. This is likely why the widget could never be confirmed locally.
- **⚠️ Still open, on the deployed site:** the real Turnstile sitekey and its hostname allowlist (the widget lifecycle itself is now verified locally against Cloudflare's test sitekey). Then: `CONTENT_SOURCE=file npm run build`, `npm run check:bundle --workspace=web`, ten questions read in-browser by the owner, `generated` rows visible in `/admin/dex`'s Questions CSV, and adding the same five env vars to Vercel → Project Settings → Environment Variables. Full list: `docs/31` §5. Until Vercel has the env vars, production still behaves exactly as v1 — inert, not broken.
- **Known gap, biggest remaining:** the knowledge corpus is frozen at 2026-08-04 while the owner keeps publishing. Threading published projects/posts from Postgres into the prompt is Phase 4 (`docs/31` §7.1).

---

## Current Phase

**DEPLOYED AND LIVE — Vercel + Neon + Cloudflare R2, not Render.**

**V2 (D-058) is complete.** All seven phases shipped 2026-08-13:

| Phase | What shipped |
| --- | --- |
| A | Hero renders on mobile (WebGL probe + point-density fixes) |
| B | Guided rail walks projects chronologically, real skill vocabulary |
| C | Posts data model + full admin CRUD (`/admin/posts`) |
| D | Posts on the landing page + `/posts`, later rebuilt as LinkedIn-style carousels |
| E | Timeline — zig-zag project spine, owner-ordered via `timelineOrder` |
| F | Gallery — curated from media in `/admin/gallery`, and live |
| G | Docs reconciliation (this pass) |

Landing page order today: hero → Mission → Featured Posts → Posts → Timeline
→ Gallery → Collaborate. **`Evidence` was removed** at the owner's request.
Posts, Timeline and Gallery each self-hide when they have no content.

**Deploy docs are now reconciled (Phase G).** `render.yaml` is deleted;
[`docs/DEPLOY_RUNBOOK.md`](../docs/DEPLOY_RUNBOOK.md) is the current
operational doc (deploys, migrations, env vars, incidents, rollback).
`docs/10-DEPLOYMENT.md` and `docs/27` are kept as design history behind
correction banners. `CHANGELOG.md`, `DECISIONS.md`, `AI_HANDOFF.md` and dated
handoffs still mention Render **on purpose** — they are logs of what was true
when written.

Everything below this line predates V2 and is historical.

---

**D-058 Phases A + B COMPLETE on `main`** — Hero mobile fix + neural-network redesign.

- **Phase A (mobile hero broken):** real cause was two things, not the two
  original hypotheses — `failIfMajorPerformanceCaveat: true` false-rejecting
  real mobile GPUs, and the mobile surface portrait rendering at ~10% of
  desktop's visual coverage (reduced point count × size × DPR cap,
  arithmetically near-invisible, not actually broken). Fixed iteratively
  against real `?herodebug=1` device evidence (Android, `deviceMemory:8`,
  Chrome 150) — `uSize` matched to desktop, `mobileCount` 2500→5000→8000
  (full parity). **Owner-confirmed fixed on real device.**
- **Phase B (guide showed wrong content, too fast):** root cause —
  `updateLabels` ranked project AND skill nodes together by raw distance, so
  a skill regularly won the label slot over a project. Rail rewritten to walk
  an ORDERED path (chronological through projects by `publishedAt`,
  bookended by two named skill nodes) instead of nearest-neighbour-by-
  distance; labels restricted to projects + the two bookends. Real skill
  vocabulary from the owner (`HERO_SKILL_ADDITIONS`/`FOUNDATIONAL_SKILLS`/
  `GENERAL_AI_SKILLS` in `enrich-hero-network.ts`, 22 skill nodes, was 7)
  resolved what had been an explicit open question. Dwell/pacing went through
  **two rounds** — first attempt was real but too small (measured: ~20% of
  journey was dwell); second attempt (2 laps, larger radius) measured +92%
  total rail length, 5.1× the dwell arc-length, verified by direct
  measurement against the real dataset, not estimated. Ambient background
  glow behind the hero also raised ~12–15%→~20–25% peak opacity same
  session. **Owner has not yet re-confirmed the second dwell pass or the
  glow change in-browser** — that is the immediate next step for whoever
  picks this up.
- **Full detail, all measurements, and every commit:** `docs/30-V2-
  LANDING-REDESIGN.md` §7 (progress log) and the handoff doc linked above.
- **Not started:** V2 Phases C (Posts — `/admin/posts` is currently a stub,
  "ships in the next sprint," genuinely not built), D (Posts on landing),
  E (Timeline section — owner said they'd share a reference image, not yet
  received), F (Gallery re-enable — gated on an owner copy pass, not
  engineering), G (Render→Vercel docs reconciliation).

---

**D-056 IMPLEMENTED on `main`** — Photo Gallery.
- **Deferred from v1:** `/gallery` 404s in production. Landing has no GalleryStrip, footer has no Gallery link. Re-enabling after owner alt-text/caption pass.
- Landing gains a fifth beat, **Gallery**, between Evidence and Collaborate (`GalleryStrip` — zero client JS, CSS scroll-linked Ken Burns); `/gallery` is a full cluster browser (`GalleryBrowser`) with a View Transitions shared-element zoom, keyboard nav, and deep links (`/gallery#g03`). Added to `BUILT_ROUTES`, not a nav lane.
- File-backed, two-part content: `content/gallery/manifest.generated.json` (machine-written by `npm run gallery:process`, dimensions/blur) merges with hand-authored `PHOTO_META` in `content/gallery.ts` (captions/dates/places/layout knobs). EXIF/GPS stripped at the pipeline; `place` is hand-typed at city granularity only.
- **Spec:** `specs/gallery.md` was backfilled 2026-08-10 to document the shipped design (it had still read "Template — do not implement"). Its §9 is the live gap list for this feature.
- **Release gate:** all 11 photos have empty `alt`/`caption`/`info`/`place`. It self-hides to a blank rather than fabricating a label (LAW-008), but empty `alt` means tiles announce as "Open photo g03" — an owner copy pass is required before this is public.
- **Also open:** photo IDs are positional (`g01…gNN` by sorted filename), so inserting an earlier-sorting photo silently renumbers the set and breaks deep links; `/gallery` is in `BUILT_ROUTES` but absent from the footer sitemap-of-record, so it's reachable only from the landing strip. Both need owner rulings — see `specs/gallery.md` §9.
- Also landed alongside it: an admin-wide error boundary (`admin/error.tsx`) that turns "DB not running" into a fix-it message instead of a raw stack trace, and `npm run admin:password` for safe interactive passphrase→bcrypt-hash generation (handles the `.env.local` vs. Render escaping gotcha from D-053.2).
- **Not verified this pass:** no typecheck/build re-run; no in-browser review; nothing committed. See `AI_HANDOFF.md` 2026-08-10 entry for the full reconstruction and reasoning — this was found already built during a repo-understanding pass, not built in this session.

---

**D-053 V1 IMPLEMENTED on `codex/ai-development-process`** - Dex Knowledge Space + cached public AI assistant.
- **Branch:** created from `feat/instrument-redesign` while preserving the existing uncommitted D-052.7 hero/design-memory work. This branch now carries both the pending hero changes and the new Dex planning edits.
- **Implemented:** file-backed `apps/web/content/dex/` seed from owner-provided LinkedIn/GitHub audits + resume; `src/lib/dex` matcher; `/api/dex/suggested`; `/api/dex/answer`; styled `DexPanel`; landing CTA "Know about Deepak using AI".
- **Direction:** v1 is **not live RAG**. It is a file-backed, cached recall layer: suggested questions + approved FAQ answers + knowledge cards. Public visitors cost zero model/API calls.
- **Private AI use:** AI/Codex is reserved for owner-triggered refreshes only: Codex interview, new project, LinkedIn post paste/import, CV/resume update, manual memory note. Trigger outputs remain drafts until owner approval.
- **Public guard:** Dex answers only about Deepak, his projects, skills, experience, tools, posts, and research direction. Off-topic questions decline without a model call. No uncited claims.
- **Spec updated:** `specs/ai-assistant.md` now defines Dex v1, data files, trigger flow, refusal policy, and future RAG upgrade path.
- **Verification:** `npm.cmd run typecheck` passed; `CONTENT_SOURCE=file npm.cmd run build` passed; `npm.cmd run check:bundle --workspace=web` passed. Default build without `CONTENT_SOURCE=file` still fails if `.env.local` points at DB mode with no local Postgres running (pre-existing).
- **Owner intake:** interview rounds 1-3 are ingested: target Agentic AI Engineer direction, ASMOS as flagship, Deepak.ai as second strongest current project, debugging/learning narrative, Humanizer AI's work-in-progress boundary, AI employee vision, agent skill definition, Deepak.ai's recruiter proof goal, planned LinkedIn/Instagram AI employee workflows, and review boundary: AI can schedule posts but Deepak approves before publishing. ASMOS is stored as a research-grade working prototype with routing/scoring/memory code, 400+ passing tests, Docker support, Stack Overflow Q&A experiments, and a corrected final token-reduction figure of about 22% (roughly 18-26% by question). A three-agent helpdesk example is approved for explaining checkpointing, ownership, and prompt narrowing.
- **Round 3 (2026-07-31) added:** target companies/teams (open across AI startups, agent infrastructure teams, AI research labs, and developer tools/product AI teams — not narrowed to one type); AI employee data-access boundaries (owner-provided exports only today, full automation is a future goal; Gmail, saved passwords/payment info, and DMs are permanently off-limits; no auto-publish without approval); the LinkedIn skill Excel schema (hook, topic, structure, tone, CTA, length, audience, why it worked); Instagram Deepak AI's audience (all four groups at once: beginners/students, recruiters, builders, general tech-curious). All five interview questions originally listed in `memory/DEX_SESSION_HANDOFF_2026-07-31.md` are now answered; no outstanding interview gaps remain from that list.
- **D-053.2 (2026-07-31) — Dex visitor intake form built and verified live:** a skippable "who are you" step (role*, name*, company, contact, reason) now gates the Dex panel, stored to a new `dex_visitor_intake` Postgres table (not file-backed — this is visitor analytics, not owner-approved content). See `memory/DECISIONS.md` D-053.2 for the full design and a client/server DB-isolation bug caught and fixed during the build. Migration `0003_tranquil_blazing_skull.sql` applied locally via `npm run db:migrate`; a real submit was confirmed landing in the table via `psql`, then removed as test data. Local dev Postgres runs via `docker compose -f docker-compose.dev.yml up -d` (container `deepakai-db-1`, port 5433). **Production still needs `db:migrate` run against the Render `DATABASE_URL`** before this is live publicly. No admin viewer exists yet for the captured data (direct DB query only).

---

**D-054 COMPLETE on `codex/ai-development-process`** — Dex observability, role-aware suggestions, matcher guard.
- **Question log:** new `dex_question_log` table + `/api/dex/answer` logging. Records question, outcome, matched FAQ, and visitor *role* — never name or contact, and never joined to `dex_visitor_intake` (owner privacy decision).
- **`/admin/dex`:** answer-rate stats, **gap list** (unanswered questions ranked by frequency = the FAQ worklist), role breakdown, most-asked, refused, recent visitors. CSV export at `/admin/dex/export?type=visitors|questions`. `/admin/ai-kb` redirects here; `docs/27` §12 marked superseded.
- **Role-aware suggestions:** intake role maps to the existing `audience` tag and floats that group first. Presentation order only — nothing hidden.
- **Matcher bug found by the new log and fixed:** "What is Deepak's expected salary?" was returning a confident cached answer matched to "Who is Deepak?" (the shared token `deepak` alone hit the 8-point threshold). Same for "What are Deepak's political views?". Corpus-ubiquitous terms are now excluded from relevance scoring; such questions correctly return `unknown`.
- **`npm run check:dex --workspace=web`** — 34-case matcher guard (answerable / refused / honestly-unknown). Plain tsx script, no test runner, mirrors `check-bundle-budget.mjs`. Proven to fail when the fix is reverted. **Not yet wired into `ci.yml`** — worth doing.
- **Verified:** typecheck clean; `CONTENT_SOURCE=file` build green (`/` 155 kB); `check:bundle` green (151.3 kB); migration `0004` applied locally; full loop exercised in-browser (intake → questions → all three outcome types logged → SQL aggregates confirmed). Admin page itself is **owner-review-pending**: the auth middleware correctly blocks the AI from logging in, so its rendering has not been eyeballed — only its queries and compilation were verified.
- **Owner action:** log into `/admin/dex` and confirm it reads well. Production still needs `db:migrate` against Render's `DATABASE_URL`.

---

**D-052.7 COMPLETE (no commit) on `feat/instrument-redesign`** — smooth camera flow + bigger nodes + force-directed graph + all-projects report + real skills.
- **FIX 1 (jerky camera):** rebuilt the flight rail as a **short, local, nearest-neighbour** path (biased to the project/skill cluster), **centripetal** Catmull-Rom, arc-length sampled, settle vantage frames the cluster; lerp 0.06 pos / slerp 0.08 orient. **Measured** frame-to-frame delta (200 samples): median 0.005 / max 0.007; max control-point gap 0.053 ≤ 0.055 (12% ceiling). No more teleporting.
- **FIX 2 (too small):** world Ø project→0.023, skill→0.014, ambient→0.0085. **Browser-measured** at settle: **project ~67px, skill ~37, ambient ~13** (targets 60-90/36-52/12-18 all met); close passes 90-170px.
- **FIX 3 (not all projects):** 18 total / **6 published** / 12 draft — graph = published (LAW-003, correct). Added dev override `HERO_GRAPH_INCLUDE_DRAFTS=true` (local preview only, warns). Graceful 1→18.
- **FIX 4 (real skills):** source = project **tags** (`skillsLearned` empty everywhere). Enrich now **force-directed clusters** projects around shared skills (verified 0.052 vs 0.121). Project labels = real title; skill labels = real name; labels font-scale with node size.
- **Scope:** no committed deps (Playwright local-only, reverted), no click/nav/panels (next sprint), no status changes. JSON regenerated published-only (44.9 KB gz). Budgets green (`/` 150.7 kB). Final in-browser aesthetic pass = owner sign-off.
- **Owner action:** review in-browser, commit, then move tag `stable-glow-hero-v2` (git block in report).

**D-052.6 COMPLETE (no commit) on `feat/instrument-redesign`** — real node size + camera flight through the graph.
- **Phase 1 (root cause, browser evidence):** the sub-3px pinpoints were `gl.POINTS` **driver size-cap** (ANGLE/D3D on Windows), not the geometry — the D-052.5 shader had a 14px floor so the shrink is downstream in the GPU. Confirmed via a real Playwright WebGL probe (headless SwiftShader reports `[1,1023]`, would render large → the fault is the owner's hardware point path).
- **Phase 2 (instanced billboards):** all layers re-authored as camera-facing **world-sized quads** (no `gl_PointSize`) → no cap + real parallax. Core radius 0.5 (bright body). **Browser-MEASURED** (Playwright, 1440×900 dpr2): at the settled camera **project ≈43px, skill ≈24, ambient ≈10** (targets 34-48/20-28/9-14); close passes 60–108px.
- **Phase 3 (camera flight):** scroll-driven `CatmullRomCurve3` (off 0.60→1.0) flies **through** the field; control points **derived from graph data** (depth-band centroids, weave, node-avoid). smootherstep speed, look-ahead + slerp 0.08, fog tracks camera. Proximity (≤0.14) brightens project/skill +40% and fades in a **DOM label** from the node name — **max 3, nearest**, projected from 3D.
- **Tooling:** Playwright/Chromium installed locally for measurement, **reverted from tracked package files** (not committed).
- **Scope:** no committed deps, no JSON/data-model/nav/DB/copy change. Budgets unchanged (`/` 150.7 kB; lazy 3D 253.5 kB gz). Click/nav/panels = next sprint. Final in-browser aesthetic pass = owner sign-off.
- **Owner action:** review in-browser, commit, then `git tag stable-glow-hero-v2 && git push origin stable-glow-hero-v2` (moving the tag — see git block in the report).

**D-052.5 COMPLETE (no commit) on `feat/instrument-redesign`** — bulb nodes made legible. After D-052.4, nodes were effectively invisible (hero read as bare wireframe) because a blanket 4–8 px cap + 0.90 density guard erased them. Retuned node rendering only:
- **Per-layer size ranges** (replaces the 4–8 px cap): project **14–20 px**, skill **10–14 px**, ambient **6–10 px** at the resting Beat-3 camera — non-overlapping, hierarchy readable at a glance. Verified analytically vs. real geometry + camera rail at t=0.65/0.80/0.95 (`BULB_SIZE 1.05→3.8`, per-layer `uMinPx/uMaxPx`).
- **Higher cores + readable halos** (project 2.4/0.35, skill 1.7/0.28, ambient 1.0/0.20; core mask 0.28→0.34) → each reads as a lit bulb.
- **Layered saturation** (project 1.0, skill 0.85, ambient 0.62) → ambient recedes as atmosphere.
- **Density guard relaxed 0.90 → 0.95**; edges unchanged (0.14); copy legibility protected by existing right-shift + faded-headline + scrim.
- Scope: node rendering only. Budgets unchanged. Live in-browser look = owner sign-off (no browser in build env). D-052.5 logged.

**D-052.4 COMPLETE (committed `36775ff`, tagged `stable-glow-hero-v2`) on `feat/instrument-redesign`** — node glow reads as a colour constellation + edge pulses fire on a cadence.

**What landed in D-052.4 (2026-07-22):**
- **Honest finding first (LAW-008):** the owner's "flat grey dots / static wireframe" screenshot was **not** a code strip. Git proves HEAD (D-052.3) added the bulb shader; tree clean; shader + pulses + correct cross-fade all present. The real cause: **267 of 280 inner nodes (95 %) are the ambient layer, which was hard-coded a single cool grey** — so the network was dominated by grey dots and the 13 coloured bulbs were lost. Pulses ran continuously (cadence constants unused). Cross-fade was already correct.
- **FIX 1 — per-node gradient colour:** every node biased along `--grad-1→2→3` by its position (projected onto the ~10° accent axis, normalised across the cloud). Layer = brightness/bloom, not flat hue. Ambient nodes now span blue→violet→pink instead of grey. Density guard untouched; bulb material gains `toneMapped:false`.
- **FIX 2 — pulse cadence:** a new pulse every 1.8–2.4 s on a fresh path, ~4.5 s lifetime → 2–3 concurrent, opacity envelope = discrete events. Static edges dimmed 0.18 → 0.14.
- **FIX 3 — no change:** cross-fade already correct (verified off = 0.32/0.45/0.50/0.55/0.60; never both > 0.70). Reported PASS.
- **Scope held:** no new deps, no JSON regeneration, no data-model/nav/routing/DB/copy change. `hero-face-3d.json` still 49 KB gz.
- **Gates:** tsc clean; build + budgets — see final report. Live visual confirmation is the owner sign-off item (no browser in build env).
- **Owner action:** review in-browser, commit, then `git tag stable-glow-hero-v2 && git push origin stable-glow-hero-v2`.

---

**D-052.3 COMPLETE (no commit — T1) on `feat/instrument-redesign`** — the glowing-nodes hero, reconstructed. Owner reviews in-browser, then commits + tags `stable-glow-hero`.

**What landed in D-052.3 (2026-07-21):**
- **Recovery:** D-052.2 (semantic node layers, Beat 2/3 cross-fade, scroll dead-zone) was lost in a revert; restored FROM reflog `fae4dab`. The bulb shader, glow boost, camera pull-back and portrait refinement are new on top.
- **Pillar 1 — face:** portrait-prior refined (`FACE_SY 0.34→0.32`, `FACE_FLOOR 0.45→0.40`), regenerated from real `portrait-source.jpeg`. Feature concentration 26.5× → 30.9× (93 % in-face, silhouette kept). Poster + `network` (48.3 KB gz) regenerated. Face shifts +0.15 right on desktop ≥640 px, centred on mobile.
- **Pillar 2 — glow:** ambient background glow 8 % → **12–15 %** peak, heavily blurred, 10 s breath.
- **Pillar 3 — bulbs:** inner nodes are custom-shader lit bulbs (emissive core + fresnel halo), additive, 4–8 px clamped, density-guarded, per-node breathing. Project/skill/ambient layers preserved.
- **Beat 2 / camera:** cross-fade never both >70 %; `CAM_END_Z +0.05 → +0.12` depth field; bloom 0.35/1.2; bottom scrim for sub-line legibility.
- **Gates:** tsc clean; `next build` exit 0, no warnings; `/` 154 kB; 3D chunk 253.5 kB gz; JSON 48.3 KB gz; posters 85.4 KB.

**Owner action:** review in-browser, commit, then `git tag stable-glow-hero && git push origin stable-glow-hero` (this is the checkpoint we lost).

---

**D-052.1 COMPLETE on `feat/instrument-redesign`** — four surgical fixes on top of D-052. Committed and pushed.

**What landed in D-052.1 (2026-07-21):**
- **FIX 1 — Theme mismatch resolved:** Hero `<section>` now carries `class="dark"` unconditionally → copy overlay always uses dark-mode tokens. `NavShell` adds `class="dark"` via IntersectionObserver while `[data-hero-section]` is visible.
- **FIX 2 — Headline:** `identitySentence` = "Turning curiosity into working systems." in `content/site.ts`.
- **FIX 3 — BLOCKED:** `apps/web/scripts/assets/portrait-source.jpg` absent. Per LAW-008, regeneration deferred until owner drops the source photo and runs `npm run hero:generate`.
- **FIX 4 — Accent glow:** (a) Ambient WebGL glow plane, accent gradient ~8% peak, 10s breathing cycle; (b) `.hero-subline-gradient` utility; (c) `.gradient-underline-hover` on CTA secondary.

---

**D-052 — Phases 0–5 complete.**

The Instrument redesign + 3D neural-face hero (D-052, supersedes D-050 Track 1) is built and statically verified on branch `feat/instrument-redesign` (cut off the release work). Nothing committed by the AI (T1). Owner reviews in-browser, then commits/merges.

**What landed this session (2026-07-21, D-052):**
- **Phase 0** — fixed the live hero copy regression at root (`content/site.ts` held the old rejected headline; hero reads the file, `site_settings` DB is write-only — documented) → `"I build intelligent systems."`; removed the dead "sound" toggle (LAW-008).
- **Phase 1** — `docs/DESIGN_SYSTEM.md` + the Instrument token layer (`globals.css`): dark-first stage/ink, Gemini accent gradient (energy-only), six-size type scale, Inter Tight display, two energy easings.
- **Phase 3** — site-wide reskin: glass nav with active gradient underline, 96/160 rhythm, six-token type migration on `/` + `/projects`, ProjectCard rebuilt (hover gradient underline, no tile imagery), detail page question-as-pull-quote, admin chrome quiet.
- **Phase 2** — the 3D hero (`features/hero-scene/neural-face/`): pipeline v2 (`hero-face-3d.json` 43.8 kB gz, posters 86 kB, `--depth-map` flag), custom-shader particle relief → CatmullRom dive → inner network with meshline pulses + bloom; poster-first SSR LCP; fallback ladder (reduced-motion/tier-0/no-WebGL/context-loss → poster); lazy `next/dynamic({ssr:false})` mount. `/` First Load **154 kB** (≤170); lazy 3D chunk **253.5 kB gz** (≤500); three.js absent from `/` First Load.
- **Phase 4** — `check-bundle-budget.mjs` extended (170 kB ceiling, lazy chunk ≤500 kB, 3D-asset + poster existence & budgets); CI step relabelled D-052; D-052 logged in `DECISIONS.md`.
- **Phase 5** — 15-item tester pass: static/code items PASS; live-browser items (fps, context-loss, LCP timing, memory ×10, mobile emulation) flagged as owner sign-off (no browser in the build env — not faked).

**Owner sign-off before commit (D-052):** `npm run dev` → `/` desktop (poster → face → dive → network); reduced-motion (poster only); mobile (2500-node tier, no bloom); light theme (hero stays a dark stage); DevTools (3D chunks load post-idle only). Owner git block is in `AI_HANDOFF.md`.

---

## Prior phase (release/v0.9.0-alpha) — RELEASE-READY

The pre-D-052 release work (below) remains valid on its branch. D-052 builds on top of it.

**RELEASE-READY — pending owner deploy click.**

All engineering gates are GREEN. The working tree is clean to commit and merge to `main`. Owner triggers the first Render deploy per `docs/DEPLOY_RUNBOOK.md`.

**What cleared in this final session (2026-07-21):**
- G3 (deploy-blocking gate) cleared: `content/asmos.ts` rewritten with owner-ratified ASMOS content (ownership-based multi-agent routing; corrected later to about 22% prompt-token reduction); `draft: false` flipped.
- D-050 Arrival act-0 sub-line owner-ratified: "Me, rendered as a network of the work." All four sub-lines now owner-ratified.
- `apps/web/src/instrumentation.ts` added: loud startup check for `SESSION_SECRET` / `ADMIN_PASSWORD_HASH` at `next start` in production.
- `docs/10-DEPLOYMENT.md §8a`: deploy-day env var sheet with raw-vs-escaped note.
- `docs/DEPLOY_RUNBOOK.md`: single-page click-by-click deploy sequence.
- `brief.tsx`: 1-line fix to self-hide empty gist fields (LAW-008 — avoids blank "Formed" row).
- Arrival HEIGHT_FRAC mobile shrink (0.62 at ≤640px → 0.82 at ≥900px) ready to commit.
- `content/asmos.ts` `gist.formed` is `""` (self-hiding) — owner to fill the year ASMOS began.

**Remaining owner actions (ordered):**
1. Commit + push on `release/v0.9.0-alpha` (git commands below in AI_HANDOFF).
2. Review Final Gate Table in AI_HANDOFF — all gates GREEN.
3. Merge to `main` → confirm CI green → Render Blueprint deploy.
4. Post-deploy smoke test per `docs/DEPLOY_RUNBOOK.md` Step 4.
5. Fill `gist.formed` in `content/asmos.ts` (year ASMOS began — single string).
6. R4 copy tests + visual look-dev sign-off on live production URL.

---

### D-050 Track 1 — "Neural Face Lite" hero shipped (Canvas2D, zero runtime deps).

The public landing `/` has a new dependency-free **Canvas2D particle-portrait hero**. An offline `sharp` pipeline (`apps/web/scripts/generate-hero-face.mjs`, `npm run hero:generate`) turns a personal source photo into a quantized constellation (`public/hero-face.json`: ≤3,000 nodes, ≤6,000 KNN edges, pulse paths, luminance-derived pseudo-depth — no ML) that a `"use client"` `<NeuralFaceHero />` **fetches** (never imports) and renders as dim nodes + sub-perceptual edges + a rare accent pulse + pointer parallax + ambient breathing. Feature folder: `apps/web/src/features/neural-face/`.

**D-050 amendment (owner-ratified):** the ambient **R3F scene was removed from `/`** — `HeroSceneRegion` now lives **only at `/dev/hero`**. `features/hero-scene/` was **not touched**. The Arrival sub-line's old `useHeroStore` scene-act coupling was replaced by a **self-contained, dependency-free** `useScrollAct` driver (native scroll → act index; no GSAP/Lenis). One-commit reversible for v1.5 (swap `NeuralFaceHeroRegion`→`HeroSceneRegion ambient` in `page.tsx`, repoint `arrival.tsx` import).

**Budgets (D-050, CI-enforced):** `/` First Load JS ceiling amended **152 → 164 kB** (≤ +12 kB for Track 1). `hero-face.json` ≤ **60 KB gzipped** (pipeline prints raw+gz, fails over budget after one auto-retry; synthetic-image validation measured ≈28 KB gz at the 3,000-node cap). New CI guard (`scripts/check-bundle-budget.mjs`) fails on three/gsap/lenis/sharp in `/`'s First Load JS, on `/` > 164 kB, or if the hero-face dataset is bundled instead of fetched.

**No-fake-data / graceful absence:** there is **no real owner photo in the repo**, so **no `hero-face.json` is committed** — the hero copy stands alone until the owner drops `apps/web/scripts/assets/portrait-source.jpg` and runs `npm run hero:generate`. Missing photo = the pipeline fails loudly with the exact drop path; missing JSON = the component renders nothing. `scripts/assets/` is gitignored (README kept tracked). Zero-DB + zero-asset public build verified.

**Owner copy ruling pending:** the Arrival ambient **sub-line** was rewritten (old lines narrated the now-removed 3D scene + Dex → dishonest to keep, LAW-008). New lines are authored dev copy, flagged for owner ratification; the ratified identity + support lines were untouched.

---

### v0.9.0-alpha — Rich metadata + media sprint complete (Phases 1–3).

D-048 (rich typed field matrix) + D-049 (Cloudflare R2 media) ratified & implemented (`docs/28`). Every content type gained a generous set of **optional, typed, self-hiding** fields — no JSONB bag, no custom-field builder (D-043 upheld). Projects (the one live public page) render cover / duration / context / role / collaborators / overview / gallery / outcomes / "What I learned" / live+video+PDF evidence, each self-hiding; an empty project renders identically to before. Media pipeline: `media`/`content_media`/`content_links` tables + migration 0002, R2 S3 client (server-only), magic-byte + size + EXIF-strip validation, auth-gated upload with alt-text-required, `/admin/media` library, reference-checked delete, `npm run media:backup` bucket mirror. Version history extended to all new fields + media (round-trip verified). **Budgets:** `/` 152 kB, `/projects` 106 kB (both unchanged); `/projects/[slug]` 106→111 kB (+5 kB next/image, the required optimization path). three.js + admin + aws-sdk absent from all public First Load JS (CI guards pass). Typecheck + build green, zero warnings.

**Media activation is owner-gated:** set `R2_ACCOUNT_ID`/`R2_ACCESS_KEY_ID`/`R2_SECRET_ACCESS_KEY`/`R2_BUCKET` + `MEDIA_PUBLIC_BASE_URL` (README → "Media / R2 setup"). Until then the Media page shows an honest disabled state — nothing faked. Text fields work immediately in DB mode.

### v0.8.0-alpha — Admin CMS complete (Phases 1–3). Acceptance ritual passed.

D-046 (collocation) and D-047 (iron-session Option A) ratified. Admin CMS fully implemented: auth (iron-session + bcrypt, in-memory rate-limiter, constant-time compare), admin shell, Projects editor (all 18 drafts editable, question publish-gate, lifecycle state machine, abandoned branches, version history + restore), site-copy editor (DB-mode only, single-writer banner), `content_versions` + `site_settings_versions` tables (with origin provenance field), scheduled-publish cron with SKIP LOCKED, CI admin bundle isolation guard (hard failure), security headers in next.config.ts, robots.ts disallows /admin, render.yaml cron stub.

**Acceptance ritual:** draft → write question → publish → appears on /projects in **1.9s** (limit: 10 min ✓). Build: `/` = 152 kB unchanged. Typecheck clean.

## DB Sprint — all three phases complete + ingest (latest)

`docs/09-DATABASE.md` authored and fully implemented. D-043/D-044/D-045 all ratified.

**Phase 1 — Schema design:** Decade-horizon relational schema. CTI pattern (`content_items` base + type tables). Full schema: `content_items`, `abandoned_branches`, `content_stages` + `stage_items`, `projects`, `publications`, `posts`, `timeline_entries`, `skills`, `gallery_items`, `content_versions`, `relations`, `site_settings`, `users`, `sessions`, `github_cache`, `embeddings` (pgvector, chunk-based, sync_status).

**Phase 2 — Migrations + local dev:**
- `apps/web/src/db/schema.ts` — Drizzle TypeScript schema (9 tables implemented)
- `apps/web/src/db/migrations/0000_fair_silver_surfer.sql` — single migration: tables + FKs + D-043 binding conditions (all merged here; 0001 was manually-created and not in the journal, so it was merged into 0000 before first apply)
- `apps/web/src/db/index.ts` — lazy DB client (never instantiated in file mode)
- `apps/web/drizzle.config.ts` — drizzle-kit config (loads `.env.local` via dotenv — WSL/Windows interop fix)
- `docker-compose.dev.yml` — local Postgres (pgvector/pgvector:pg17, **port 5433** — avoids Windows Postgres on 5432)
- Updated `.env.example` — `DATABASE_URL`, `CONTENT_SOURCE` documented
- `apps/web/scripts/db-ingest.ts` — idempotent ingest from `content/site.ts` → DB (loads `.env.local` via dotenv)
- `apps/web/package.json` — `db:generate`, `db:migrate`, `db:ingest` scripts

**Phase 3 — DB-backed ContentService:**
- `apps/web/src/services/db-content.ts` — full ContentService impl via Drizzle (all 8 methods, 3 queries per collection call, no N+1)
- `apps/web/src/services/index.ts` — source selector: `CONTENT_SOURCE=db → dbContent`, else `localContent`
- Pages updated: `projects/page.tsx` + `projects/[slug]/page.tsx` now import `contentService` from `@/services` (not `localContent` directly)

**Verified:** typecheck clean (zero errors), build green: `/` = 152 kB, three.js absent from all First Load JS, 7 static pages. File mode works with no DB present — `CONTENT_SOURCE` unset = file mode by default.

## Launch-readiness sprint (session 22–26 — release gates · content fill · 18 project drafts)

The repo is now in a state where the owner can deploy Tier 0 the moment `content/site.ts` is filled. Three phases, all green (`typecheck` + `build`, zero warnings; three.js absent from First Load JS across `/`, `/projects`, `/projects/[slug]`):

- **Release readiness:** `OWNER_CONTENT_CHECKLIST.md` + `RELEASE_CHECKLIST.md` at repo root (every owner content field with R4 protocol + guiding questions; the ASMOS `content/asmos.ts` draft is a hard deploy gate). **Graceful-absence nav + footer** via one shared `BUILT_ROUTES` registry (`constants/routes.ts`) — chrome shows only built routes, nothing 404s, no dead code. `/` held at 152 kB, LCP = headline.
- **Deployment:** `docs/10-DEPLOYMENT.md` authored (Render primary, pending owner ratification — D-041; Railway + Vercel+Neon compared; DB-future not painted into a corner). Config committed: `render.yaml`, `.github/workflows/ci.yml` (typecheck+build+three.js guard), `.env.example`, README "Deployment". **No deploy run — owner triggers the first one.**
- **`/projects` Work pages** (route is `/projects`, label "Work" — D-021 upheld; brief's "/work" = the Work lane): index reads the ContentService and renders an honest empty state at zero content; detail carries the cognitive spine — question (LAW-003), abandoned branches (LAW-004, self-hides empty), evidence (Law 6, built-route relations + repoUrl only). `Project` type extended additively (D-042: `question` required, `abandonedBranches?`); Project↔Memory convergence deferred to docs/09. New primitive: `EmptyState`.

**Decisions:** D-040 (v1.5 deferral — 3D/Twin/Dex frozen; `features/hero-scene/` untouched, stays at `/dev/hero`), D-041 (Render, pending ratification), D-042 (Project spine extension).

**Owner's next actions:** fill `OWNER_CONTENT_CHECKLIST.md` → clear `RELEASE_CHECKLIST.md` gates → ratify the deploy vendor → trigger the first Render deploy.

**Identity copy wired (session 23):** the Arrival `<h1>` is now single-sourced from `site.ts.identitySentence` (hardcoded string removed) with a companion `identitySupport` line; owner-ratified copy is in. Checklist items 1–2 ✅. Two honest copy observations reported to the owner (subject-verb "learns and enjoy", first→third-person voice / LAW-002, duplicated "Deepak" in eyebrow+`<h1>`) — left for the owner to rule on, not auto-corrected.

**Content fill (session 25):** `currentFocus`, `contactSentence`, `contactEmail`, `outbound.github`, `outbound.linkedin`, `outbound.scholar` (null, self-hides), `outbound.x`, `outbound.instagram` all inserted. X and Instagram wired in `evidence.tsx` + `footer.tsx` with graceful-absence guards (additive outbound extension — no closed set in docs/14 or docs/24). Checklist items 7, 8, 9 ✅ DONE. Build: `/` 152 kB, zero warnings, three.js absent from First Load JS.

**Project corpus inserted (session 26):** all 18 projects in `content/site.ts` as `status: "draft"`. None published — LAW-003 requires `question` first. `/projects` shows EmptyState (correct). `getProjects()` now sorts newest-first (was missing before). `context` → `problem`, `stack` → `tags` field mapping documented. Featured flag already existed. Checklist updated: per-project list with 6 featured first. Publishing flow: write question → flip status → project appears.

**Known follow-ups (out of scope):** other lanes (Research/Posts/About + Publications/Skills/Timeline/Contact/Search) still unbuilt (correctly hidden from chrome); docs/09 must answer the Project↔Memory convergence question.

## V2 · Landing Experience rebuilt (latest — product-experience sprint)

The landing (`/`) is rebuilt as a four-beat story around the live scene: **Arrival** (identity inside the scene, scroll-choreographed sub-line) → **Mission** (researcher-engineer thesis, large editorial type + Build/Research/Explain) → **Evidence** (six domains as a hover-alive system + honest status + graceful trust seeds) → **Collaborate** (close). The scene is integrated in **`ambient` mode** (no placeholder labels leak; runtime unchanged). Five thin self-hiding sections removed and merged. No fake data, no dead internal links, curiosity over listing. Build green: `/` 152 kB, three.js still absent from First Load JS, LCP = headline. New files: `sections/{arrival,mission,evidence,collaborate}.tsx`, `ui/sound-toggle.tsx` (placeholder); `content/site.ts` gains `mission` + `domains`.

**Known follow-ups (out of this sprint's scope):** global NavShell lanes still link to unbuilt pages (404) — a page-build concern; visual/spacing look-dev on `/` is the human acceptance gate.

## V2 · Sprint HS-1 shipped (`v0.5.0-alpha`, D-039)

**Design tokens are now V2 and DARK-FIRST** (`globals.css`): committed palette (graphite ramp + Signal-Azure `#3E8EFF`/`#0A66E0`), light "Paper" as a first-class equal, new `--scene-*` tokens, motion tokens per bible §12.2 (+ `settle` easing). `next-themes defaultTheme="dark"`. The shipped landing re-themes automatically.

**Hero Scene brought to V2** (`features/hero-scene/`, still at `/dev/hero`):
- **Boot sequence** (Act I): new headless `SceneDirector` + `bootProgressRef` — the workspace "comes online" (once/session, ≤1.1s, skippable, RM-instant).
- **Luminance-not-hue graph**: unlit nodes (brightness = recency), accent only on the active node, staggered draw-in outward from the Twin, group illumination by act, Dex awakening (resting→curious→active). Still 2 draw calls; calm at rest.
- **Tokenized light rig + Twin/bench** — no hex in scene code now (cool key + one warm task-light).
- Verified: typecheck + build clean; **three.js still absent from First Load JS**; GLB swap contract unchanged (every object is still a swap).

**Next V2 sprints:** implement remaining pages per the bible's 5-archetype system (Landing composition, Work index/detail, Research/Publications, Posts, About/Timeline/Skills, then tools/admin). Any public knowledge-graph surface is gated on real content (no-fake-data); the placeholder graph stays on `/dev/hero`.

---

## (Pre-V2 history below)

Phase 5 begun — **Sprint 1 (landing) implemented**; Phase 4 items (database plan, deployment, component guidelines) still open in parallel.

## Completed

**Documentation (docs 01–16):** PRD · System · XA · DSVL + Animation · IA · Wireframes · Brand · Tokens · Landing spec v1.1 (review-approved 84/100). Decisions D-004…D-027.

**Sprint 0 (D-028):** `apps/web` foundation — ratified stack, tokens as Tailwind v4 `@theme`, layout system, motion recipes, primitives, contracts. Build verified.

**Sprint 1 (D-029):** Landing implemented per `specs/landing.md` v1.1 —
- Hero: server-rendered text + CSS-only entrance (LCP never waits on JS); **graph motif** (9 nodes, R2 guardrails, Motion pathLength, once-per-session, reduced-motion = pre-drawn); R5 staleness rule; CV CTA renders only when a CV file exists
- S2–S5 data-driven with **graceful self-hiding** (no fake data anywhere); S4 has no animation (data is still)
- S7 contact = v1.0 resolution beat (R3); real Footer = sitemap-of-record + **build-date freshness stamp** (the quiet reveal)
- Dex Preview (v1.5) and News slot (v2) not rendered — graceful absence
- New reusables: CopyButton, ThemeToggle, `animate-entrance` CSS utility, local ContentService, 404 page
- **Build verified:** static prerender, 150 kB first-load on `/`

## Major direction change (this session)

**The hero is now an interactive 3D scene** (owner directive, D-030; architecture ratified as D-031 / [`../docs/17-HERO_SCENE_ARCHITECTURE.md`](../docs/17-HERO_SCENE_ARCHITECTURE.md)):
- Scene graph: data-driven knowledge graph + **the Twin** (stylized 3D Deepak at a workbench — vocabulary: Twin = 3D figure, Dex = the AI) + Dex as a luminous spatial entity
- Scroll-scrubbed camera rail, five acts, DOM-overlay text always (identity legible at scroll-zero in every tier)
- **Tier ladder:** Full 3D / Lite 3D / **Tier 0 = the shipped Sprint 1 hero (retained verbatim)**; reduced-motion = composed keyframe stations
- Hard budgets as release criteria; asset pipeline with two owner sign-off gates (concept → blockout) before production spend
- D-020 partially superseded (stylized only — photoreal/AI-imagery bans survive); D-026/D-027 superseded in hero scope; `specs/landing.md` → v1.2

## In Progress

- Landing (Tier 0) implemented but release-gated: real content in `content/site.ts`, R4 copy tests
- Hero scene: architecture approved; awaiting engine ratification + concept gate #1

## Hero Scene Bible (this session)

Creative direction complete — [`../docs/18-HERO_SCENE_BIBLE.md`](../docs/18-HERO_SCENE_BIBLE.md) (D-032): recency-as-proximity spatial thesis; Twin style system (matte-ceramic, eyes-suggested, no eye contact, no close-ups) with a **likeness gate — reference images of Deepak do not exist in the repo yet and are required for gate #1**; Dex life cycle incl. citation-trail illumination; luminance-not-hue graph logic + growth-on-publish; five-shot camera grammar, no idle camera; particles-as-information (4 data-event types, ambient sparkle refused); 5%-step scroll bible; cut-order documented for scope pressure.

## Personal OS Runtime architecture (latest — docs only)

**[`../docs/23-PERSONAL_OS_RUNTIME.md`](../docs/23-PERSONAL_OS_RUNTIME.md) (D-038):** the permanent runtime spine. A two-plane **Kernel** — Event Bus (facts/choreography) + Capability Registry (typed queries) — coordinates ten runtimes; no module imports another (only kernel-owned contracts). Overrode the brief's "event-bus-only" instruction with reasons (queries ≠ fire-and-forget). Single-writer law; Accessibility is the one runtime that never degrades (the floor). **Explicitly a target skeleton adopted incrementally — not a rewrite**; the shipped Hero Runtime becomes an unmodified client; existing stores (`ui-store`, `hero-store`, `ContentService`, next-themes, MotionConfig) become runtime faces by rename-and-formalize. No code this session.

## Sprint H-01 shipped: hero runtime foundation

**`features/hero-scene/` is real, building code** (D-037, `v0.4.0-alpha`): tier gate → scroll/pointer bridges → camera rail (code-authored 5-station stand-in, manifest-swappable for `cam_rail.glb`) → perf governor (DPR-first + shedding + recovery) → anchor projector → focus proxies/overlay → error ladder (boundary + context-loss guard) → asset manifest/loader contracts → placeholder objects (instanced graph in 2 draw calls, Twin capsule, breathing Dex, particles-render-nothing with emitter API). Verified: build clean, zero warnings, **three.js absent from all First Load JS**, landing untouched. Lives at **`/dev/hero`** (404s in production). Every future object is a swap, not a rework.

## Runtime architecture ratified + engine chosen

**[`../docs/22-HERO_RUNTIME_ARCHITECTURE.md`](../docs/22-HERO_RUNTIME_ARCHITECTURE.md) (D-036):** engine = **React Three Fiber** (closes the docs/06 queue item). The scene is an enhancement layer — DOM complete before/without the canvas; tier gate before any 3D byte; refs-not-state for 60fps values; native scroll scrubs the baked Blender rail; graph in 2 draw calls; error ladder resolves every failure to a designed lesser tier. **The hero implementation sprint is now unblocked on the engineering side** — only assets (photo-gated Twin) and budget remain owner-gated; bench/rail/procedural-scene work can begin.

## Blender pipeline ratified

**The artist's handbook** — [`../docs/21-HERO_BLENDER_PIPELINE.md`](../docs/21-HERO_BLENDER_PIPELINE.md) (D-035): the .blend is NOT the scene — Blender makes only Twin + bench set + camera rail (everything else is runtime/procedural). Rig contract 23 bones, 5 clips, LOD 60k/25k/8k, textures ≤8MB, glTF→Draco→KTX2 chain, QC lint. **Production can start today on the bench set and camera rail** (gate #2 blockout needs no owner inputs); the Twin remains photo-gated.

## Moodboard spec ratified

**Look-dev contract** — [`../docs/20-HERO_MOODBOARD.md`](../docs/20-HERO_MOODBOARD.md) (D-034): materials with roughness targets, lighting in Kelvin, 35mm lens, governed absences (no bloom / no mirrors / no in-scene glass), ≥55% negative space, licensed micro-details, 16-tile reference list, 8-point acceptance checklist. Gate #1 frames are judged against this checklist.

## Art direction ratified

**"The Drafted Laboratory"** — [`../docs/19-HERO_ART_DIRECTION.md`](../docs/19-HERO_ART_DIRECTION.md) (D-033): the Warm Lab drawn by the Drafting Space's hand. Solids carry hairline construction lines; new content is drawn into existence; accent = "the live line"; **the Twin is exempt from construction lines (the human is never a diagram)**; ≥80%-solid-at-rest guard. Decisive: **tier continuity** — Tier 0's 2D motif is the same world at its drawing layer. Eight directions explored and ranked; C and E rejected on named law collisions. Gate #1 packet defined (5 frames incl. tier-continuity proof).

## Next Steps

1. **Owner (blocking gate #1):** supply reference photos of Deepak → Twin style frames *in the Drafted Laboratory direction* → gate #1 review (uncanny check on drawings); also size the 3D asset budget
2. Engine/library ratification into `docs/06` (R3F-class vs vanilla WebGL-class) before any scene code
3. **Owner content pass** — fill `content/site.ts` TODO(copy) fields + first real projects/posts (feeds page and scene graph alike)
4. `docs/09-DATABASE_PLAN.md` + real content layer behind the existing interface
5. Next page sprints: Projects index/detail (shared-element pattern), then Posts
6. `docs/07`, `docs/10` + vendor ratification → first deploy (Tier 0 can deploy before the scene exists)

## Notes

Version: **`v0.3.0-alpha`**. Still pending with owner: Dex name veto, monogram, accent hue sign-off (provisional values in `globals.css` tier-1). Lighthouse audit deferred to first deploy environment (local numbers are not the release evidence).
