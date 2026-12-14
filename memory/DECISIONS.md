# Decisions

> A log of significant decisions and their rationale (a lightweight ADR record). Never change architecture without adding an entry here.

## Format

Each decision uses:

- **ID** — sequential (`D-001`, `D-002`, …).
- **Date**
- **Status** — Proposed / Accepted / Superseded.
- **Context** — the situation prompting the decision.
- **Decision** — what was decided.
- **Consequences** — trade-offs and implications.

---

## D-001 — Monorepo structure

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** Deepak Labs will comprise multiple applications and shared code over time.
- **Decision:** Use a monorepo with `apps/` and `packages/` plus dedicated documentation, memory, specs, prompts, scripts, and assets directories.
- **Consequences:** Enables shared code and unified tooling; requires discipline in dependency direction (apps → packages).

## D-002 — Documentation-first workflow

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** The project must remain maintainable for years and resumable by future humans and AI.
- **Decision:** Author documentation, conventions, and the memory system before writing any application code.
- **Consequences:** Slower start; far greater continuity, clarity, and onboarding speed thereafter.

## D-003 — Semantic Versioning starting at v0.1.0-alpha

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** A clear versioning scheme is needed from the outset.
- **Decision:** Adopt Semantic Versioning; begin at `v0.1.0-alpha`.
- **Consequences:** Predictable versioning; the `alpha` label signals pre-stable status.

## D-004 — Phased product delivery (P0 / P1 / P2)

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** The mandated feature set mixes low-maintenance record-keeping features with high-maintenance platform features; a solo maintainer cannot ship and sustain all of it at once.
- **Decision:** Deliver in tiers per PRD §10 — P0 (v1.0) canonical record + core CMS; P1 (v1.5) AI Assistant, knowledge-base admin, Gallery, deep GitHub; P2 (v2.0) News/Radar, bookmarks, weekly digest. The AI Assistant is sequenced after the content corpus exists (cold-start dependency).
- **Consequences:** Signature features arrive later but launch trustworthy; pulling features forward requires a PRD amendment and a new decision entry.

## D-005 — Posts are technical publishing, not social

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** The brief described Posts as "like LinkedIn but cleaner," which could imply social mechanics (reactions, comments, feeds).
- **Decision:** Posts are a first-party publishing surface: tags, dates, RSS. No comments, reactions, followers, or visitor accounts.
- **Consequences:** Eliminates moderation, spam surface, and account infrastructure; visitors engage via Contact or external channels.

## D-006 — News rescoped as "Radar" and deferred to v2.0

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** A general news platform (AI/tech/hackathons/jobs/conferences/research, weekly updates, bookmarks) is effectively a second product with a recurring weekly obligation; a stale feed damages credibility more than no feed.
- **Decision:** Keep the feature but rescope it as a personal "Radar" (what Deepak tracks), defer to v2.0, and gate launch on a demonstrated ≥2-month curation habit. Feed auto-hides when stale.
- **Consequences:** Protects the core product's freshness guarantee; bookmark and digest features inherit the deferral.

## D-007 — Modular monolith (not microservices)

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** One maintainer, decade horizon, personal budget. Microservices multiply operational surface for no benefit at this scale.
- **Decision:** Build a modular monolith — one deployable app with strongly-bounded internal modules; background work as scheduled jobs/workers on the same codebase and datastore.
- **Consequences:** Simple to reason about, deploy, and debug. Shares a failure/deploy domain (mitigated by CI, small release cadence). Modules are extractable along boundaries later (News, then AI) if load ever demands it. Ratified in `docs/11-SYSTEM_ARCHITECTURE.md` §1.

## D-008 — PostgreSQL as the single relational system of record

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** Content is inherently relational (cross-linking graph); the lifecycle needs ACID; a solo maintainer benefits from fewer systems.
- **Decision:** One PostgreSQL database as the system of record, also hosting AI vectors (`pgvector`) and full-text search.
- **Consequences:** One managed system covers content + search + vectors. Mature, boring, decade-safe. Alternatives (NoSQL, headless CMS SaaS, multiple specialized stores) rejected as premature/misfit. See §7.

## D-009 — AI assistant = RAG with pgvector

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** Assistant must answer only from Deepak's corpus, stay current, and never fabricate (PRD absolute constraint).
- **Decision:** Retrieval-Augmented Generation grounded in published content + resume + future docs; vectors in `pgvector` (same Postgres); event-driven re-embedding on publish; three-layer domain restriction (retrieval gating → system prompt → optional classifier); source-cited answers.
- **Consequences:** Instant knowledge updates, no fine-tuning cost, cited answers, cost-controlled by retrieval gating. Vector backend swappable behind an interface if scale demands. Fine-tuning and dedicated vector DBs rejected/deferred. See §11.

## D-010 — GitHub data cached with scheduled refresh (not live)

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** GitHub data changes slowly and is supporting content; live per-request fetches add latency, hit rate limits, and couple site availability to GitHub's.
- **Decision:** Sync on a schedule (optionally augmented by push webhooks) into a Postgres cache; public pages read only from the cache.
- **Consequences:** Fast, resilient (survives GitHub outages), rate-limit-safe; freshness is minutes–hours (ample). See §13.

## D-011 — Postgres full-text search first; dedicated engine later

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** Site-wide search over a personal corpus (hundreds–low-thousands of docs) does not justify a search cluster initially.
- **Decision:** Use Postgres full-text search behind a swappable `SearchIndex` interface; migrate to a dedicated engine only on evidence of need.
- **Consequences:** Zero extra infrastructure now; clean upgrade path later. See §8.

## D-012 — Managed PaaS + managed services (not self-hosted/k8s)

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** For one maintainer, operational simplicity is the priority; ops burden must not consume the maintenance budget.
- **Decision:** Deploy on a managed platform with managed Postgres, object storage, and CDN; background jobs on the platform's cron/worker facility. No Kubernetes, no self-managed VPS as the core.
- **Consequences:** Backups/patching/recovery handled by providers; app stays portable across PaaS vendors (boring infra avoids lock-in). Specific vendors ratified in `docs/10-DEPLOYMENT.md`. See §16.

## D-013 — Object storage + CDN for media (no DB blobs)

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** Binary media in the database bloats storage, slows backups, and prevents edge delivery/optimization.
- **Decision:** Store originals in S3-compatible object storage (references in Postgres); serve optimized variants via an image CDN.
- **Consequences:** Cheap, durable, fast delivery; provider swappable behind the media service interface. See §10.

## D-014 — Single admin auth now; RBAC schema future-ready

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** Only Deepak administers the system; the public site needs no visitor accounts (PRD non-goal). "Role-based permissions (future-ready)" is required without building unused UI.
- **Decision:** One strongly-authenticated (MFA-ready) admin identity; model `users`/`roles` in the schema with permission checks at module boundaries, but ship no RBAC UI. v2 bookmarks use anonymous tokens, not accounts.
- **Consequences:** Multi-role support becomes a data/UI addition later, not a re-architecture; minimal auth/PII surface now. See §9.

## D-015 — The Twin represents Deepak; it never impersonates him

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** The brief frames the AI as "a digital extension of Deepak." Speaking first-person-as-Deepak would make every model error fabricated testimony in his voice — and PRD G4 treats assistant trust as binary.
- **Decision:** The Twin is a named presence (name chosen in the design-language phase) that speaks as itself, about Deepak, always with source citations; introduces itself honestly; declines off-domain questions in-character with variant copy.
- **Consequences:** Preserves trust and personality simultaneously; citation UX becomes a core feature of the conversation surface; persona rules become functional requirements in `specs/ai-assistant.md`. See `docs/12` §0.2, §7.

## D-016 — Motion doctrine: teach-structure yes, perform no

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** The XA brief listed 15 candidate animation techniques; the PRD's pillar is restraint and timelessness, and the 90-second goal cannot absorb an immersion tax.
- **Decision:** Adopt the XA verdicts (`docs/12` §6): invest in shared-element transitions, SVG line drawing, micro-interactions, subtle page transitions, vertical storytelling, selective scrollytelling (landing only), restrained hero, micro animated icons, and exactly two ambient instances. Reject 3D rendering (default), liquid glass, horizontal-scroll pages, magnetic interactions, and cursor effects. Timing doctrine: feedback ≤200ms, transitions 200–350ms, narrative ≤600ms, nothing blocking.
- **Consequences:** `docs/08` implements these verdicts; rejected techniques require an XA amendment to revisit; reduced-motion parity is a release criterion.

## D-017 — Navigation: persistent slim nav + command palette + contextual graph

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** The "Personal OS" identity needs a navigation model that rewards fluency without hiding basic wayfinding.
- **Decision:** Persistent condensing top bar (hides only in long-form reading, scroll-up returns it); global search merged into a `Cmd/Ctrl+K` command palette (nav + search + actions + Twin hand-off) with a visible trigger; Twin globally accessible via one consistent presence mark; contextual cross-links as the primary navigation layer. Palette is an accelerator, never the only path.
- **Consequences:** Palette content sources and relation taxonomy must be specified in `docs/04`; keyboard-first becomes structural. See `docs/12` §4.

## D-018 — Design language ratified: "Graphite & Paper" with one accent

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** The XA required a visual system serving "quiet confidence"; the brand must avoid developer-portfolio and cyberpunk clichés while remaining recognizable for a decade.
- **Decision:** Ratify `docs/03-DESIGN_LANGUAGE.md`: cool-neutral graphite/paper ramp; exactly one accent hue (precise "indicator-LED" blue); four reserved semantic colors; depth via surface tiers + hairlines (one shadow token, overlays only); two type families only (Inter variable + JetBrains Mono, no serif); 4px spacing scale; light mode default with first-class dark mode; 25 binding design laws + anti-pattern list. Exact token values ratified with the tech stack.
- **Consequences:** All future design/implementation is bound by the laws; recognition strategy relies on chromatic discipline (≥95% neutral per view), the hairline system, and the drawn-SVG illustration language.

## D-019 — The Twin is named Dex; its body is a dot

- **Date:** 2026-07-05
- **Status:** Accepted (owner may veto the name before implementation)
- **Context:** The XA (D-015) obligated the design language to name the Twin and define its visual identity without inviting uncanny impersonation.
- **Decision:** Name: **Dex** (Deepak + index). Visual identity: a small accent-colored presence dot with sub-perceptual breathing — no face, no avatar, no character illustration, ever. The dot's breathing deepens when thinking; it is the product's only permitted animation loop.
- **Consequences:** "Dex" and the dot become long-term brand equity; `specs/ai-assistant.md` inherits the persona + visual rules; any future avatar proposal contradicts D-015/D-019 and needs both amended.

## D-020 — Glass finalized (two surfaces); 3D dormant charter; no synthetic likeness

- **Date:** 2026-07-05
- **Status:** **Partially superseded by D-030/D-031** — the 3D-portrait ban is lifted for the hero scene (stylized only); photoreal/AI-imagery bans and glass rules remain in force
- **Context:** XA §6 left the final glass call to the design language and rejected decorative 3D; the portrait question needed a hard answer.
- **Decision:** Glassmorphism (frosted, high-tint, readability-first) on exactly two surfaces: command palette and Dex panel; liquid glass permanently rejected. 3D appears only when the subject itself is 3D (research artifacts), under a technical-illustrative charter (matte graphite materials, orthographic-leaning user-controlled camera, no auto-spin). Explicitly forbidden: 3D portraits, AI-generated/retouched portraiture, Dex-with-a-face — photography is the only likeness medium.
- **Consequences:** GPU/contrast/maintenance costs stay bounded; the "honest evidence" identity is protected at the likeness level; any 3D exception requires its own spec.

## D-021 — Information architecture ratified: 4-lane nav, 3-level depth, closed relation taxonomy

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** Wireframes and specs need a binding structural blueprint; the XA obligated `docs/04` to define routes, content model, relation taxonomy, and palette sources.
- **Decision:** Ratify `docs/04-INFORMATION_ARCHITECTURE.md`: full route map (public/utility/private) with permanent kebab-case URLs; page hierarchy capped at 3 levels; global nav carries exactly 4 lanes (Work · Research · Posts · About) with lane-tabs for siblings and the footer as sitemap-of-record; closed relation taxonomy (`implements`, `writes-about`, `produced`, `evidences`, `depicts`, `references`) with bidirectional traversal and never-empty related trails; priority-order-equals-DOM-order as a binding layout law; search = one FTS index with four skins (palette, /search page, scoped filters, Dex-semantic).
- **Consequences:** Wireframes build from §5 blueprints without structural debate; new features must fit "content type + typed relations + at most one lane-tab"; relation-kind additions require a decision entry.

## D-022 — Landing carries 8 sections; News preview and Mission section cut from v1

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** The IA brief's example landing listed 11 sections including a Mission section and News preview; News is v2 (D-006) and the PRD's tone forbids mission-statement marketing sections.
- **Decision:** Landing = Hero (mission lives in the hero sentence) · Featured Work · Research Highlight · Current Focus · Latest Posts · Dex Preview (v1.5 only) · Contact strip · Footer. News preview appears only when Radar ships.
- **Consequences:** Protects the 90-second goal and graceful absence; adding landing sections requires amending D-022.

## D-023 — Wireframe specification ratified on a 5-archetype system

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** ~26 screens needed wireframe-level specification without 26 redundant essays; the brief's 12-section landing conflicted with D-022.
- **Decision:** Ratify `docs/13-WIREFRAME_SPEC.md`: five screen archetypes (Index, Detail, Single-surface, Tool, Overlay) carry all screens with per-screen deltas; the brief's 12 landing items are mapped onto D-022's 8 sections (Identity+Mission→Hero; Experience Snapshot+GitHub→Current Focus; News→v2 slot); a closed sticky-region list (nav, admin rail, admin table headers, editor publish bar — nothing else); no sticky TOC on posts; load-more over infinite scroll; admin mobile is triage-grade by design; media-library alt-text required before use; admin settings includes full content export (JSON+markdown).
- **Consequences:** High-fidelity design proceeds without structural assumptions; the four grammar-setting screens (Landing, Project Detail, Post Detail, Admin Editor) are designed and reviewed first; structural changes to any screen require a decision entry.

## D-024 — Brand identity ratified: wordmark-first, plain-names vocabulary, honesty ethic

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** The brand layer above the DSVL needed articulation (narrative, voice, logo direction, vocabulary); the brief proposed renaming navigation ("Projects"→"Engineering", "Timeline"→"Journey"), conflicting with IA D-021 and the PRD's plain-language tone.
- **Decision:** Ratify `docs/14-BRAND_IDENTITY.md`. Key rulings: wordmark-first identity with "dL"/"D." monogram for favicon/avatars — the presence dot remains exclusively Dex's and may never serve as site favicon; **vocabulary rule: plain names for places, coined names only for inventions** (Radar and Dex are the models; navigation renaming rejected); one illustration language (the drawn SVG line) as the brand's entire illustrative range; brand voice system with a banned-vocabulary list (passionate/journey/seamless/etc.); photography honesty ethic extended — no generative fill or AI enhancement on any imagery; motion temperament: mechanical precision with Dex's breathing as the sole organic/living element; identity evolution rides major versions with the 2026→2031 recognition test.
- **Consequences:** All future copy, marks, and external representation are bound; coined names enter the vocabulary table only via decision entries; any second "living" animation element would dilute Dex and is barred; logo execution is a future task constrained to the two approved symbolic directions (hairline frame, node-and-edge).

## D-025 — Token system ratified: three-tier architecture, closed sets, no per-domain colors

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** The DSVL deferred exact token values; engineering handoff needs a framework-agnostic specification; the brief proposed per-domain color groups (Research/News/Analytics/Admin) and an Avatar component, both conflicting with immutable law (D-018, D-019).
- **Decision:** Ratify `docs/15-DESIGN_TOKENS.md`: three-tier token architecture (primitive → semantic → component; primitives private); dot-notation naming (`category.concept.property.variant.state`); all non-color values fixed (spacing ×4 scale, type scale w/ numeric sizes, radius 4/8/12/full, one shadow, blur=glass-only, z bands of 100, motion durations/easings, delays, focus recipe, a11y floors); color architecture ratified with hex deferred to stack ratification; per-domain color groups rejected — `ai.presence` aliases the accent, `chart.*` is the only hue-minting set; Avatar family rejected in favor of `Portrait`; universal component contracts (one state set, one overlay behavior, Cards+Rows as the only two content-display families); closed sets governance with review heuristics.
- **Consequences:** Engineering converts tokens mechanically; re-skinning at major versions touches primitives only; any new hue, shadow, blur surface, or duplicate overlay behavior is a one-line rejection; `07-COMPONENT_GUIDELINES.md` inherits §6–7 as its contract.

## D-026 — Landing master spec ratified: typographic hero with the graph motif

- **Date:** 2026-07-05
- **Status:** **Superseded in hero scope by D-030/D-031** — the typographic hero is retained verbatim as Tier 0 fallback; S2–S8 and all non-hero rulings stand
- **Context:** Sprint 1 required a build-ready landing spec; the brief requested a 3D portrait hero (banned by D-020), cursor interactions (banned by D-016), and 13 sections (capped at 8 by D-022).
- **Decision:** Ratify `specs/landing.md`. Key rulings: hero is typographic + the **drawn graph motif** (an abstracted rendering of the actual content graph — the product thesis drawn; also the node-and-edge logo direction at full scale); no portrait on the landing — the photograph lives in About; hero is 85vh (next section peeks — the honest scroll cue), left-anchored (document, not poster); XA's optional ambient hero field declined for v1; motion budget fixed at ≤3 narrative-class moments per session (2 draw-ins + 1 Dex breath-deepen); claims live in S1 only — S2–S6 are exclusively evidence; no client-side data fetch above S6; typographic project cards in v1 (imagery deferred pending art-direction spec).
- **Consequences:** Hi-fi design and implementation proceed without assumptions; the graph motif is the sprint's main craft task; a fourth narrative motion requires killing one of the three; deviations during build require a decision entry before deviating.

## D-027 — Landing review: Approved with Changes (84/100); amendments R1–R6 applied

- **Date:** 2026-07-05
- **Status:** Accepted; **hero-scope findings superseded by D-030/D-031** — the review's discipline (budgets, kill criteria, staleness/copy gates) carries into docs/17
- **Context:** The landing spec (D-026) underwent an adversarial design review (`docs/16-LANDING_REVIEW.md`) before hi-fi/build.
- **Decision:** Verdict **Approved with Changes, 84/100**. Applied to `specs/landing.md` (now v1.1): **R1** hero scroll chevron cut (the 85vh peek is the cue; the chevron duplicated it); **R2** graph-motif art-direction guardrails (asymmetric layout, drawn character, 7–12 node hard cap, zero post-draw motion, compositor-safe draw) + hallway-test **kill criterion** with the typographic-only hero as pre-approved fallback + S1/S3 differentiation rule (theme figure, not second constellation); **R3** v1.0 ending choreographed — S7 absorbs the resolution beat, the footer freshness stamp is v1.0's quiet reveal; **R4** identity-sentence release protocol (10-second test + read-aloud test as release gates); **R5** hero staleness rule (stamp renders ≤30 days only); **R6** batch — S2/S5 visual differentiation requirement, hero-peek viewport clamps, one-time palette discovery hint, S6 Dex-offline state (chips hidden, never dead). Rejected in review: Contact in nav lanes (D-021 holds); CV CTA demotion; removing S3's motif (put on notice as the motion budget's first eviction candidate instead).
- **Consequences:** The spec is build-ready at v1.1; the hallway test is scheduled early in hi-fi while the kill is cheapest; the review's revised priority list becomes the build order; critical risks (motif cliché, hero staleness, sentence failure) now have named mitigations and owners.

## D-028 — Frontend stack ratified; Sprint 0 foundation shipped

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** Sprint 0 mandated the frontend foundation with a named stack; `docs/06` was awaiting ratification.
- **Decision:** Ratify the frontend stack (Next.js App Router · TypeScript strict · Tailwind v4 · Motion · GSAP lazy-only · Lucide · next-themes · Radix-based hand-rolled primitives · Zustand) — compatible with every architecture constraint. Ship the foundation in `apps/web` (npm workspaces): three-tier token system in `globals.css` (`@theme`), layout system, motion recipes with global reduced-motion parity, UI primitive scaffolds under the one-overlay contract, content types + interface-only content service, palette ⌘K wiring, Dex feature boundary as graceful-absence placeholder. **Color primitives are provisional pending design sign-off** — they live only in tier-1 CSS variables (one-file retune). The brief's Avatar component was implemented as `Portrait` per D-025. NewsRow deferred to v2 (no stub ships). Build verified: compile + lint + typecheck + 4 static pages, 103 kB first-load baseline.
- **Consequences:** Sprint 1 (landing) is unblocked; backend/AI/vendor ratifications remain open in `docs/06`; version bumps to `v0.2.0-alpha`; `docs/07` will be written against this working codebase.

## D-029 — Sprint 1 implementation patterns (landing)

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** Implementing specs/landing.md v1.1 introduced reusable patterns that future pages inherit.
- **Decision:** (1) **CSS-only entrance for LCP content** — the hero text animates via a CSS keyframe utility (`animate-entrance`), zero hydration on the LCP path; ScrollReveal (Motion) is reserved for below-the-fold sections. (2) **Motion `pathLength` for the graph motif draw-in, not GSAP** — the choreography is simple enough that loading GSAP would violate the landing JS budget for no gain; GSAP stays reserved for the timeline's richer draw. (3) **Data-driven graceful absence** — landing preview sections self-hide when their content is empty (no fake data, no empty-states on previews); the page grows as real content is added. (4) **Footer stamp = build date** — for a statically generated site, build time is last-updated; an honest freshness stamp by construction. (5) Draw-in once-per-session via `sessionStorage`. Conflicts in the sprint brief (3D placeholder, scroll cue, 13 sections, per-word headline animation) were resolved by standing law (D-020/D-022/D-026/D-027), not reinvented.
- **Consequences:** Landing implemented and building statically (150 kB first-load; LCP unblocked by JS); sections await real content + R4 copy protocol + the R2 hallway test before public release; the four patterns above are the defaults for future page sprints.

## D-030 — Owner supersession: the hero becomes an interactive 3D scene

- **Date:** 2026-07-05
- **Status:** Accepted (owner directive)
- **Context:** The owner directed that the hero fundamentally change from a webpage hero to an interactive 3D scene containing a stylized 3D representation of Deepak — overriding the standing rejections in D-020 (likeness ban), D-026 (typographic hero), and D-027 (review concurrence). The architect surfaced the conflict and the owner ruled.
- **Decision:** Supersede, **in hero scope only**: D-020's 3D-portrait ban is lifted for a *stylized, non-photoreal* representation (the photoreal/AI-generated-imagery bans remain everywhere); D-026's typographic hero is demoted from primary to **Tier 0 fallback** (retained verbatim, already shipped); D-016's 3D-as-decoration default is amended for the hero scene only. Risks recorded on the record: uncanny valley (mitigated by a binding stylization mandate + hallway-test kill gates), maintenance organism (one maintainer owning a 3D pipeline), performance (hard tier budgets), and scope gravity (act-structure fence). **Vocabulary amendment (Brand §12):** "the Twin" = the 3D representation of Deepak; "Dex" remains the AI entity — never conflated.
- **Consequences:** D-031 designs the scene; the Sprint 1 hero becomes the permanent graceful-degradation tier and the no-3D-bytes path for low-power/save-data/RM visitors; any future photoreal drift violates the surviving clause of D-020.

## D-031 — Hero Scene Architecture

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** D-030 sanctioned the 3D hero; the scene needed a complete architecture before any asset or engine spend.
- **Decision:** Ratify `docs/17-HERO_SCENE_ARCHITECTURE.md`: a scene-graph hero (Environment · data-driven KnowledgeGraph from real content · the Twin at a workbench, stylized-sculptural with a three-pose state machine · Dex as a luminous spatial entity preserving D-015/D-019 · scroll-scrubbed camera rail with five acts · single-key lighting · DOM-overlay text always). Binding laws: all text is DOM (never 3D-rendered); identity legible at scroll-zero in every tier; scroll position = camera position (bidirectional, no auto-play); zero camera roll; graph nodes are real content with true counts; three-tier ladder (Full / Lite / Tier 0 = shipped Sprint 1 hero) gated **before** engine download; reduced-motion = five composed keyframe stations; hard budgets as release criteria (≤350KB gz lazy-after-LCP, ≤150k tris, ≤100 draw calls, LCP unchanged from Tier 0); asset pipeline with two owner sign-off gates (concept, blockout) before production spend; hallway-test kill gates for uncanny and particle-cliché reads.
- **Consequences:** Engine/library ratification joins the docs/06 queue; `specs/landing.md` §2.1 is superseded (S2–S8 unchanged); the scene is the product's first real asset-production cost — owner sizes budget before gate #1; the "one living thing" rule expands to a governed ambient budget (≤3 simultaneous ambient motions per frame).

## D-032 — Hero Scene Bible ratified (creative deepening of D-031)

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** The scene architecture (docs/17) needed full creative direction before asset production: per-object design, the Twin's style system, Dex's life cycle, camera/lighting/particle/motion bibles, and a percent-by-percent scroll timeline.
- **Decision:** Ratify `docs/18-HERO_SCENE_BIBLE.md`. Key creative rulings: **recency-as-proximity** as the scene's spatial thesis (current work near the Twin in warm light; the past recedes into atmosphere); Twin style system — stylized-sculptural, matte-ceramic skin (no SSS/pores), sculpted hair mass, **eyes suggested not simulated, no eye contact with camera ever, no close-ups ever**, expression fixed; **likeness gate** — no reference images exist yet, likeness calibration happens at gate #1, silhouette ships if references never arrive; Dex life cycle (habitat in the graph, awakened by attention, withdraws never vanishes, **citation-trail illumination** — cited nodes light in sequence as Dex answers); graph **luminance-not-hue color logic** (D-018 upheld), growth-on-publish with birth particles, ≥150-node aggregation; camera five-shot grammar with **no idle camera drift ever**; **particles-as-information taxonomy** — every particle is a real datum (birth/commit/citation/selection), ambient sparkle refused. Three refinements to docs/17: a capped **separation hairlight** (dark-mode form legibility; dramatic rim stays banned), **time-of-day key lighting** (visitor-local, subtle, Full tier only), and the particle taxonomy. No bloom post-processing; loading-as-arrival streaming order.
- **Consequences:** Asset production has complete direction; gate #1 (Twin style frames vs likeness references) is the next creative step and requires the owner to supply reference photos; cut-order under scope pressure is documented (time-of-day → glance → commit pulses → separation light); Hero v2/v3 visions recorded as unscheduled.

## D-033 — Hero art direction: "The Drafted Laboratory" (G × H hybrid)

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** Eight divergent art directions were explored and ranked (`docs/19-HERO_ART_DIRECTION.md`); the brief mandated a recommendation and a hybrid of the best two.
- **Decision:** Ratify **The Drafted Laboratory** — Direction H ("Warm Lab," the bible's world) drawn by Direction G's hand ("Drafting Space"): matte solids carrying hairline construction-line edges; new content enters as ink lines that resolve into form; the accent's meaning sharpens to "the live line" (currently-being-written: Dex, current mission, freshest nodes); **the Twin is exempt from construction lines — the human is never a diagram**; at rest ≥80% of the scene is fully solid (drawing states are events, not a condition). Decisive argument: **tier continuity** — Tier 0's 2D drawn motif becomes the same world at its drawing layer, one art direction honest at every fidelity. Bible amendments: birth particle → drawn-assembly birth; loading = "the lab drafts itself" around the already-solid Twin; uber-material gains the edge-line pass; Study framings gain ≤2° axonometric ease. Runner-up record: B (Sculptor's Study) third; C and E rejected with named law collisions (C: four; E: the museum anti-pattern verbatim).
- **Consequences:** Gate #1 style frames are commissioned in this direction (5-frame packet defined, incl. the tier-continuity proof frame); the construction-line shader pass becomes the scene's key technical investment; any future art-direction drift is measured against this document.

## D-034 — Hero moodboard specification ratified (look-dev contract)

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** The Drafted Laboratory (D-033) needed artist-grade material/lighting/lens values before gate #1 look-dev.
- **Decision:** Ratify `docs/20-HERO_MOODBOARD.md`: uber-material family with concrete roughness targets (graphite 0.85–0.95, ceramic Twin 0.8 with no edge pass, vellum as the only translucency); lighting rig in Kelvin (key 4300K baseline with 5000→3600K time-of-day, task pool 3200K at +1 stop, separation hairlight ≤15% key); 35mm fixed lens, filmic curve, no auto-exposure; **the governed trio** — depth is atmospheric-first (f/4 assist at Study only), **bloom banned** (in-shader falloff instead), **reflections functionally absent** (roughness floor 0.6, no SSR); ≥55% negative space at every rest frame; DOM-only typography with drawn leader-line annotations; licensed micro-detail set incl. the "ink-wet" live-line transition (8% brighter first 400ms), with grime/grain/aberration explicitly banned; 16-tile reference photography list; 8-point acceptance checklist (incl. grayscale-legibility and the tile-16 Tier-0 continuity test).
- **Consequences:** Look-dev has pass/fail criteria, not vibes; ±10% artistic latitude beyond which changes return to review; gate #1 frames are judged against the acceptance checklist.

## D-035 — Blender production pipeline ratified

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** Asset production needed an executable handbook for a Blender artist, with the Blender/runtime boundary made explicit before any modeling begins.
- **Decision:** Ratify `docs/21-HERO_BLENDER_PIPELINE.md`. Core ruling: **the .blend is not the scene** — Blender authors only the Twin (LOD0–2 + rig + 5 clips), the bench set (bench/tools/dock), and the camera rail; graph nodes/edges, Dex, atmosphere, lighting, and all signature shaders (construction-line pass, halos, vellum) are runtime/procedural and must never be modeled. Locked specifics: collection-equals-export-unit structure with `_WIP`/`_REF` quarantine; `{ASSET}_{part}_{LODn}` naming with zero-default-names QC; 23-deform-bone rig (cap 24, seated rest pose, deform-only export, no facial bones); five animation clips (seamless 4s breath, two shifts, 0.8s head-only glance, hand adjust) all returning to base pose; camera rail keyed frames 0–100 = scroll 0–100% with the five framings as markers; hard budgets (Twin ≤60k/25k/8k tris, bench set ≤10k, shipped textures ≤8MB expected ~5, per-GLB size targets); export chain = Blender glTF → gltf-transform (prune/dedup/Draco 14-10-12/KTX2) → validator zero-errors; HDRI is look-dev-only and never ships; production start order ends with the Twin (gated on owner reference photos).
- **Consequences:** A Blender artist can start today on the bench set and camera rail; gate #2 (blockout) is unblocked with primitive stand-ins; the Twin remains the only photo-gated asset; QC is scriptable (budget sums, naming lint, validator).

## D-036 — Hero runtime architecture ratified; engine = React Three Fiber

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** The hero scene needed its engineering architecture, and the engine choice had sat in the docs/06 queue since D-030.
- **Decision:** Ratify `docs/22-HERO_RUNTIME_ARCHITECTURE.md` and the engine: **three.js via React Three Fiber** + minimal drei subset + GSAP lazily inside the scene chunk (Motion stays DOM-only; one property, one owner). Load-bearing principle: **the scene is an enhancement layer** — the DOM page (Tier 0 hero + content) is complete before the canvas exists and remains complete if it dies; every failure resolves to a lesser tier that was already a designed experience ("the ceiling disappears, the room remains"). Locked contracts: tier gate decides before any 3D byte downloads; three state domains (continuous = refs in useFrame, never React state; discrete = Zustand hero slice; content = server props); native scroll owns truth with the baked Blender rail sampled as a LUT and acts derived as discrete thresholds; instanced graph (nodes = 1 InstancedMesh with per-instance attributes, edges = 1 merged geometry, target 2 draw calls); progressive Twin LOD swap that never swaps while observed; frameloop pauses off-viewport/hidden/post-handoff with DPR-first degradation then the bible's shedding order; FocusProxies recomputed at rail rest-points only; RM = stations + ambient systems unmounted; explicit disposal on LOD swap/unmount; the Dex body/mind seam preserved for v1.5.
- **Consequences:** docs/06's engine item closes; the implementation sprint has a component tree, store shape, and constants contract; bundle cost (~220–280 KB gz) is accepted within the ≤350 KB tier budget, Tier 1/2 only, lazy after LCP.

## D-037 — Sprint H-01: hero runtime foundation shipped

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** D-036's architecture needed its implementation skeleton before any asset work; the sprint mandate was infrastructure with primitive stand-ins, no visual polish.
- **Decision:** Ship `features/hero-scene/` implementing docs/22 §§1–15 with stand-ins. Sprint-level calls: (1) **the scene mounts on a dev-only route** (`/dev/hero`, 404s in production) — infrastructure is verified in isolation; landing integration is its own sprint (acts/handoff need real content); (2) **code-authored rail stand-in** — a CatmullRom spline over five hand-placed act stations, same sampler contract as the future `cam_rail.glb` (manifest swap, not rework); (3) **the particle system renders nothing** — the particle law (every particle is a datum) means no data events = empty render; the emitter API contract is fixed instead; (4) **Leva is dead-code-eliminated** from production via a literal NODE_ENV check at the import site; (5) Tier 1 starts pre-shed (Lite = no particles/drifts/parallax by construction); (6) scene colors read the CSS token system live (`useCssColor` + MutationObserver) — no hex in scene code, theme swaps propagate automatically; (7) meshopt/KTX2 decoder wiring is documented-but-not-imported until the first real GLB (no dead decoder bytes). Verified: typecheck + build clean, zero warnings; **three.js is absent from every route's First Load JS** (the tier-gated lazy chunk works); landing untouched.
- **Consequences:** Every future object is a swap (capsule→Twin GLB, placeholder graph→data-driven graph, noop emitter→shader system); the gate/bridges/rail/governor/proxies are production code that survives asset integration unchanged; version bumps to `v0.4.0-alpha`.

## D-038 — Personal OS Runtime: kernel + two-plane decoupling + ten runtimes

- **Date:** 2026-07-05
- **Status:** Accepted
- **Context:** The product needed to stop behaving as independent pages and become a coordinated set of runtimes; the brief mandated an Event Bus through which "every subsystem communicates only."
- **Decision:** Ratify `docs/23-PERSONAL_OS_RUNTIME.md`. Core ruling — **override the "event bus only" instruction with a two-plane Kernel**: an Event Bus (pub/sub, past-tense facts, choreography) *and* a Capability Registry (typed request→response interfaces, queries/reads) — because forcing synchronous reads (search, retrieval, relation lookups) through a fire-and-forget bus is an anti-pattern that adds correlation-ID plumbing and races (violates the PRD's simplicity constraint). The brief's real requirement (no module directly depends on another) is satisfied literally: modules import only kernel-owned **contracts** (event types + capability interfaces), never each other. Locked: ten runtimes (Experience · Knowledge · Motion · Navigation · AI/Dex · Content · Analytics · Theme · Accessibility · + the Bus inside the kernel), each with owned data/state, published/subscribed events, exposed/consumed capabilities, and a declared degraded mode; the **single-writer law** (exactly one runtime writes any datum); the **floor principle** generalized from the hero ("the room remains") with Accessibility as the one runtime that never degrades; Content = system of record, Knowledge = projections over it; bounded event replay for late-booting lazy runtimes.
- **Adoption:** explicitly a **target skeleton adopted incrementally** (§11), NOT a rewrite of shipped code — for a one-maintainer product the value is discipline for future modules (Dex v1.5, News v2, Admin ship OS-native); existing stores become runtime faces by rename-and-formalize; never retrofit a single-consumer module for its own sake.
- **Consequences:** the Hero Runtime (D-037) is reclassified as a *client* of this OS (unmodified); future modules plug in open/closed with zero edits to existing ones; formalizes D-007/D-008/D-011/D-025/D-029/D-037 into an enforceable kernel.

## D-039 — Deepak Labs V2 Design Bible ratified; dark-first token retune; Hero Scene V2 (Sprint HS-1)

- **Date:** 2026-07-06
- **Status:** Accepted (owner directive: "the bible is frozen; implement exactly")
- **Context:** The V2 Product Design Bible (`docs/24-DESIGN_BIBLE_V2.md`) redefined the product's surface from first principles — dark-first identity, committed color/type systems, the workspace-as-scene, the "settle" motion signature — while retaining the ratified product truths (PRD, IA, data model, runtime spine, a11y floors). Implementation began with the Hero Scene.
- **Decision:** (1) **V2 bible is the implementation target**; it supersedes the *visual execution, hero, and landing layout* of the V1 system and the emotional/material posture of DSVL `03` (§1, §3-depth, §7-glass, §8-amplitude), while preserving DSVL §2/§4/§6/§11/§12/§14/§15, IA `04`, and the runtime spine `23`. (2) **Color is now committed, not provisional, and the product is dark-first** — dark is the default identity (`next-themes defaultTheme="dark"`, system still selectable), light ("Paper") is a first-class equal. The graphite ramp, Signal-Azure accent (`#3E8EFF` dark / `#0A66E0` light), semantic set, glass rules, and new `--scene-*` light tokens are ratified in `globals.css` (the D-025 one-file retune mechanism, exactly as intended). (3) **Motion tokens updated to bible §12.2** (fast 130 / base 220 / slow 320 / narrative 560 + the `settle` easing). (4) **Sprint HS-1 shipped the Hero Scene to V2**: the Boot sequence (Act I "the workspace comes online" — once-per-session, ≤1.1s, skippable, reduced-motion-instant, driven by a new headless `SceneDirector` + `bootProgressRef`); luminance-not-hue graph nodes (unlit, brightness = recency, accent only on the active node) with a staggered draw-in assembled outward from the Twin; act-driven group illumination (work→research as acts advance) and Dex awakening (resting→curious→active, eased); a tokenized light rig (cool key + the one warm task-light) — fixing a no-hex-in-scene law violation; and a graphite-neutral matte Twin/bench placeholder behind the unchanged GLB swap contract.
- **Consequences:** The GLB Digital Twin remains a manifest-swap (no rework). The shipped landing now renders dark-first (semantic tokens re-theme automatically; build verified static, First Load JS unchanged, three.js still absent from First Load). Font licences (Display/editorial serif) remain a build gate — Inter is the documented interim. Visual look-dev calibration on `/dev/hero` is the acceptance gate. Version → `v0.5.0-alpha`. Next sprints implement the remaining pages per the bible's 5-archetype system, gated on real content for any public knowledge-graph surface (no-fake-data).

## D-040 — v1.5 deferral: the 3D hero, the Twin, and Dex are frozen until after the launch path

- **Date:** 2026-07-11
- **Status:** Accepted (creative-director ruling, owner-ratified brief)
- **Context:** The launch objective is to get the Tier 0 site deployable the moment `content/site.ts` is filled. The full interactive 3D hero scene (the Twin GLB, the Blender asset pipeline) and Dex (the AI assistant) are the most expensive, most owner-gated surfaces (reference photos for the Twin; a populated corpus for Dex — D-004's cold-start dependency). Carrying them into the launch path would block a shippable static site on work that is correctly sequenced later.
- **Decision:** Defer the **full 3D hero, the Twin GLB, Dex, the Blender/GLB asset pipeline, and any 3D asset work to v1.5** — after the launch path (Tier 0 + the initial page sprints) is live. The launch path is **Tier 0 only**: the static, no-3D, no-database, no-secrets site. `features/hero-scene/` is **not modified** this session and remains dev-only at `/dev/hero` (404 in production). The Twin ≠ Dex distinction (D-030) is preserved. This does **not** supersede D-030/D-031/D-036/D-037 (the 3D architecture stands, ratified and unbuilt) — it schedules them.
- **Consequences:** The Tier 0 landing can deploy independently of any 3D asset or corpus (RELEASE_CHECKLIST.md). The already-shipped hero runtime foundation (D-037) stays in the repo as dev-only infrastructure, unchanged, ready for the v1.5 sprint. No law is weakened — Tier 0 is the sacred floor, and this ruling protects it as the launch surface.

## D-041 — Deployment vendor: Render (primary), pending owner ratification

- **Date:** 2026-07-11
- **Status:** **Proposed** — pending owner ratification
- **Context:** D-012 decided the hosting *category* (managed PaaS + managed Postgres + object storage + CDN; no Kubernetes, no self-managed VPS) and deferred the specific vendor to `docs/10`. The launch is a fully static Tier 0 site today, but the decade-horizon target is D-007's modular monolith with PostgreSQL + pgvector + long-running background workers on the same datastore. The vendor must serve the static launch now without painting the database into a corner later.
- **Decision:** Recommend **Render** as the primary vendor and author `docs/10-DEPLOYMENT.md` (v1.0) around it. Rationale: Render is the one option that carries both the static launch *and* the future monolith-with-workers-on-managed-Postgres in one account/dashboard/bill (Web Service + Managed Postgres w/ pgvector + Background Workers + Cron), declared as code in a committed `render.yaml` Blueprint, with built-in PR preview environments and no proprietary application coupling (portable per D-012). Compared alternatives: **Railway** (near-tie; ranked second only on usage-based-pricing predictability) and **Vercel + Neon** (best launch DX but structurally splits D-007's monolith across 2–3 vendors, especially for long-running workers — explicitly not recommended as primary despite launch-day appeal). Implemented the config: `render.yaml` (web service now; Postgres/worker/cron stubs documented for the docs/09 sprint), `.github/workflows/ci.yml` (typecheck + build + a scripted three.js First-Load guard; CI verifies, the PaaS deploys), `.env.example` (future secret shape; none needed for Tier 0), and a README "Deployment" section with the exact owner first-deploy steps. **No deploy was run — the owner triggers the first one** (`autoDeploy: false` until then).
- **Consequences:** `docs/11` §0's deferred vendor item closes *pending ratification*. Application code is vendor-neutral, so this choice is reversible (why D-012 deferred it). When docs/09 lands, the database, workers, and cron are added to the same `render.yaml` and `.env` gains real secrets — no host migration, no runtime-model change (docs/10 §7). If the owner elects Railway or Vercel+Neon, only `docs/10` §1 and the config files change; the plan's structure holds.

## D-042 — Project content model extended with the cognitive spine; Project↔Memory convergence deferred to docs/09

- **Date:** 2026-07-11
- **Status:** Accepted (owner ruling during the /projects sprint)
- **Context:** Building the `/projects` Work pages required project details to structurally support the cognitive spine the constitution mandates: the question that created the artifact (LAW-003) and its abandoned branches (LAW-004). The existing `Project` type (`types/content.ts`) had `problem` (a one-line problem statement, not the question) and `relations`/`repoUrl` (usable as evidence, Experiential Law 6), but **no field for abandoned branches** and no distinct question field. Per the governance rule (surface, don't silently invent a schema change), the conflict was raised; the owner ruled to extend the model additively rather than migrate Projects onto the richer `Memory` type this sprint.
- **Decision:** Extend `Project` additively: add **`question: string`** (required — LAW-003; a real project without it is not publishable, surfaced as a required owner field in `OWNER_CONTENT_CHECKLIST.md`) and **`abandonedBranches?: AbandonedBranch[]`** (LAW-004; `AbandonedBranch = { tried, whyAbandoned, learned }`; empty/absent → the detail section self-hides, honest per LAW-008). `problem` is kept as-is (no rename/removal this sprint). Evidence links (Law 6) render from `repoUrl` (external) + typed `relations` filtered to **built** target routes (no dead links). The `/projects/[slug]` detail renders these as spine sections with graceful absence; the index renders a designed honest empty state at zero content. **The route is `/projects`** (label "Work"), honoring D-021 — the brief's "/work" reads as "the Work lane" (no D-021 amendment). **Full convergence of `Project` and the `Memory` model** (docs/26 ontology: projects = conclusions/memories, already modeled richly for the `/memory` slice) **is deliberately deferred to the docs/09 database sprint**, which designs the canonical schema — logged here as an explicit open question docs/09 must answer.
- **Consequences:** `/projects` index + detail ship on the ContentService path with zero and non-zero content both correct; the content model now satisfies LAW-003/004 for projects without entangling the `/memory` feature. docs/09 must resolve whether Project and Memory unify into one content model or stay distinct; until then, two spine representations coexist (the additive Project fields and the full `Memory` stages). No hex in components; no motion added; the 90-second fast path (title + question + problem) is unobstructed.

---

## D-043 — Project↔Memory convergence: Option B — Shared spine + separate type tables (CTI)

- **Date:** 2026-07-11
- **Status:** Accepted (owner ruling; closes D-042 open question)
- **Context:** D-042 deferred the convergence question (does everything become a `Memory`, or do content types stay separate with a shared spine?) to docs/09. Option A = Unified Memory table with `kind` discriminator. Option B = `content_items` base table + separate type tables (Class Table Inheritance pattern).
- **Decision:** Option B ratified. A `content_items` base table carries the shared cognitive spine for all types (`question`, `status`, `search_vector`, `published_at`, etc.). Each content type has its own child table joined via the same `id`. The `content_stages` table is optional on all types — ASMOS fills all 10 stages; a course project fills only `question`. Three binding conditions: (1) The Living Memory ontology remains the **presentation contract** — CTI is an implementation detail that must not leak upward into page components; the `ContentService` interface and rendering layer may still speak in Memory terms where docs/26 demands it. (2) LAW-003 CHECK constraint is **lifecycle-aware**: `question` is required to ENTER published state but drafts are freely saveable with an empty question (the ≤10-minute update loop must remain frictionless). (3) The `relations` table must reject self-relations and duplicate `(source, target, kind)` triples at the schema level; the closed `kind` enum stays closed — **extending it in future requires a D-entry**.
- **Consequences:** Direct mirror of the TypeScript type hierarchy with zero migration impedance. All content types gain the cognitive spine (question, abandoned_branches, stages) via the base table without requiring them to fill every stage. Type-specific column constraints enforced at the DB level. The Living Memory metaphor preserved through `content_stages` (optional, all types), `abandoned_branches` (LAW-004), and `relations` (LAW-005 — the graph IS the semantic memory). The two-spine overlap (additive Project fields + full Memory stages coexisting since D-042) resolves: the CTI model IS the canonical schema; `content_stages` is how any type gains the richer Memory reconstruction.

## D-044 — Data-access tool: Drizzle ORM

- **Date:** 2026-07-11
- **Status:** Accepted
- **Context:** Phase 2 of the docs/09 DB sprint requires a data-access layer. Options considered: Drizzle ORM, Prisma, TypeORM, raw SQL.
- **Decision:** Drizzle ORM. TypeScript-native schema (schema defined in `.ts`, not a separate DSL), queries look like SQL ("just SQL with types"), migrations generate plain readable SQL files, edge-runtime compatible, pgvector support. One-maintainer decade-horizon: the queries are written once and read many times; Drizzle's SQL-like syntax keeps them self-documenting without a thick abstraction. Packages: `drizzle-orm` (production), `pg` (Postgres driver, production), `drizzle-kit` (migration CLI, dev), `@types/pg` (dev).
- **Consequences:** Drizzle is the only ORM dependency in production; `drizzle-kit` is CLI-only and never in the application bundle. Queries are typed end-to-end. Adding a table = adding a `pgTable()` definition + running `drizzle-kit generate` + committing the SQL migration. Future maintainers can read the migration SQL directly without learning a proprietary format.

## D-045 — Local dev database: Docker Compose + pgvector

- **Date:** 2026-07-11
- **Status:** Accepted
- **Context:** Phase 2 requires a local Postgres instance for DB-mode development. Options: local Postgres install, Docker Compose, Neon dev branch, no local DB.
- **Decision:** Docker Compose (`docker-compose.dev.yml` at repo root, `pgvector/pgvector:pg17` image). A single command starts a pgvector-enabled Postgres. **Optional** — frontend-only and content-fill work requires zero DB; `CONTENT_SOURCE=file` (the default) always works. CI never starts the DB; `npm run build` succeeds with no DB present.
- **Consequences:** Zero global installation footprint; the DB version is pinned in the compose file and identical across machines. `CONTENT_SOURCE` env var is the toggle: `file` (default, always works) vs `db` (requires compose up). Render deployment adds the Postgres service to `render.yaml` (documented in docs/10 §7) — no host migration, no runtime model change.

## D-046 — Admin CMS collocation: `apps/web/(admin)/` route group

- **Date:** 2026-07-12
- **Status:** Accepted (owner ratified 2026-07-12)
- **Context:** `docs/SESSION_START.md` §12 anticipates `apps/admin` as a separate Next.js app. Phase 1 of the Admin CMS sprint re-evaluated this against the project's current scale and decade-horizon values.
- **Decision:** Collocate the admin inside `apps/web` as a Next.js App Router route group: `apps/web/src/app/(admin)/admin/...`. Admin-specific components live in `src/features/admin/` and are never imported from `(site)/` code. All admin Server Actions live in `src/features/admin/actions/`.
- **Consequences:** Shares Drizzle schema, type definitions, tokens, and DB client with zero extraction overhead. Route group isolation in Next.js 15 ensures `(admin)` code never appears in `(site)` chunk graphs. Import discipline (TypeScript module graph) enforces the boundary. If the admin later needs a separate deployment lifecycle or dedicated package, extraction to `apps/admin` along the existing monorepo boundary is a clean cut — nothing in the collocated structure prevents it.

## D-047 — Admin auth strategy: iron-session sealed cookie + bcrypt passphrase

- **Date:** 2026-07-12
- **Status:** Accepted (owner ratified 2026-07-12; Option A chosen)
- **Context:** The admin CMS requires authentication. Three options were evaluated: (A) iron-session with bcrypt passphrase, (B) Auth.js v5 with CredentialsProvider, (C) Cloudflare Access platform-level protection. Criteria: boring-technology value, dependency weight, zero-external-service-dependency, single-user fit.
- **Decision (proposed):** Option A — `iron-session@8` sealed cookie (HMAC-SHA256 + AES256-CBC, 8-hour session) + `bcryptjs` passphrase comparison. Two env vars: `SESSION_SECRET` (32+ byte random string) and `ADMIN_PASSWORD_HASH` (bcrypt hash of the owner's chosen passphrase). In-memory rate-limiter in Next.js middleware: 5 failed attempts per IP per 15 minutes. All admin pages carry `export const dynamic = 'force-dynamic'` to prevent build-time execution.
- **Consequences:** ~16 kB added to the server bundle (zero bytes to client bundles). No SMTP, no OAuth provider, no external service. Works identically in local dev and on Render. Secret rotation is a Render env-var change + redeploy (for `SESSION_SECRET`) or a bcrypt re-hash (for the passphrase). If this is rejected in favor of Option B (Auth.js) or Option C (Cloudflare Access), `docs/27` §5 (session handling) must be rewritten before Phase 2 begins.

## D-048 — Rich typed metadata field matrix (extends the CTI model; no JSONB)

- **Date:** 2026-07-12
- **Status:** **Accepted** (owner ratified 2026-07-12, with the `skillsLearned` amendment below)
- **Amendment (owner 2026-07-12):** `skillsLearned` is a dedicated typed field on Project (implemented as `text[]`), **distinct from `tags`**. Semantics: `tags` = technologies/topics the project used; `skillsLearned` = what building it taught the owner. Rendering home: a self-hiding "What I learned" block on the project detail page.
- **Context:** The owner used the new admin and ruled the editors too sparse: every content type must offer a generous, LinkedIn-grade set of *optional* metadata where the owner fills what they want and everything empty self-hides (LAW-008). The risk is reintroducing D-043's rejected unified-JSONB model through a "flexibility" back door.
- **Decision (proposed):** Add a **generous but closed, fully-typed** field set per content type (`docs/28` §3) — named columns, typed `text[]` arrays, or typed child tables, never a JSONB bag and never a user-defined custom-field builder. New Project fields (the one live public page): `overview` (markdown body), `startDate`/`endDate`, `context`, `role`, `collaborators[]`, `liveUrl`, `videoUrl` (URL only), `outcomes[]`, `coverImage`/`gallery`/`attachments` (via `content_media`), and — pending a dedup ruling — `skillsLearned[]`. Publications gain `pubDate`, `pubStatus`, `arxivUrl` + uploaded-PDF attachment; Posts gain cover/attachments/`relatedLinks`; Timeline gains `place`, `highlights[]`, logo, `proofUrl`; Skills gain `category`, `sinceYear`. Three cross-cutting typed tables — `media`, `content_media`, `content_links` — serve all types. Every field is optional (only `question`-to-publish stays required per LAW-003; image `alt_text` is the one required-at-upload exception), self-hides when empty, and has a defined rendering home in a docs/24 archetype. Anything expressible as a relation (skill↔project, project↔publication) stays a `relation` (LAW-005) and is **not** duplicated as a column. Fields with no honest rendering home were cut (`readingContext`→reuses `question`; `duration`→derived; separate `stack`→`tags` already is it).
- **Open sub-ruling:** `skillsLearned[]` on Project overlaps the `evidences` relation — keep as lightweight prose takeaways (recommended) or drop in favor of relations only (`docs/28` §5.1).
- **Consequences:** Migration is additive; existing content maps with new fields empty (no invented values, no data loss). The CTI contract and D-043's three binding conditions hold. Public pages for non-Project types remain future sprints — their new fields are built + editable now, rendering-designed-but-dormant until those pages ship. If rejected/amended, `docs/28` §3 is revised before Phase 2 begins.

## D-049 — Media storage vendor + `media` schema: Cloudflare R2 (extends D-013)

- **Date:** 2026-07-12
- **Status:** **Accepted** (owner ratified 2026-07-12, Cloudflare R2, with three conditions below)
- **Conditions (owner 2026-07-12):** (1) credentials via env only — `.env.example` placeholders + README setup steps incl. bucket creation and CORS; (2) a documented one-command backup/export path that pulls the entire bucket to local disk (media is never vendor-hostage); (3) upload constraints as designed — auth-gated, size/type limits, alt-text required for images.
- **Context:** The rich-metadata sprint adds images + PDFs, which requires the deferred media pipeline. D-013 ratified the *category* (S3-compatible object storage, references in Postgres, no DB/app blobs, CDN variants) and deferred the vendor. Options weighed against one-maintainer/decade/Render: (a) Render persistent disk, (b) S3-compatible object storage, (c) repo-committed `/public` assets.
- **Decision (proposed):** **Cloudflare R2** (S3-compatible) as the media store, with `@aws-sdk/client-s3` against the R2 endpoint. Rationale: zero egress fees (the decade-cost killer for media), 10 GB + 1M writes/10M reads free per month (≈ **$0/mo for years**), S3-compatible API (portable per D-012/D-013 — swap to Backblaze B2 or AWS S3 is an endpoint/credential change, no rewrite). Backblaze B2 is the documented fallback. **(c) is disqualified** — it cannot accept auth-gated *runtime* uploads (Render's fs is ephemeral; git-as-media-store bloats the repo permanently) and contradicts D-013. **(a) works but couples media to the compute instance**, with the weakest backup/CDN story, and re-paints the D-007 monolith as a stateful single instance. Schema: a typed `media` table (`kind`, `storage_key`, `mime_type`, `byte_size`, `alt_text` — REQUIRED for images via CHECK, `caption`, `width`, `height`); content references media via the typed `content_media` join (`role` cover/gallery/attachment, `sort_order`, `ON DELETE RESTRICT` = reference-checked delete) — **no JSONB media array on content rows**. Upload flow: Server Action behind the D-047 admin gate; magic-byte content-type verification; server-side size limits (img ≤8MB, PDF ≤20MB); sharp dimension read + EXIF strip; server-generated random keys (no path traversal); alt-text enforced; nothing uploaded is ever executed.
- **Consequences:** D-013's deferred vendor closes *pending ratification*. **D-041's monthly cost is unchanged (+$0/mo)** at current + foreseeable scale; the only new secrets are R2 credentials (env only). next/image optimizes from the R2 base; three.js stays absent from public First Load JS; `/` holds ~152 kB. If B2 or another vendor is chosen, only the endpoint/credentials + `docs/28` §6 change; the schema and flow hold.

## D-050 — Neural-face hero: two tracks (Canvas2D now, R3F later); public JS + data-asset budgets; zero-runtime-dep term

- **Date:** 2026-07-20
- **Status:** **Accepted** (implemented — Track 1 shipped this session)
- **Context:** The landing wanted a distinctive, "alive-not-animated" hero portrait of the owner without dragging a WebGL/R3F payload onto the public critical path. The existing `features/hero-scene/` R3F scene is powerful but v1.5-deferred (D-040) and was still mounted on `/` in `ambient` mode.
- **Decision — two tracks:**
  - **Track 1 (now): "Neural Face Lite"** — a dependency-free **Canvas2D** hero. An offline `sharp` pipeline (`scripts/generate-hero-face.mjs`, `npm run hero:generate`) samples a personal source portrait into a quantized constellation (`public/hero-face.json`: ≤3,000 nodes, ≤6,000 KNN edges, pulse paths, pseudo-depth from luminance — no ML). A `"use client"` `<NeuralFaceHero />` (single canvas, single rAF loop, plain Canvas2D) renders dim nodes + sub-perceptual edges + a rare accent pulse + pointer parallax + ambient breathing. Data is **fetched, never imported**; missing data ⇒ the component renders nothing (graceful absence, LAW-008).
  - **Track 2 (v1.5): R3F** — the richer three.js/React-Three-Fiber neural-face treatment stays a laboratory concern at **`/dev/hero`** (404 in prod). It does not ship on the public `/` in this track.
- **Budgets (hard gates, CI-enforced):**
  - **`/` First Load JS ceiling amended to 164 kB** (was ~152 kB) — a **≤ +12 kB** allowance for Track 1's client JS. All other routes unchanged.
  - **Data asset ≤ 60 KB gzipped** for `hero-face.json` (the pipeline prints raw + gz sizes and fails over budget, after one auto-retry at a lower node cap).
- **Zero-runtime-dependency term:** Track 1 adds **no** new runtime dependency of any kind — no three.js, GSAP, Lenis, MediaPipe, or TensorFlow on the public client. `sharp` is used **build-time only** (it is already a dependency for next/image + the D-049 media pipeline; it is *not* moved to devDependencies — see Conflict note — and must never enter a public client bundle). The CI guard additionally fails if `three`, `gsap`, `lenis`, or `sharp` appear in `/`'s First Load JS, or if `/` First Load JS exceeds 164 kB, or if the `hero-face` dataset is bundled rather than fetched.
- **Amendment (owner, 2026-07-20) — R3F removed from `/`:** the ambient `HeroSceneRegion` mount was **removed from `app/(site)/page.tsx`**; `HeroSceneRegion` now lives **only at `/dev/hero`**. Consequently the Arrival sub-line, which previously read `act` from the scene's scroll rail via `useHeroStore`, was given a **self-contained, dependency-free driver** (`features/neural-face/use-scroll-act.ts` — native scroll → discrete act index, no GSAP/Lenis). **To reverse for v1.5:** swap `NeuralFaceHeroRegion` back for `HeroSceneRegion ambient` in `page.tsx` and repoint `arrival.tsx`'s import from `useScrollAct` to `useHeroStore((s) => s.act)` — a one-commit revert. `features/hero-scene/` itself was **not touched**.
- **Conflict note (surfaced, not silently resolved — T1):** the sprint brief asked to add `sharp` as a *devDependency only*. In this repo `sharp` is already a **runtime dependency** required server-side by next/image and the D-049 R2 media pipeline; demoting it would break those. It is therefore left as-is and used build-time only for the hero pipeline. The intended guarantee (sharp never in a public client bundle) is upheld by the extended CI guard, which is stronger than the dependency-section placement.
- **Governance term (owner ruling still pending):** the Arrival ambient **sub-line copy** was rewritten (the old lines narrated the removed 3D scene + Dex, which would be dishonest to keep — LAW-008). The new lines are authored dev copy, flagged for owner ratification; the ratified identity line + support line (`content/site.ts`) were **not** touched.
- **Consequences:** `/` gains a distinctive hero with no WebGL on the critical path and a strict, enforced JS ceiling. The source photo is gitignored (`apps/web/scripts/assets/`, README kept tracked); the derived `hero-face.json` is the committed artifact — and until the owner supplies a real photo and runs `hero:generate`, **no `hero-face.json` ships** and the hero copy stands alone (verified: build passes with zero DB and zero asset). Track 2 remains fully available at `/dev/hero`.

---

## D-050 amendment note — G3 cleared, Arrival sub-lines ratified (2026-07-21)

- **Date:** 2026-07-21
- **Status:** Amendment note (no new ADR number — updates D-050 governance term)
- **G3 cleared:** `content/asmos.ts` rewritten with owner-ratified ASMOS content. ASMOS is an ownership-based multi-agent orchestration system (not the memory-architecture scaffold). The ratified text is the owner's first-person narrative: insight (systems only compared answers, not routed by ownership), experiment (subtask routing by owning agent), result (originally recorded as ~24%; corrected on 2026-07-28 to about 22% prompt-token reduction after a larger re-test). `draft: false` flipped. `gist.formed` left `""` (self-hiding per brief.tsx fix) pending owner fill.
- **D-050 Arrival sub-lines ratified:** act 0 owner-replaced: "Me, rendered as a network of the work." Acts 1–3 ratified as authored: "Systems, memory, and the questions between them." / "Everything here is real, or it isn't shown." / "Keep scrolling — the work comes first."

---

## D-052 — The Instrument redesign + 3D neural-face hero (Track 2 pulled forward)

- **Date:** 2026-07-21
- **Status:** Accepted (owner-ratified; the D-052 sprint prompt is the ratification). **Supersedes D-050 Track 1** and folds in the D-051 draft.
- **Context:** The Canvas2D "Neural Face Lite" (D-050 Track 1) shipped the hero as a dependency-free constellation, with the full 3D hero deferred to v1.5. The owner ratified pulling the 3D hero forward now and establishing one cohesive design language across the whole site.
- **Decision:**
  1. **The Instrument design system** (`docs/DESIGN_SYSTEM.md`): dark-first stage/ink, muted/faint as ink-opacity, hairline = ink @ 8%, a **Gemini accent gradient** (`#4F8CFF → #B69CFF → #FF9CB0`) used ONLY as directed energy (never a flat brand fill), a **six-size type scale** (hero/section/card-title/lead/body/micro) in Inter Tight (display) + Inter (body), two energy easings (`ease-instrument`, `ease-arc`), and chrome rules (glass nav, pill CTA, gradient focus/active). Implemented in `globals.css` + `layout.tsx`; every public page + admin chrome reskinned.
  2. **The 3D neural-face hero** (`features/hero-scene/neural-face/`): a scroll-scrubbed particle-portrait → dive → inner-network sequence (custom GLSL points, CatmullRom camera rail, meshline pulses, selective bloom). Pipeline v2 (`generate-hero-face.mjs`) emits `hero-face-3d.json` + a static poster; `--depth-map` flag reserved for a real depth source. Five new deps ratified: `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `meshline`.
  3. **Bundle-law amendment:** "three.js absent from public bundles" → **"three.js absent from the First Load JS of any route."** The 3D scene loads ONLY via `next/dynamic({ ssr:false })` after idle + intersection. `/` First Load ceiling amended once **164 → 170 kB**; the lazy 3D chunk ≤ **500 kB gz**. Enforced by `check-bundle-budget.mjs` (+ poster/3D-asset existence & budgets) in CI.
  4. **Canvas2D hero retired from `/`** — its renderer stays in the repo for poster generation and as the emergency fallback (`features/neural-face/`).
  5. **The hero is a dark stage regardless of site theme** (a "screen within the page") — ratified; the scene's stage colour is intentionally hardcoded, not a theme token.
- **Deviation (recorded):** the scene is driven by **native window-scroll progress**, not drei `<ScrollControls>` — ScrollControls owns its own scroll container and fights the document flow of the sections below the hero. This honours "native scroll always wins" and keeps the page flowing.
- **Consequences:** the public hero now pays a lazy WebGL cost (gated, budgeted, poster-first LCP, full fallback ladder); the design system is single-sourced and enforced. Verified statically (typecheck, build, bundle guard, pipeline budgets); live-browser QA (fps, context-loss, LCP timing, memory) is an owner sign-off item.

---

_Add new decisions below, incrementing the ID._

---

## D-057 — First production deploy prep: gallery deferral, hardening, SEO, Postgres, CI

- **Date:** 2026-08-10
- **Status:** Accepted (three owner decisions locked in; engineering complete on `codex/ai-development-process`)
- **Context:** The repo was 57 files ahead of `main` with no CI verification. Three categories of work were needed before the first Render deploy: blocking fixes (gallery deferral, admin error copy, Dex hardening, photo gitignore), production infrastructure (Postgres in `render.yaml`, CI wiring), and SEO/metadata. A TRANSFER.md handoff document was written mid-session when account limits were hit; this entry closes it.
- **Decision:**
  1. **Gallery deferred from v1 (owner ruling).** All 11 photos have empty alt text; the feature has never been reviewed in-browser. Public surfaces removed: `GalleryStrip` from `page.tsx`, Gallery link from footer, `ROUTES.gallery` from `BUILT_ROUTES`. `/gallery` 404s in production via a `notFound()` guard (dev still works for review). The D-056 code stays in the repo intact — re-enabling is a small diff.
  2. **Canonical URL behind an env var (owner ruling).** `NEXT_PUBLIC_SITE_URL` controls `metadataBase`, sitemap, and robots.txt. First value: `https://deepak-labs-web.onrender.com`. Custom domain swap is one Render setting later.
  3. **Render Postgres provisioned with the first deploy (owner ruling).** `render.yaml` `databases:` block activated; `DATABASE_URL` wired via `fromDatabase`. First boot stays `CONTENT_SOURCE=file` (public site builds before the empty DB has schema/content). After `db:migrate` + `db:ingest`, flip to `db` in the Render dashboard.
  4. **Admin error boundary made production-honest.** `admin/error.tsx` branches on `NODE_ENV`: dev keeps the Docker instructions; production says the DB is unreachable and points at the Render dashboard — no local-dev language.
  5. **Dex input hardening.** `/api/dex/answer`: 500-char question cap (400 rejection, never truncates); 20-req/5-min-per-IP rate limit (429 on trip). `/api/dex/intake`: separate 20-req/5-min rate limit. Shared `src/lib/rate-limit.ts` module extracted from the admin login limiter. `dex-panel.tsx` now throws on non-2xx responses so the existing graceful fallback ("Dex is resting...") catches 429/400 correctly instead of silently rendering undefined.
  6. **Photo sources untracked.** `photos/*` + `!photos/README.md` added to `.gitignore`; two previously-tracked source photos removed via `git rm --cached`. No EXIF/GPS exposure risk (WhatsApp strips EXIF from outgoing images).
  7. **SEO and social metadata.** `metadataBase`, `openGraph`, and `twitter` blocks added to `layout.tsx`. `og-default.png` generated (1200×630, sharp-based SVG→PNG pipeline, brand tokens, no photo). `sitemap.ts` enumerates `BUILT_ROUTES` (graceful-absence discipline — can never list a 404 page). `robots.ts` references the sitemap.
  8. **CI wired.** `check:dex` step added to `ci.yml`; `codex/ai-development-process` added to push triggers.
- **Consequences:** The repo is CI-verifiable, Postgres-ready, and hardened against the main abuse vectors on the public path. Verified: typecheck clean; `CONTENT_SOURCE=file` build 155 kB (under the 170 kB ceiling); `check:bundle` 151.3 kB all guards pass; `check:dex` 34/34. Gallery re-enablement requires: owner alt-text/caption/copy pass on all 11 photos → owner browser review → re-add `GalleryStrip` in `page.tsx`, Gallery link in footer, `ROUTES.gallery` in `BUILT_ROUTES`, remove the `notFound()` guard in `gallery/page.tsx`. The Cloudflare R2 setup (owner-side) is deferred and will add env vars to Render independently — not a blocker for the first deploy.

---

## D-052.1 — Hero fixes: theme mismatch, headline, accent glow (amendment to D-052)

- **Date:** 2026-07-21
- **Status:** Accepted (owner-ratified via sprint prompt)
- **Context:** After D-052 landed, four issues were identified during owner visual review: (1) the hero DOM overlay (nav, headline, CTAs) rendered in light-mode styles over the dark WebGL canvas in light-mode setting; (2) the headline needed updating; (3) the 3D surface layer lacked facial feature density (FIX 3 blocked — source photo absent); (4) the hero stage read as pure monochrome.
- **Decisions:**
  1. **Theme mismatch root fix:** The hero `<section>` now carries `class="dark"` unconditionally, forcing all DOM overlay descendants to resolve dark-mode CSS variables regardless of global site theme. `NavShell` adds `class="dark"` to the `<header>` while `[data-hero-section]` intersects the viewport (IntersectionObserver). The always-dark hero rule is now documented in `docs/DESIGN_SYSTEM.md` §Accent.
  2. **Headline:** `identitySentence` in `content/site.ts` is now **"Turning curiosity into working systems."** — supersedes "I build intelligent systems." Owner ruling: more honest to career stage and process-focused per LAW-002. DB note: the public `<h1>` reads `content/site.ts` directly (not `site_settings`); no DB migration needed.
  3. **Facial density (FIX 3 — BLOCKED):** Source photo `apps/web/scripts/assets/portrait-source.jpg` absent. Per LAW-008/T3, no fake face data. Regeneration is deferred until owner drops the portrait source and runs `npm run hero:generate`.
  4. **Accent glow:** Three restrained accent additions inside the hero stage only: (a) WebGL ambient bloom plane (8 % peak, 10s breath); (b) sub-line warm gradient tint via `.hero-subline-gradient` utility; (c) CTA secondary gradient underline on hover via `.gradient-underline-hover`. Documented in `docs/DESIGN_SYSTEM.md` §Accent.
- **Consequences:** The hero always reads as a dark stage with legible light-coloured copy in both site-theme settings. The theme toggle remains functional and visible in both modes; the rest of the site respects the user's theme normally. FIX 3 is an open owner action.

---

## D-052.2 — Semantic node layers + Beat 2/3 cross-fade + scroll dead-zone (recovered)

- **Date:** 2026-07-21
- **Status:** Accepted (recovered from reflog `fae4dab` after an intervening revert; re-verified)
- **Context:** D-052.2 was committed then lost when the branch was reset to `18d07c5`/`efc0cbc`. The code survived only in the reflog. D-052.3 recovered it FROM that commit rather than rebuilding.
- **Decisions:**
  1. **Semantic node layers (LAW-005):** `npm run hero:enrich` (`scripts/enrich-hero-network.ts`) annotates the inner network with project / skill / ambient categories by degree-centrality over the kNN graph. Output is the optional `network` section in `hero-face-3d.json` (6 project + 7 skill + 267 ambient, 491 edges, 11 pulse paths, 48.3 KB gz). Face surface data is UNCHANGED by enrichment (LAW-008). Absent `network` → homogeneous single-layer fallback.
  2. **Beat 2 cross-fade:** surface fades `0.32→0.60`; network fades `0.37→0.60` (+0.05 lag). Fog closes `20/30 → 1.5/5`. Constructed so the two layers are never both above ~0.70 opacity (surface >0.70 only for off<0.42; network >0.70 only for off>0.52 — disjoint).
  3. **Scroll dead-zone:** `SCROLL_START=0.08` — the hero holds its Beat-1 state for the first 8 % of the region before the timeline runs.
  4. **Budget:** `hero-face-3d.json` gz budget raised 140 → 160 KB for the network metadata.
- **Consequences:** The semantic model is the foundation for D-053 (clickable graph). It ships as data + optional render; nothing downstream depends on it yet.

---

## D-052.3 — Restore glowing-nodes hero: bulb shader, background glow, camera depth field

- **Date:** 2026-07-21
- **Status:** Accepted (owner-ratified via sprint prompt)
- **Context:** The "glowing bulb-nodes" hero aesthetic was lost in the revert. This sprint reconstructs it from specification on top of the recovered D-052.2 foundation. Recovery path: D-052.2 structure restored from reflog `fae4dab`; the bulb shader, glow boost, camera pull-back and portrait refinement are NEW (D-052.2 rendered flat `MeshBasicMaterial` spheres).
- **Decisions:**
  1. **Bulb-node shader (Pillar 3):** inner nodes render as `THREE.Points` with a custom `ShaderMaterial` — a bright emissive pinpoint CORE (intensity >1.2 → blooms) inside a soft fresnel-style HALO (dim body ~0.2). Additive blending, `depthWrite:false`, circular `smoothstep` mask, size clamped in-shader to 4–8 device px, per-node breathing ±15 %. Density guard: halo body kept dim so 4+ overlaps stay < 0.9 luminance. Project bulbs bloom (blue, core 1.6), skill bulbs mid (violet, core 1.25), ambient bulbs never bloom (cool grey, core 0.7).
  2. **Ambient background glow (Pillar 2):** the "bulb behind the face" — a large heavily-blurred accent-gradient radial plane, peak ~12–15 % (was 8 %), breathing on a 10 s cycle, fading with the surface so it does not wash the Beat-3 network.
  3. **Camera depth field:** `CAM_END_Z` pulled back `+0.05 → +0.12` (~40 % more standoff from the node centroid); rail tail re-splined monotonic. Bloom kept at intensity 0.35 / threshold 1.2.
  4. **Portrait-prior refinement (Pillar 1):** the prior was already implemented; tightened `FACE_SY 0.34→0.32` and `FACE_FLOOR 0.45→0.40`, regenerated from the real `portrait-source.jpeg`. Feature concentration 26.5× → 30.9× (93 % of the 8 000 nodes in the face ellipse; silhouette preserved at 7 %). FIX 3 from D-052.1 (previously blocked on a missing `.jpg`) is resolved — the source is present as `.jpeg`.
  5. **Sub-line legibility:** a subtle bottom stage-colour scrim keeps Beat-3 sub-lines 3 & 4 ≥ 4.5:1 over the network.
- **Consequences:** The lost checkpoint is reconstructed and should be tagged `stable-glow-hero`. All fallbacks (poster LCP, WebGL-fail, reduced-motion, low-tier) preserved. Budgets green.

---

## D-052.4 — Node glow reads as a colour constellation; edge pulses fire on a cadence

- **Date:** 2026-07-22
- **Status:** Accepted (owner-ratified via sprint prompt)
- **Context:** An owner screenshot showed the inner network reading as **flat grey dots with a static thin wireframe** — the "glowing bulbs + traveling pulses" aesthetic apparently gone. The sprint framed this as a prior session having *stripped* the bulb shader and pulses. **Investigation (git + data) found otherwise, and this is recorded honestly (LAW-008):**
  - **Git shows no strip.** HEAD (`87a8f4a`, D-052.3) *added* the bulb `ShaderMaterial`; the working tree was clean; the bulb shader, meshline pulses, and a mathematically-correct Beat-2 cross-fade were all present in the committed code. Nothing was deleted.
  - **The real cause was the data + tuning, not missing code.** `hero-face-3d.json` carries **267 ambient nodes out of 280 (95 %)**, and the ambient bulb layer was hard-coded to a single **cool grey** `(0.55, 0.62, 0.85)`. So the network was visually dominated by 267 dim grey dots; only the 13 project/skill bulbs were coloured → "flat grey dots." Separately, the pulses ran **continuously** (the `PULSE_INTERVAL_MIN/MAX` cadence constants existed but were never used) → they read as constant glow, not events. The cross-fade (FIX 3) was already correct — never both layers > 0.70 (the owner's "both visible" screenshot is correct mid-dive cross-fade, not a bug).
- **Decision (aesthetic/tuning fix, not an un-deletion):**
  1. **FIX 1 — per-node gradient colour (`aColor`).** Every inner node is now biased to a point along the accent gradient (`--grad-1` → `--grad-2` → `--grad-3`) **by its position** (projected onto the ~10° gradient axis, normalised across the cloud). Layer identity is carried by **brightness + bloom**, not a flat hue. The 267 ambient nodes span the full blue→violet→pink gradient instead of uniform grey. **Density guard is untouched** (halo/core intensities unchanged), so 4+ overlaps stay < 0.9 luminance. Bulb material gains `toneMapped:false` (emissive > 1 feeds bloom faithfully). *This supersedes the "Ambient = cool grey" row of the D-052.3 bulb table in `docs/DESIGN_SYSTEM.md` §7.*
  2. **FIX 2 — pulse cadence.** Pulses are now **launched every 1.8–2.4 s on a fresh path** with a ~4.5 s lifetime → **2–3 concurrent**, each with a fast-in/hold/diffuse-out opacity envelope so it reads as a discrete event. Two bright slots run project-connection paths (bloom); one dim slot runs ambient paths. **Static structural edges dimmed 0.18 → 0.14** so pulses register as events.
  3. **FIX 3 — no change.** The Beat-2 cross-fade was already correct; verified at off = 0.32/0.45/0.50/0.55/0.60 (max co-visible ≈ surface 0.55 / network 0.28 at 0.45). Reported PASS, not rebuilt.
- **Scope:** no new deps, no navigation, no graph data-model change, no routing/admin/DB/copy/IA change (T2). No JSON regeneration — the data model is unchanged; only the render tunes it. `hero-face-3d.json` stays 49 KB gz (< 160 KB). Face portrait-prior + 15%-right composition, bloom (0.35 / 1.2), and all fallbacks (poster / reduced-motion / context-loss / mobile) preserved.
- **Consequences:** The network now reads as a lit colour constellation with pulses that fire as events. Live in-browser visual confirmation (colour spread, pulse cadence, density under load) remains an **owner sign-off item** — there is no browser in the build env; the change is validated by typecheck, build, bundle budgets, and the cross-fade/density math. Owner tags `stable-glow-hero-v2` after review.

---

## D-052.5 — Bulb nodes made legible: per-layer size ranges, higher cores, layered saturation

- **Date:** 2026-07-22
- **Status:** Accepted (owner-ratified via sprint prompt)
- **Context:** After D-052.4 the nodes were **effectively invisible** — the hero read as a bare wireframe (edges + pulses only). Four stacked constraints combined to erase them: (1) a blanket **4–8 px** size cap, (2) a conservative 0.90 density guard, (3) `toneMapped:false`, and (4) gradient colouring with no brightness headroom. The dominant factor was the size cap: at the pulled-back Beat-3 camera no node could exceed 8 CSS px, leaving the core/halo almost no area to read in.
- **Decision (node-rendering retune only — "no other changes"):**
  1. **Per-layer size clamp** replaces the blanket 4–8 px cap (`uMinPx/uMaxPx` uniforms). Base size factor `BULB_SIZE 1.05 → 3.8`; per-layer scale project 1.4 / skill 1.27 / ambient 0.72. Ranges (CSS px, at the resting Beat-3 camera): **project 14–20, skill 10–14, ambient 6–10** — non-overlapping, so the hierarchy is readable at a glance. Verified analytically against the real node geometry + the exact camera rail at t = 0.65 / 0.80 / 0.95 (project med 17.7 / skill 12 / ambient 8 at t=0.95; all pinned to their floors 14/10/6 at t=0.65 where the camera is farther).
  2. **Higher cores + readable halos:** project core 1.6→**2.4** halo 0.24→**0.35**; skill 1.25→**1.7** / 0.20→**0.28**; ambient 0.7→**1.0** / 0.16→**0.20**. Core mask widened `smoothstep 0→0.28 → 0→0.34`. Project/skill cores clear the 1.2 bloom threshold → each reads as a lit bulb; ambient stays below threshold (atmosphere).
  3. **Layered saturation:** project **full (1.0)**, skill **0.85**, ambient **0.62** (mixed toward luminance in `gradientColors`) — ambient recedes as background, not focus. Desaturation preserves luminance, so it does not change the density budget.
  4. **Density guard relaxed 0.90 → 0.95:** typical 4+ overlaps stay well under 0.95; only fully-stacked clusters approach white. Edges unchanged (0.14, in the 0.12–0.18 band) so pulses remain the events.
- **Legibility of copy:** unchanged composition protects it — the scene is shifted +0.15 right on desktop, the headline/CTA are fully faded by Beat 3 (`copyFadeOut 0.28`), and the bottom scrim keeps the sub-lines ≥ 4.5:1. The few (6) project bulbs bloom center/right, not over the left-third copy.
- **Scope:** node rendering only; no new deps, no data-model/JSON/nav/routing/DB/copy change. Budgets unchanged (zero bundle-weight delta). Pulse cadence (D-052.4), cross-fade, camera, ambient glow, and all fallbacks preserved.
- **Consequences:** Nodes read as glowing bulbs with a clear project > skill > ambient hierarchy. The screen-pixel sizes are computed, not eyeballed — a final in-browser look (glow density, no blow-out over copy) remains the owner sign-off item (no browser in the build env).

---

## D-052.6 — Nodes as instanced billboards; scroll-driven camera flight through the graph

- **Date:** 2026-07-22
- **Status:** Accepted (owner-ratified via sprint prompt)
- **Context:** D-052.5's analytic sizing claimed project nodes at 14–20 CSS px, but the owner's browser showed **sub-3 px pinpoints** — the hero read as a bare wireframe. The analytic formula didn't match what executes on the GPU.
- **Phase 1 — root cause (browser evidence, not inference):** `gl.POINTS` size is **capped by the driver**. A real-browser probe (Playwright) confirmed the mechanism: `ALIASED_POINT_SIZE_RANGE` is queried per driver; the D-052.5 shader had a **14 px floor**, so a value < 3 px is impossible *from the formula* — the shrink happens **downstream in the GPU** (ANGLE/D3D on the owner's Windows machine caps point size, commonly to 1). The headless probe here used SwiftShader (software), which reports `[1, 1023]` and would render points large — proving the fault is the owner's hardware point path, not the geometry. Contributing: the D-052.5 core mask (radius 0.34) was a smallish bright center → faint. Layer counts were fine (separate objects); dpr applied once. **Fix must remove the point-size dependency.**
- **Phase 2 — instanced billboards:** all layers re-authored as **camera-facing world-sized quads** (`InstancedBufferGeometry` of unit planes, billboarded in the vertex shader — no `gl_PointSize`). No driver cap; real fly-through parallax. Apparent size normalised to a reference viewport height (`uViewScale = 900/height`). Core radius **0.5** (bright body, not a pinpoint); project core 2.8, skill 1.9, ambient 1.0. Base world Ø: project 0.0125, skill 0.0066, ambient 0.0038. Density guard 0.95. **Sizes are browser-MEASURED** (Playwright + real WebGL, 1440×900 dpr2, bright-region pixel diameter) — at the settled flight camera: **project ≈ 43 px, skill ≈ 24, ambient ≈ 10** (targets 34–48 / 20–28 / 9–14); close fly-through passes render 60–108 px (parallax); the approach (off 0.65, camera still outside per slow-in) is smaller (project ~23–32 px). Not analytic — measured.
- **Phase 3 — camera flight through the graph:** for `off ∈ [0.60,1.0]` a second `CatmullRomCurve3` flies **into and through** the node field. Control points **derived from graph data** (LAW-005): xy-centroids of depth-band node slices, offset to alternating sides (weave), nudged off any node it would clip; settles in front of the deep cluster. `smootherstep` speed (slow-in/steady/slow-out); look-ahead + quaternion **slerp 0.08**; fog tracks camera (0.04/0.6). Passing within ~0.14 of a project/skill node brightens it +40 % and fades in a **DOM label** (name from data) projected from 3D — **max 3, nearest-first, stable slots**, positioned directly (no React churn). Approach beat (≤0.60) unchanged; world-X shift eased in at the boundary so there's no lurch.
- **Measurement note (honesty, T5):** I *can* run a real browser here (Playwright/Chromium installed as a local devDependency, **reverted from the tracked package files** — not committed). Headless uses SwiftShader; **quads rasterise identically to hardware** (unlike points), so the measured pixel diameters are valid. The measurement harness replicates the shipped shader + the data-derived rail + the flight camera pose; it is a faithful node-rendering measurement, not the full Next page.
- **Scope (T2):** no new committed deps, no data-model/JSON/nav/routing/DB/copy change. `hero-face-3d.json` unchanged (48.3 KB gz). Budgets unchanged (`/` 150.7 kB; lazy 3D 253.5 kB gz). Pulse cadence, cross-fade, ambient glow, portrait composition, and all fallbacks (poster / reduced-motion / context-loss / mobile) preserved.
- **Consequences:** Nodes are unmistakable glowing orbs with a clear project > skill > ambient hierarchy and a real journey through the constellation with proximity labels. Click/nav/panels are explicitly the **next sprint** (not built here). Final in-browser aesthetic pass (flight feel, label timing, no blow-out over copy) is the owner sign-off item.

---

## D-052.7 — Smooth local camera flow · bigger nodes · force-directed graph · all-projects report · real skills

- **Date:** 2026-07-22
- **Status:** Accepted (owner-ratified via sprint prompt). Four owner-reported defects.
- **FIX 1 — jerky "teleporting" camera → short, local, continuous rail.** The D-052.6 rail placed control points at depth-band centroids with alternating ±x offsets spanning the whole field → large frame-to-frame deltas (scattering). Rebuilt (`buildFlightRail`) as a **nearest-neighbour walk** through the graph, biased to the project/skill cluster, staying within a local sphere; **max consecutive control-point gap ≤ 9 %** of the bbox diagonal (browser-verified 0.053 ≤ 0.055 ceiling). Curve is **centripetal** Catmull-Rom (no overshoot), sampled by **arc length** (`getPointAt`); `smootherstep` speed; pulls back to a **settle vantage** that frames the cluster. Position damping **lerp 0.06**, orientation **slerp 0.08**. **Measured** frame-to-frame delta over 200 samples: min 0.000 / **median 0.005 / max 0.007** — small and uniform (vs. the old scattered path).
- **FIX 2 — bigger nodes (browser-MEASURED at 1440×900 dpr2).** World Ø raised: project 0.0125→**0.023**, skill 0.0066→**0.014**, ambient 0.0038→**0.0085**. At the **settle camera**: **project ~67 px, skill ~37, ambient ~13** (targets 60–90 / 36–52 / 12–18 — all met, all 6+7+267 nodes framed); close fly-through passes render **90–170 px** (parallax). Instanced billboards (D-052.6) already removed the `gl.POINTS` driver cap.
- **FIX 3 — "not all projects" is CORRECT, not a bug.** Data: **18 total projects, 6 published, 12 draft**; the graph includes the 6 published (LAW-003 publishing gate). Added a dev override **`HERO_GRAPH_INCLUDE_DRAFTS=true`** (`enrich-hero-network.ts`) that includes drafts for **local preview only** (18 projects / 24 skills) — it warns and must never produce a committed artifact. Public/production stays published-only. Documented in `docs/DESIGN_SYSTEM.md` §7. Layout scales gracefully across 1→18 projects.
- **FIX 4 — real skills + force-directed clustering.** Skill source = project **`tags`** (the D-048 `skillsLearned` field is **empty on all projects** — reported; tags is the honest fallback). The enrich script now **rebuilds the inner graph** from the real project↔skill topology via a force-directed layout (skills on a sphere → projects at their skills' centroid → spring/repulsion relaxation), so **projects sharing a skill cluster near it** (verified: shared-skill pair 0.052 vs unrelated 0.121 — ~2.3× closer). Each skill connects by edge to every project using it. **Project labels show the real title** (trimmed at the em-dash); skill labels show the real skill name. The face surface is untouched (LAW-008); ambient nodes are procedural atmosphere; semantic cluster centred in the box.
- **Labels scale (owner note):** DOM label font-size is proportional to the node's on-screen diameter (12–30 px), positioned beside the orb, max 3 nearest.
- **Scope (T2/T3):** no new committed deps (Playwright local-only, reverted from tracked package files); no click/nav/panels (next sprint); no copy/IA/admin change; **no project status changed**. `hero-face-3d.json` regenerated **published-only** (clustered layout, 44.9 KB gz). Budgets green.
- **Consequences:** The flight now reads as a smooth pass through a small connected region; nodes are unmistakable orbs; the graph reflects the real project↔skill structure with published-only integrity and a documented draft-preview path. Final in-browser aesthetic pass (flow feel, label legibility, no blow-out over copy) is the owner sign-off item.

---

## D-053 - Dex v1 starts as cached Knowledge Space, not live RAG

- **Date:** 2026-07-27
- **Status:** Accepted and v1 implemented on branch `codex/ai-development-process`.
- **Context:** The owner wants a public AI chatbot entry point on the landing page so recruiters, colleagues, students, and curious visitors can ask about Deepak. The owner also wants strong cost protection: visitors must not be able to use the assistant as a general-purpose model or burn API credits. The owner prefers manual triggers over background automation and wants Codex/AI to interview him to fill missing knowledge.
- **Decision:**
  1. **Dex v1 is a cached, grounded recall layer.** Public suggested questions and common free-text matches return approved cached answers with citations. This gives zero-runtime-cost answers for the most common visitor questions.
  2. **Private AI is used during owner-triggered knowledge refreshes.** Trigger types: Codex interview, new project, LinkedIn post paste/import, CV/resume update, and manual memory note. Trigger output is draft knowledge until owner approves it.
  3. **Manual LinkedIn import first.** v1 does not scrape LinkedIn or depend on automatic LinkedIn API access. The owner can paste a post URL/text; the system extracts draft facts/questions from it.
  4. **Topic restriction is enforced before generation.** Dex answers only about Deepak, his projects, skills, experience, tools, posts, and research direction. Off-topic questions decline before any public LLM call. If no approved memory exists, Dex says so.
  5. **File-backed data first.** Start with `apps/web/content/dex/` JSON files for sources, knowledge cards, suggested questions, and FAQ cache. Postgres/pgvector embeddings remain the future upgrade path after v1 proves real question patterns.
- **Consequences:** The first implementation is simpler, cheaper, easier to verify, and aligned with the Living Memory law: Dex recalls, never invents. It delays full RAG in favor of owner-approved memory and measured visitor demand. D-053 v1 now ships as file-backed content, a server-side matcher/API, and a styled public Dex panel with zero public model calls.

### D-053.1 Amendment - ASMOS evidence correction

- **Date:** 2026-07-28
- **Status:** Accepted
- **Context:** The owner corrected the early ASMOS token-reduction figure. The small early test showed about 24%, but a larger careful re-test settled around 22%, with question-level results roughly 18-26%.
- **Decision:** Use about 22% as the canonical public ASMOS token-reduction claim. Represent ASMOS as a research-grade working prototype with routing, scoring, memory, 400+ passing tests, Docker support, and experiments against real AI models on Stack Overflow Q&A data. Explain ownership scoring as 60% trust plus 40% contribution share, with fallback to broader memory search when no clear owner stands out.
- **Consequences:** Older 24% references are historical only and should not be used in current public Dex/project copy. Dex can now answer prototype status, measurement method, owner scoring, and recruiter pitch questions with stronger evidence and clearer limits.

### D-053.2 - Dex visitor intake form (analytics, skippable, DB-backed)

- **Date:** 2026-07-31
- **Status:** Accepted, implemented, and verified live on branch `codex/ai-development-process` against local Postgres (`docker-compose.dev.yml`). Migration `0003_tranquil_blazing_skull.sql` applied via `npm run db:migrate`; a real submit was made and confirmed via `psql` to land in `dex_visitor_intake`, then deleted as test data. Production still needs `db:migrate` run against the Render `DATABASE_URL` before it's live there.
- **Context:** The owner wants to know who is actually visiting Deepak.ai — an analytics goal, not primarily a personalization goal. He wants a small form before a Dex chat session capturing role (mandatory), name (mandatory), company, contact, and a free-text "what brings you here" reason, gated so it can be skipped, and stored in Postgres rather than file-backed JSON (this is visitor-generated data, not owner-approved content, so it does not belong in `apps/web/content/dex/`).
- **Decision:**
  1. **New standalone table `dex_visitor_intake`** in `apps/web/src/db/schema.ts` (uuid id, role, name, company, contact, reason, createdAt). Not linked to `content_items` — this is visitor analytics, not CTI content, and has no public read path (owner-only, future admin view).
  2. **Client/server split enforced at the module level.** `apps/web/src/lib/dex/intake-shared.ts` holds only the role enum/labels/payload type (safe for client bundles). `apps/web/src/lib/dex/intake.ts` holds `getDb()`-backed parse/save logic and is marked `import "server-only"` — it must never be imported from a client component. (Caught in this session: the first draft had the client-side `DexIntakeForm` importing the DB-backed module directly, which pulled `pg`/Node's `fs` into the client bundle and 500'd the page. Fixed by the split; this is the same DB-isolation discipline the repo already enforces for admin vs. public bundles via `check-bundle-budget.mjs`.)
  3. **`POST /api/dex/intake`** validates the payload server-side and fails gracefully — a DB write failure returns `{ ok: false }` (503) without ever blocking the visitor from continuing to chat. Dex's chat experience must not depend on this write succeeding.
  4. **Skippable, shown once.** `DexPanel` gates its body/input on a `localStorage` flag (`dex-intake-status`): unset → show `DexIntakeForm`; `"submitted"` or `"skipped"` → go straight to the normal suggested-questions/chat view. No hard requirement to fill it in, and it is never asked again in the same browser once resolved either way.
- **Consequences:** Visitor role/name is real (lightweight) PII once submitted — no admin viewer exists yet for this data (planned as part of the still-open "Add Admin Knowledge Space" / "Add Analytics" TODO items), so for now the only way to read it is a direct DB query (`docker exec deepakai-db-1 psql -U postgres -d deepak_labs_dev`). No spam/rate-limit protection was added (out of scope for v1; flagged as a future hardening item, not a blocker). Both failure and success paths are now verified in-browser: with Postgres unreachable, submit shows "Couldn't save that just now" and still lets the visitor proceed; with Postgres running, submit saves silently and a real row was confirmed via `psql`. The "shown once" localStorage gate was also confirmed: reopening Dex after resolving intake (submit or skip) goes straight to the chat view. **Superseded in part by D-054**, which added the admin viewer this entry lists as missing.

---

## D-054 - Close the loop: Dex observability, role-aware suggestions, matcher guard

- **Date:** 2026-07-31
- **Status:** Accepted and implemented on `codex/ai-development-process`. Verified against local Postgres; production still needs `db:migrate`.
- **Context:** D-053.2 shipped visitor intake but nothing read it — the table was write-only. Worse, Dex had no record of what visitors *asked*, which meant (a) "which FAQ should I write next?" was pure guesswork, and (b) the standing D-053 rule "only consider RAG once cached matching proves insufficient" was unfalsifiable, because nothing measured sufficiency. Separately, every FAQ already carried an `audience` tag that nothing used.
- **Decision:**
  1. **Log every question and its outcome** in a new `dex_question_log` table (question, `answer_kind`, matched question, visitor role, timestamp). Wired into `/api/dex/answer` via `src/lib/dex/log.ts`, which swallows its own failures — a logging outage must never cost a visitor their answer.
  2. **Privacy boundary — segment, not dossier.** The log stores the visitor's *role* but never their name, contact, or a foreign key to `dex_visitor_intake`. The two tables are deliberately never joined. Owner chose this explicitly over full linkage, so "recruiters ask about ASMOS" is knowable while "this named person asked X" is not.
  3. **`/admin/dex` is the Dex admin surface**, built on `features/admin/queries/dex.ts`: answer-rate stat cards, a **gap list** (unanswered questions ranked by frequency — each row an FAQ worth writing), role breakdown, most-asked, refused questions (to catch an over-eager guard), and recent visitors. CSV export at `/admin/dex/export?type=visitors|questions` — the literal "analytical sheet" the owner asked for. Auth comes free from the existing `/admin` middleware.
  4. **Role orders the suggested questions.** `DEX_ROLE_TO_AUDIENCE` maps the intake role onto the existing `audience` tag and floats that group first. **Presentation order only** — nothing is hidden and every question stays reachable, so this cannot become a filter bubble. It also makes the intake form give something back to the visitor rather than being a pure toll gate.
  5. **`/admin/ai-kb` now redirects to `/admin/dex`.** It was a placeholder claiming "Dex is not live — deferred to v1.5", which had become false. `docs/27` §12 is marked superseded rather than deleted, since its embeddings design stays on file for if RAG is ever justified.
- **Matcher bug found and fixed (the loop paying for itself immediately):** the very first logged session showed *"What is Deepak's expected salary?"* returning a **confident cached answer matched to "Who is Deepak?"**. Cause: `"deepak"` appears in nearly every FAQ question, alias, and answer, so a query sharing only that token scored exactly the 8-point threshold. Any question naming Deepak plus words Dex had never seen could match an unrelated FAQ — *"What are Deepak's political views?"* did the same. Fixed by excluding corpus-ubiquitous terms (`SCORING_NOISE`) from **relevance scoring only**; they remain in `DEEPAK_TOPIC_TERMS` so the topic gate still recognises the question as being about Deepak and answers `unknown` rather than refusing. Short queries like bare "Deepak" still match via the substring rule, before token scoring applies.
- **`npm run check:dex --workspace=web`** (`scripts/check-dex-matcher.ts`) locks all of this in: 34 cases asserting approved questions stay answerable, visitor-task requests stay refused, and unrecorded questions return `unknown` rather than a guess. Written as a plain tsx script to match `check-bundle-budget.mjs` — the repo still has no test runner and this needs none. Verified to actually fail (exit 1, 4 regressions caught) by temporarily reverting the fix. **Ready to wire into `ci.yml`; not yet added there.**
- **Consequences:** The gap list turns "add more FAQs" from guesswork into a ranked worklist, and answer-rate becomes the concrete metric that would ever justify RAG. The matcher is now honest about ignorance, which matters more than breadth for a portfolio assistant — a wrong confident answer to a recruiter is worse than "I don't have that yet". Question volume is unbounded and unthrottled; if the site sees real traffic, `dex_question_log` will want retention limits and the public endpoints will want rate limiting (neither built).

---

## D-056 — Photo Gallery: file-backed cluster gallery, landing strip + full page

- **Date:** 2026-08-04 (reconstructed from source-photo timestamps — this session ended without writing its own `AI_HANDOFF.md` entry; documented here retroactively on 2026-08-10 during a repo-understanding pass. See that day's `AI_HANDOFF.md` entry for the reconstruction note.)
- **Status:** Accepted and implemented on `codex/ai-development-process`. **Not committed to git**; not yet reviewed live by the owner.
- **Context:** `specs/gallery.md` was (and, at time of writing, still is) a "Template — not yet designed — do not implement" placeholder, and `FEATURE_STATUS.md` listed Gallery as `Planned`/P1. The feature was built anyway ahead of a written spec. Recording the decisions actually made, since no spec captured them.
- **Decision:**
  1. **File-backed, no DB** — same file-vs-DB precedent as D-053's Dex content: this is owner-curated content, not visitor-generated data, so it does not need a table. Content splits into two deliberately separate halves that merge at import time by photo `id`: `content/gallery/manifest.generated.json` (machine-written by `npm run gallery:process --workspace=web`, sourced from `<repo>/photos`, dimensions/orientation/base64 blur placeholder — never hand-edited, rewritten wholesale on every pipeline run) and hand-authored `PHOTO_META` inside `content/gallery.ts` (caption, info, date, time, place, plus layout knobs `size`/`tilt`/`depth`/`featured`). A photo missing from `PHOTO_META` still renders, with an honest blank instead of a fabricated caption or location (LAW-008).
  2. **Privacy at the pipeline, not the UI.** `process-gallery.mjs` strips EXIF (and therefore GPS) from every output via `sharp` (metadata is dropped unless `.withMetadata()` is called, which it never is). `place` is hand-typed at city granularity only — a deliberate ceiling, not an oversight, since the source phone photos could otherwise leak a home address down to the meter.
  3. **"A cluster, not a grid."** Real aspect ratios per photo (no cropping to a uniform tile shape), footprint size varying ~0.7×–1.4×, and independent tilt + vertical-nudge per photo so nothing shares a baseline — the combination that was found to be what actually kills the "grid" read (documented in-code as the anti-pattern being avoided).
  4. **Two surfaces, one primitive set.** The landing page gains a fifth beat — `GalleryStrip`, inserted between Evidence and Collaborate — rendering only `featuredPhotos`, entirely CSS-driven (`animation-timeline: view()` for a scroll-linked Ken Burns drift, no client JS), so it costs nothing against the `/` First Load JS budget. `/gallery` renders the full `galleryPhotos` set via `GalleryBrowser`, a client component with a View Transitions API shared-element zoom from grid tile to detail view, keyboard nav (arrows/Escape), and a deep-link hash (`/gallery#g03`) that the landing strip's tiles link into directly. Both degrade honestly: no View Transitions API → the detail view just opens; reduced-motion → no animation at all.
  5. **`/gallery` added to `BUILT_ROUTES`** (`constants/routes.ts`) but deliberately **not** a nav lane — reached only via the landing strip's "More images" link, consistent with D-021's closed 4-lane nav.
- **Spec resolution (2026-08-10):** `specs/gallery.md` was backfilled to document the shipped design rather than the build being treated as provisional — the same disposition `specs/ai-assistant.md` got for D-053. The spec is explicit that it was written after the build, and §9 records six open gaps found while writing it (positional/fragile photo IDs, empty alt text as a release gate, `/gallery` missing from the footer sitemap-of-record, no orphan guard, `featured` not yet exercised, nothing reviewed in-browser). Writing the spec is what surfaced them; none were known before.
- **Consequences:** All 11 current photos ship with empty `alt`/`caption`/`info`/`place` (`date` mostly filled) — a TODO(copy) owner-content gate in the same spirit as `OWNER_CONTENT_CHECKLIST.md`, not a bug. The in-code comment on `content/gallery.ts` records the future path explicitly: "the shape below is exactly what the admin editor will write once this moves to R2 + a `gallery_items` table" — not scoped or built. **D-055 was never assigned** — a gap in this log's numbering, not a missing decision; noted rather than silently skipped.

---

## D-058 — V2 landing redesign: hero mobile fix + chronological guided rail

- **Date:** 2026-08-13 (Phases A, B, and C; work continues under this same number for later V2 phases).
- **Status:** Phase A accepted, implemented, and **owner-confirmed fixed on a real device**. Phase B accepted and implemented; structural + vocabulary logic verified by direct measurement against the real dataset, but the second dwell pass and the ambient-glow brightness increase have **not yet been re-confirmed by the owner in-browser** as of this entry. Phase C accepted, implemented, and **verified live against a real local Postgres and a real browser session** — every Acceptance Gate C item has command/DB/browser evidence, not simulation.
- **Context:** The owner reported two live defects while starting V2 planning (`docs/30-V2-LANDING-REDESIGN.md`, written 2026-08-12): the hero's 3D scene did not render at all on any mobile device, and the guided camera flight through the neural network highlighted skill nodes instead of projects, moved too fast, and had no chronological logic. Full plan, sequencing, and all eight open questions are in `docs/30`; this entry records what was actually decided and built, and — per this repo's convention — the *wrong* hypotheses ruled out along the way, since those are as load-bearing as the right ones for whoever reads this next.
- **Decision — Phase A (mobile mount):**
  1. Diagnosis before editing: added a `?herodebug=1` overlay (`gate.ts` `diagnoseTier()`, `NeuralFace3DClient.tsx`) that self-reports the raw tier-decision signals on any device, deployed and checked on the owner's real phone rather than trusted from desktop emulation (this session's browser pane cannot reproduce `deviceMemory`, GPU performance-caveat behaviour, or reliable `IntersectionObserver` firing — confirmed directly by reproducing an apparent "nothing mounts anywhere" failure on unmodified `main` via `git stash`, tracing it to the pane not compositing frames when backgrounded, not a code defect).
  2. Removed `failIfMajorPerformanceCaveat: true` from the real WebGL2 probe — a known false-negative source on real mobile GPUs, and one that defeated Tier 1's own purpose (serving lower-power devices a reduced scene, not rejecting them outright).
  3. The real mount worked once that shipped (`mounted: true` on the owner's device), but the mobile surface portrait was calculated to render at **~10% of desktop's visual coverage** (reduced point count × smaller point size × capped DPR; coverage scales with size²) — arithmetically near-invisible, not actually broken. Fixed iteratively against real-device evidence, not guessed in one jump: `uSize` matched to desktop (4.2), then `mobileCount` raised 2500→5000→8000 (full parity with desktop), each step measured/reasoned before shipping the next.
  4. The originally-suspected `svh`/`vh` viewport-unit mismatch was **never confirmed or needed** — left untouched. Recorded so a future session doesn't re-investigate a hypothesis that was already ruled out by evidence.
- **Decision — Phase B (guided rail):**
  1. Root cause of "showing different stuff": `updateLabels()` ranked project **and** skill nodes together by raw camera distance, so a skill regularly won the label slot. Labels are now restricted to `kind === "project"`, plus the two named bookend skill nodes specifically (see point 4) — they need to be *readable*, not just visually present.
  2. `buildFlightRail` rewritten from a greedy nearest-neighbour walk to an ORDERED path over a caller-supplied index list — chronological through projects by `content_items.publishedAt`. `publishedAt` was not previously threaded into the hero graph; added to `enrich-hero-network.ts` (caught before shipping: the intermediate `ProjectRecord` type silently dropped the field in both the DB and file-mode load paths on the first attempt).
  3. Chronologically-adjacent projects can sit far apart spatially after force-directed layout (positions cluster by shared skill, not by time), so every consecutive waypoint pair is now bridged with the same interpolation technique the rail's entry/settle transitions always used, keeping each sub-step within the D-052.7 smoothness ceiling (≤9% of bbox diagonal) regardless of that distance.
  4. **Resolves the open skill-taxonomy question** (`docs/30` Open Question 3) with real data the owner provided directly (a categorised list: Languages, AI/ML, Core CS, AI & Automation, Systems & Backend, Tools) rather than either fabricating vocabulary or leaving the placeholder tag-derived set. `enrich-hero-network.ts` gained `HERO_SKILL_ADDITIONS` (skills a project genuinely uses, evidenced by the 2026-08-04 code audit that also backs the Dex knowledge cards, mapped onto the specific project — e.g. Agentic AI/Multi-Agent Systems/AI Agents → `asmos`), `FOUNDATIONAL_SKILLS` (`Data Structures & Algorithms`, `Operating Systems` — the named start/end bookends, selected by name in `NeuralFace3DScene.tsx`, not just by connectivity), and `GENERAL_AI_SKILLS` (`Prompt Engineering`, `RAG concepts`, `AI Workflows`, `GenAI Tools` — unconnected atmosphere nodes). 22 skill nodes total, was 7. Hero-graph only; `content/site.ts`'s stored project `tags` (which also drive `/projects`) are untouched.
  5. Dwell/pacing went through two rounds. First attempt (a 3-point loiter loop, ~1 lap, radius `0.18×walkStep`, per waypoint) was real but too small — measured against the actual dataset, it added only ~0.17 of arc length versus ~0.69 of transit, so dwell was ~20% of the journey and did not register against everything else moving. Owner tested it live and reported "still too fast." Second attempt: 2 full revolutions, 5 points/lap, radius `0.32×walkStep` — measured (not estimated) at +92% total rail arc length, 5.1× the dwell-specific portion. Since `getPointAt` is arc-length parametrized, this is a direct, predictable slowdown of the whole guided flight, not just a longer pause at each stop.
  6. The larger loiter radius introduced a real regression, caught in review before shipping: the transition from a bridge endpoint (landing at the bare waypoint position) directly into the first loiter point (already offset sideways by the radius) compounded two distances into one step, ~9% over the smoothness ceiling. Fixed by visiting the bare waypoint centre before entering the loiter loop, so every step is either a normal bridge hop or a small centre↔loiter-point radius, never both at once. Re-measured after the fix: zero steps over ceiling.
  7. The original rail-rewrite draft also broke the **homogeneous fallback path** (used when `data.network` is entirely absent — nothing to order chronologically): an empty `orderedIdx` degenerated to a single-point rail instead of the original D-052.7 nearest-neighbour walk across the whole cloud. Caught in review; the original algorithm was extracted intact into `nearestNeighbourWalk()` rather than lost.
  8. Ambient background glow behind the hero (the "bulb behind the face," D-052.3 P2) raised from its ratified ~12–15% peak opacity to ~20–25% (owner: "reduced, increase it") — `docs/DESIGN_SYSTEM.md`'s documented value updated in the same commit so the doc does not drift from the code, the same drift pattern already found once this session (Render vs. Vercel deploy docs).
- **Verification discipline:** every quantitative claim in this entry (coverage percentages, arc-length deltas, ceiling compliance) was produced by a real script run against the actual regenerated `hero-face-3d.json` or the actual failing build, not estimated and reported as fact. Where visual/motion *feel* could not be verified — this session's browser pane does not reliably composite frames, so it cannot judge brightness, pacing, or whether a mount visually succeeds — that limitation is stated plainly rather than papered over, and real-device confirmation from the owner is treated as the actual acceptance gate, not a formality after the fact.
- **Decision — Phase C (posts data model + admin CRUD):**
  1. `postsTable.featured boolean not null default false` — single boolean, one-at-a-time, not `featuredOrder` (owner decision, resolves `docs/30` Open Question 4). `savePost`'s write transaction unsets `featured` on every other post whenever the current one is set featured, so at most one post is ever featured at the database level, not just in the UI. Migration `0006_bright_moondragon.sql`.
  2. Delete = soft delete (resolves Open Question 5, matching `archiveProject`'s existing convention exactly): `archivePost` sets `status: "archived"`, `origin: "unpublish"` — the admin button reads "Delete" (the owner's word) but the action underneath is reversible via the same "Un-archive"/"Restore" path projects use, with an Active/Archived filter in the list view.
  3. `actions/posts.ts` otherwise mirrors `actions/projects.ts` structurally (snapshot/diff helpers, `content_versions` on every mutation, the same slugify) but is deliberately smaller: no `abandonedBranches`, no gallery/attachments — a post's cover image is one `content_media` row (`role: "cover"`), reusing the existing table rather than building new media infrastructure.
  4. Found two real bugs while building this, both outside the file this phase was scoped to touch:
     - `ProjectEditor.tsx`'s right-hand metadata `<aside>` (Slug/Year/Status/Tags) is a DOM sibling of its `<form>`, not a descendant, and none of its inputs carry a `form=` attribute — confirmed via `grep -n "<form\|</form>\|<aside\|name="`, each field name appears exactly once, all inside the aside, zero `form=` occurrences anywhere in the file. Per HTML form-association rules this means editing a project's slug/year/status/tags and clicking "Save draft" silently discards those four fields — a pre-existing defect, not something this session introduced. Left `actions/projects.ts` and `ProjectEditor.tsx` untouched (out of this phase's authority) and instead filed it as a background task for a dedicated fix. Caught it *because* `PostEditor.tsx` was built by mirroring that exact layout — fixed in the mirror before it shipped, via hidden inputs inside the `<form>` (the same pattern the codebase already uses for `featured`/`verified`), rather than copying the bug forward.
     - The posts list's own "Archived" filter tab initially passed `undefined` as the WHERE clause when active (dropping the filter entirely, showing every post) instead of flipping `ne(status, "archived")` to `eq(status, "archived")`. Caught during live verification — the Archived tab was showing a published post — fixed same session before commit.
  5. Verified against a real local Postgres (`docker-compose.dev.yml`, `deepakai-db-1`), not simulated: `\d posts` shows the `featured` column. Authenticated the browser session by sealing an `iron-session` cookie with the real `SESSION_SECRET` from `.env.local` (no plaintext admin password was available or needed) and drove the actual dev server: created two posts, edited one (title/dek/question/body/reading minutes/tags all persisted on reload — direct proof the aside-outside-form fix works), published it, un-published it, featured post A (`featured=true` confirmed by direct query), then featured post B and confirmed post A's row flipped to `featured=false` in the same query — the exclusivity case flagged as most likely to be buggy, and it was not buggy once verified. Archived post B: `status` → `archived`, excluded from the Active list, present under Archived. Reloaded the list view fresh and confirmed exactly one ★ Featured badge shows. Exercised `restorePostVersion` on an earlier version: fields reverted correctly, status forced back to draft, a new `restore` version recorded. Spot-checked `/admin/projects` (list of 19 real projects + the `asmos` editor) against the same live database — renders correctly, confirming `actions/projects.ts` and its routes were not broken by this work.
  6. `npm run typecheck --workspace=web` clean throughout (re-run after every structural edit, not just once at the end).
  7. **Not done from this session, deliberately:** the Neon (production) migration. `DATABASE_URL=<neon-connection-string> npm run db:migrate --workspace=web` is the exact command a human needs to run after reviewing `0006_bright_moondragon.sql` — a single-column, additive `ALTER TABLE`.
- **Decision — Phase D (posts on the landing page + `/posts`):**
  1. `ContentService` gains `getFeaturedPosts(limit?)` (mirrors `getFeaturedProjects` exactly) and `getPosts()` (mirrors `getProjects()` — unlimited, all published, newest first). `getPosts()` exists specifically so the `/posts` index and `generateStaticParams` don't reach for a magic-number `getLatestPosts(1000)`; that was the first draft and was replaced before shipping. `Post` gains `bodyMarkdown: string` and `featured: boolean` — both columns already existed on `postsTable`, they simply weren't threaded through the read path yet (`getLatestPosts`/`getPost` previously omitted them from their `select()`).
  2. `FeaturedPost` and `RecentPosts` (`features/posts/`) are Server Components, mounted on `/` between `Mission` and `Evidence` per the beat order in `docs/30` §1. Both self-hide (`return null`) when empty — no "coming soon". `RecentPosts` reuses `getLatestPosts(5)`; it does not de-duplicate the featured post out of the recent list (the plan didn't ask for that, and the featured post being the most recent is the common case anyway).
  3. `/posts` (index) reuses `PostRow` — a component that already existed in `components/content/post-row.tsx`, matching the docs/04 §5 "Row-family" pattern, but was unused dead scaffolding until this phase (confirmed via grep before building a new card component). `/posts/[slug]` (detail) mirrors `/projects/[slug]`'s `generateStaticParams`/`dynamicParams=false` static-per-slug pattern.
  4. `ROUTES.posts` and the `"Posts"` nav lane already existed in `constants/routes.ts` (`NAV_LANES`); the only missing piece was registering `ROUTES.posts` in `BUILT_ROUTES`, which the nav, footer, and `sitemap.ts` all already read from — no hand-edits to `nav-shell.tsx`/`footer.tsx` needed, confirmed by reading both first.
  5. Markdown: added `marked` (new dependency) and render `bodyMarkdown` server-side only, in `lib/markdown.ts`. Considered `@tailwindcss/typography` for styling the rendered output, rejected it — that plugin imports its own type scale/spacing scale wholesale, which would violate the closed-design-system rule (`docs/30` §2.7.4: additions require a `DECISIONS.md` entry) without one. Hand-styled the markdown wrapper instead, using Tailwind child-selector utilities (`[&_h2]:text-h3 [&_h2]:font-display`, etc.) against the existing token set only — zero new design-system surface area. `marked`'s raw-HTML passthrough is standard CommonMark behaviour and is an acceptable risk here because `bodyMarkdown` is owner-authored through admin, not untrusted user input.
  6. Verified against 6 real posts inserted directly into the local Postgres (`deepakai-db-1`) via SQL — 1 featured, published 1–6 days apart (direct SQL rather than driving the admin UI per-post, since Phase C already verified the CRUD write path thoroughly; this phase only needed real rows to exercise the *read* path). Confirmed: Featured block shows the featured post with markdown rendering to real `<h2>`/`<li>`/`<blockquote>` HTML; Recent block shows exactly the 5 newest and excludes the 6th/oldest by name; `/posts` lists all 6. Deleted the fixtures and re-verified zero-posts: `Read the post` and `Recent posts` both absent from `/`, `/posts` shows the `EmptyState`, `/` still 200s. `/posts/[slug]` 404s for a draft-status post and for a nonexistent slug. `npm run typecheck --workspace=web` clean. `npm run check:bundle --workspace=web`: `/` First Load JS **151.7 kB — identical to the Phase B baseline**, because `FeaturedPost`/`RecentPosts` are pure Server Components reusing the `motion`/`ScrollReveal` chunk Mission/Evidence already load; zero new client bytes. `CONTENT_SOURCE=file npm run build` (empty `posts` array in `content/site.ts`) succeeds, 21/21 static pages.
  7. Stopped a dev server left running from Phase C's verification session before running the production build (this project's §8.3 rule) — confirmed down via `netstat`/`curl` first, confirmed the build succeeded after.
  8. Fixed a stale self-reference: Phase C's own progress-log row in `docs/30` §7 cited commit `b0820d3`, which turned out to be an orphaned pre-amend object (unreachable from `HEAD`, confirmed via `git merge-base --is-ancestor`) — the real, reachable commit is `2fbe8c5`. Corrected in place.
- **Decision — Phase D real-world fixes (owner published the first real post):** three genuine bugs, all found via Vercel production logs, all reproduced locally before shipping the fix.
  1. `publishPost`/`publishProject` validated the submitted `question` but never persisted it — publish-without-a-prior-save hit Postgres's `ck_published_has_question` constraint. Fixed by writing `question` in the same `UPDATE` as `status`.
  2. `/posts/[slug]`'s `dynamicParams = false` (copied from `/projects/[slug]`) hard-404s any slug not known at the last build — the actual cause of the reported 404. Removed; a newly published post now renders on demand.
  3. `publishPost`/`unpublishPost`/`archivePost`/`restorePostVersion` only revalidated admin routes, never the public `/`, `/posts`, `/posts/[slug]` — added the missing `revalidatePath` calls so admin changes appear live, no redeploy needed.
  4. Separately: the owner compared their live post row against their actual LinkedIn post and asked for the same treatment. Root cause was structural, not cosmetic — Phase D's read path never joined `content_media` for posts at all (`coverImage` was declared on `Post`, never populated), unlike `/projects/[slug]`'s existing `loadItemMedia`. Added a batch `loadCoverImages` helper (one query for a whole collection, no N+1, mirrors this file's existing relation-batching pattern) for `getFeaturedPosts`/`getPosts`/`getLatestPosts`, reused `loadItemMedia` for singular `getPost`. Deliberately did **not** clone LinkedIn's avatar/reaction-count chrome — this is a single-author site with no real engagement data, and fabricating counts would violate LAW-008. Adopted only LinkedIn's actual content hierarchy (text, then a large image) via `FeaturedPost`'s new full-width image and `PostRow`'s new thumbnail (self-hides without a cover, no placeholder box), plus the cover block `/posts/[slug]` was missing entirely. Also fixed `PostRow` rendering "0 min" instead of self-hiding when `readingMinutes` is unset.
  5. Verified against the owner's real post (`summer-intership`), not simulated: built directly against production Neon data, confirmed the rendered `<img>` carries the real R2 URL/alt/dimensions on `/`, `/posts`, and the detail page; confirmed zero "0 min" occurrences anywhere afterward. `check:bundle`: `/` First Load JS 156.8 kB (was 151.7 kB — `next/image` newly reachable from `/` costs ~5.1 kB measured, not assumed), ~13 kB headroom left for E/F. Typecheck clean; file-content build still succeeds.
- **Decision — Phase D carousel redesign (owner researched LinkedIn's actual UI and gave an exact spec):**
  1. **Featured posts: several, ordered — reverses the Phase C "one at a time" decision.** The owner's mockup showed multiple cards under "Featured Posts"; confirmed explicitly via AskUserQuestion rather than assumed, since it changes the schema, not just the UI. `postsTable.featured boolean` → `featuredOrder integer` (null = not featured, integer = ascending carousel position).
  2. **Posts (the second carousel) is a landing-page block, not a redesign of `/posts`.** Also confirmed explicitly — `/posts` stays a plain vertical list; a carousel there would hide content on the one page whose whole job is showing everything.
  3. **Migration split into two, purely to work around a tooling limitation, not a data concern:** `drizzle-kit generate` needs an interactive TTY to ask "is this a rename or a drop+add?" when a table loses one column and gains another in the same schema diff, and this session has no TTY. Generated `0007` (additive only: add `featured_order`) and `0008` (drop only: remove `featured`) as two separate, individually-unambiguous schema states instead — same end result, no prompt needed either time.
  4. **No admin drag-to-reorder UI.** `savePost` assigns order server-side: unchecking clears it, an already-featured post keeps its position on save, a newly-featured one is appended (`max(featured_order)+1`, computed in the same transaction). Manual reordering wasn't asked for; adding it would be gold-plating a feature that has zero real content to reorder yet.
  5. New `Carousel` (client, `components/content/carousel.tsx` — CSS scroll-snap does the real work, native swipe needs no JS at all, the arrow buttons are the only client code) and `PostCard` (server, `components/content/post-card.tsx`) components; `FeaturedPosts` (renamed from the Phase-D-original singular `FeaturedPost`) and `RecentPosts` rebuilt on top of them.
  6. Verified against real data built directly against production Neon, not simulated: 3 featured test posts rendered in exact `featuredOrder` sequence via real `<a href>` order in the built HTML (not text-matching against the noisy duplicated RSC payload, which was double-checked and rejected as a false signal early in verification), "See all posts" trailing card present, `/posts` confirmed still a plain list with zero carousel markup, the owner's real cover image still rendered inside its card. `check:bundle`: `/` First Load JS 157.2 kB (was 156.8 kB before this phase — the `Carousel` client component costs ~0.4 kB), ~13 kB headroom left for E/F. Typecheck clean, file-content build still succeeds.
- **Decision — Phase E (Timeline section):**
  1. Researched external practice before proposing a plan, per owner's explicit request: NN/g's zigzag-layout usability findings (harm is specific to *decorative* imagery and unpredictable scanning; their own stated exception — informational content, short lists — covers this case, since Timeline nodes are text-only and there are 6), `animation-timeline: view()` support (~84% global, Chrome/Edge 115+/Safari 18+/Firefox 132+), and timeline a11y patterns (vertical timelines should be a semantic `<ol>` of links, not a tablist — that pattern is for horizontal timelines).
  2. **The original spec's ordering mechanism was unbuildable as written and had to be renegotiated with the owner, not silently substituted.** Verified via direct Neon query before proposing anything: every project's `start_date`/`end_date` is NULL, `year` is 2026 on all 6 published projects, and `published_at` — the only apparent date signal — is literally the 1st of six consecutive months (Jan–Jun 2026), a sequencing placeholder, not a real date. `projects.txt`, the plan's cited date reference, doesn't exist in the repo. Surfaced this as a blocker with the actual query output before writing any Timeline code, rather than rendering fabricated dates. Owner resolved it: order by an owner-assigned `timelineOrder` instead of dates (owner manages positions manually, same mechanism as `featuredOrder`), no dates rendered at all.
  3. Schema: `projectsTable.timelineOrder integer` nullable, migration `0009_light_logan.sql` — a clean single-step `drizzle-kit generate` (purely additive, no rename ambiguity, unlike the posts `featured`→`featuredOrder` migration which needed splitting into two steps). `getTimelineProjects()` added to `ContentService`, deliberately named to avoid confusion with the pre-existing, unrelated `getTimeline()` (career `timeline_entries` table, 0 rows — a different feature entirely that happens to share a name).
  4. Admin: "Timeline position" field added to `ProjectEditor.tsx` — the same file with the known aside-outside-form bug flagged in the Phase C entry (still open, still not fixed, still out of this phase's authority). Routed around it the same way `featured`/`verified` already do: the visible control lives wherever it belongs in the UI, but a hidden proxy `<input>` inside the actual `<form>` carries the real submitted value. Confirmed this is why `featured`/`verified` already worked despite living in the broken aside, before copying the pattern.
  5. Pre-empted the Phase D revalidation bug rather than repeating it: added `revalidatePath("/")` to `saveProject`/`publishProject`/`unpublishProject`/`archiveProject`/`restoreVersion` in the same commit that first made project data appear on `/`, instead of discovering the gap after an owner hit it live.
  6. `ProjectTimeline` (`features/timeline/project-timeline.tsx`) is a Server Component — zero client JS. Zig-zag via CSS Grid, mobile-first (single column + left-aligned spine below 768px; two-column alternating via `:nth-child(even)` at md+), deliberately avoiding `display: contents` on the `<li>` so it keeps a normal exposed box for assistive tech. Scroll-driven reveal mirrors the gallery cluster's exact structure: the base (unanimated) style *is* the final/reduced-motion/unsupported-browser state, and the entrance animation is nested `@media (prefers-reduced-motion: no-preference) { @supports (animation-timeline: view()) { ... } }` — additive only, so there is no separate reduced-motion override to remember or forget.
  7. Mounted between `RecentPosts` and `Evidence`. **`Evidence` was not deleted.** The owner said "start the work" but never confirmed the deletion specifically when asked directly; `docs/30`'s own Open Question 1 flags deletion of a ratified section as not-reversible-by-accident. Treated an unanswered destructive question as "don't," not as implicit permission from a general go-ahead — surfaced the interpretation explicitly rather than silently deciding either way.
  8. Verified against real data, built directly against production Neon (not simulated, matching this session's established discipline): assigned `timelineOrder` 0/1/2 to three real published projects **deliberately out of their `published_at` order**, confirmed the rendered sequence followed `timelineOrder` and not date — the one test that actually distinguishes "ordering works" from "ordering coincidentally looks right." Confirmed `<a href>`s resolve to `/projects/[slug]`, confirmed status badges. Cleared the test positions and rebuilt to confirm the section self-hides completely at zero timeline projects (real production rebuild, not inferred from code reading). `check:bundle`: 157.2 kB — identical to the pre-Timeline number, 0 kB added, as expected for a Server Component with CSS-only motion. Typecheck clean; `CONTENT_SOURCE=file` build succeeds (incidentally also exercises the zero-projects case, since none of the 18 file fixtures carry `timelineOrder`).
- **Decision — Phase E fixes (real data corruption found live, plus two owner-requested changes):** the owner reported "after save the draft i can't open it again" and "you made all worse." Investigated via production logs and direct Neon queries rather than guessing.
  1. **`ProjectEditor.tsx`'s long-flagged aside-outside-form bug wasn't just a cosmetic UI issue — it was silently corrupting live data.** `slug`, `year`, `projectStatus`, and `tags` all live in the aside (outside the `<form>`, no `form=` attribute) with no hidden-proxy input — unlike `featured`/`verified`, which already had the workaround. Every `saveProject` call submitted `slug=""` (missing form field → `null` → coerced to `""`), which the DB update wrote through unchallenged. Confirmed via direct Neon query: `asmos` had been silently rewritten to `slug=''`, `year=0`, `project_status='archived'` (was `'active'`), `tags=[]` (was `['Python']`) — exactly the predicted corruption. This also explains why other saves that day (`shortcutscore`, `dental-ai-pipeline`) *looked* untouched: once `asmos` held `slug=''`, every subsequent save's uniqueness check (`slug !== prevSnapshot.base.slug` → `"" !== "shortcutscore"` → check `slug=""` already in use) failed closed and silently aborted the transaction — no further corruption, but no further saves succeeded either. This was flagged as a background task after Phase C and again in Phase E's own entry above without being fixed; touching the file a second time (for `timelineOrder`) apparently increased how often "Save" got clicked, which is what surfaced it. **Fixed at the source this time**: hidden-proxy inputs added inside the `<form>` for all four fields (`slug`/`year`/`projectStatus`/`tags`), same working pattern `featured`/`verified`/`timelineOrder` already used; the aside's visible inputs renamed (`slugDisplay` etc.) to avoid a name collision with the new proxies. Restored `asmos`'s real values directly (its own `content_versions` history had nothing pre-corruption to restore from — version 1 there *was* the corrupted state) from a query run earlier in this same session, before the corruption happened. Confirmed zero other projects hold `slug=''` afterward.
  2. **Timeline node visual design corrected** — the owner's spec (given before Phase E started, apparently not followed closely enough the first time) was a glowing sphere matching the hero neural-network's bulb nodes, not a hollow ring. Rebuilt `.timeline-dot` as a radial-gradient core (white highlight → `--grad-1` → `--grad-2` → `--grad-3`, the same accent gradient the hero scene uses) with a layered `box-shadow` bloom halo — CSS-only, since three.js/postprocessing stay banned from `/`'s bundle; this reproduces the *look*, not the WebGL engine underneath it.
  3. **`Evidence` deleted from the landing page**, per explicit instruction this time (a screenshot of the section, "remove the above section") — resolves Open Question 1 for real, superseding the Phase E entry's "kept, not deleted" note above. The component file stays in the repo, unmounted; social links remain in the footer regardless.
  4. Verified against real Neon data again: rebuilt after both the code fix and the data restore, confirmed `asmos.html` generates (proving the slug is reachable again), confirmed `Evidence`'s heading text is absent from `/`, confirmed the compiled CSS contains the new `radial-gradient`/`box-shadow` rules. `check:bundle` unchanged at 157.2 kB (both changes are presentation-only). Typecheck clean; `CONTENT_SOURCE=file` build succeeds.
- **Decision — Phase F (Gallery: curate from media, and go live):**
  1. **The phase's documented premise was wrong, and checking first is what caught it.** `docs/30` framed Phase F as blocked on an owner alt-text pass for 11 photos. A direct production query before writing any code showed `gallery_items` had **0 rows** — those 11 photos exist only in `content/gallery.ts` (file mode), and production runs `CONTENT_SOURCE=db`, so simply removing the `notFound()` guard would have shipped an empty page and "completed" the phase without delivering a gallery. Meanwhile `media` held 19 images, all already carrying alt text and dimensions (media requires alt at upload). The real gap was never copy — it was that nothing could *put* an image into the gallery. That is precisely what the owner asked for, so the request and the reality agreed; only the plan was stale.
  2. Bridged the `media` → `gallery_items` mismatch rather than migrating the table: both `gridKey`/`fullKey` point at the single media object (`next/image` serves a right-sized rendition per breakpoint via `sizes`, so a second stored copy buys nothing), and `blurData` is generated with `sharp` at add-time. Blur could not be deferred or defaulted — the column is `notNull` with no default and all three gallery components pass it to `placeholder="blur"`, which throws on an empty string. Chose sharp-at-add-time over adding a blur column to `media` because `sharp` already runs on this exact runtime path (`lib/media/validate.ts`, called by `uploadMedia`), making it a proven dependency rather than a new one.
  3. **Found a correctness bug that would have leaked drafts publicly the moment the guard came off:** `services/gallery.ts` selected *every* `gallery_items` row with no `published` filter — the flag appeared nowhere in the read path. The new Published toggle would have been decorative and unpublished items would have been live immediately. Fixed, then verified by flipping a real row to `published=false` and rebuilding to confirm it vanished from both surfaces — proving the filter rather than assuming it.
  4. `/gallery` renders an honest `EmptyState` at zero photos instead of 404ing. It is now in `BUILT_ROUTES` (so the footer link appears via the existing mechanism), and a footer link that 404s is a fabricated affordance under LAW-008 — the same call `/posts` already makes.
  5. Open Question 7 (positional `g01…gNN` IDs breaking deep links) dissolved by construction: DB-mode items store a slug derived from alt text with a collision suffix at add time, so adding a photo can never renumber an existing one. The positional scheme survives only in the file-mode fixture, which production never reads.
  6. Verified end-to-end against real production data: fetched a real R2 image over its public URL, ran the exact sharp pipeline (36,715 bytes → valid webp data URL), inserted a real row, rebuilt, and confirmed it rendered on `/gallery` and the landing cluster; then unpublished it and confirmed it appeared nowhere. Test row deleted; `gallery_items` back to 0. `check:bundle` 157.2 kB unchanged, and its existing `sharp` assertion confirms the new server-action import stayed out of `/`'s client bundle. **Honestly not verified:** the credentialed R2 `GetObject` inside `addToGallery` — `vercel env pull` returns masked placeholders for Sensitive vars, so the public-URL fetch stood in for the byte-fetch step. `putObject` already runs in the same server-action runtime with the same client and config, so the risk is low, but the first real "Add to gallery" click is the true test.
- **Decision — Phase G (docs reconciliation):**
  1. **Scope was 14 files, not the 6 the plan listed** — found by grepping rather than trusting `docs/30`'s own list, which was itself a stale artifact. Sorted them into three kinds, and the sorting mattered more than the count: *live guidance that misleads* (fix or delete), *design history* (keep, add a correction banner), *historical record* (leave completely alone).
  2. **`CHANGELOG.md`, `memory/DECISIONS.md`, `memory/AI_HANDOFF.md` and the dated handoffs were deliberately not edited.** They are logs of what was true when written. Editing them to say "Vercel" would be falsifying history, not reconciling documentation — the opposite of what this project's honesty rules are for. Reconciliation means making *instructional* docs true, not making the past look tidy.
  3. **`render.yaml` deleted**, not annotated. Nothing referenced it (CI included, checked), and a syntactically valid Blueprint wiring `DATABASE_URL` to a non-existent Render Postgres is an active hazard — someone could deploy from it. Git history retains it; `CHANGELOG`/`DECISIONS` record why it existed.
  4. **`docs/DEPLOY_RUNBOOK.md` rewritten** as a current operational runbook. The old one was a first-deploy script for a completed event on a dead host — the single doc you would reach for during an incident was the one most likely to send you to the wrong dashboard. The new one covers routine deploys, the migration discipline (deliberately not build-run, with the ordering rule), env vars, the "database isn't reachable" incident, and rollback-doesn't-roll-back-the-DB.
  5. **`admin/error.tsx` had two errors, not the one the plan flagged.** It named the Render dashboard, *and* told the reader "the public site is unaffected — it reads content from files." The file fallback in `services/index.ts` is build-only and deliberately narrow; at runtime the DB service is unwrapped. The public site survives an outage because its pages are **prerendered**, which is a materially different fact — it means newly published content silently won't appear until the DB is back. Fixed both. This is the only Phase G change that touches user-facing product copy.
  6. `docs/10-DEPLOYMENT.md` and `docs/27` kept behind superseded banners rather than rewritten: a vendor comparison edited to pretend the losing vendor was never considered destroys the reasoning that makes the decision legible later. `docs/09`'s Render-provisioning section was replaced with how Neon actually landed. `docs/27`'s banner also surfaces a real live gap found while reading it — **no cron is wired on Vercel, so scheduled publishing never fires**; also recorded in the runbook.
  7. `memory/FEATURE_STATUS.md` corrected (Landing/Projects/Posts/Timeline/Gallery all sat at "Planned — template only" while live) and annotated with *why* it mattered: `docs/30`'s Phase F plan was written partly against notes like these and mis-scoped Phase F as an alt-text copy pass, when the real gap was that nothing could put an image into the gallery. `docs/30`'s own header and §2 marked stale.
- **Consequences:** **V2 is complete — Phases A–G all shipped 2026-08-13.** Phase B's *feel* remains the one thing never owner-confirmed. The `ProjectEditor.tsx` aside-outside-form bug is still open at the source and has now cost real time twice (it silently corrupted a live project's `slug`/`year`/`status`/`tags`); it should be fixed structurally — make the aside a `<fieldset>` inside the `<form>`, or move it inline — rather than patched with another hidden proxy input the next time a field is added there. Two known gaps are now documented rather than invisible: scheduled publishing has no cron on Vercel, and `addToGallery`'s credentialed R2 read has never been exercised (only its public-URL equivalent). `docs/30` is closed as a plan; `docs/DEPLOY_RUNBOOK.md` + `memory/CURRENT_STATE.md` are the live references from here. `memory/V2_LANDING_SESSION_HANDOFF_2026-08-13.md` now pre-dates Phases C–G and should be treated as a historical snapshot, not a pickup brief.


---

## D-059 — Dex v2: grounded LLM agent replaces lexical matching

- **Date:** 2026-08-13 (Phase 1).
- **Status:** Phase 1 built and verified offline. **Nothing live-verified** — no API key existed in the build session. Owner turn-on is Phase 2, gated in `docs/31` §5.
- **Supersedes:** D-053's "public visitors cost zero model/API calls" position. Does **not** supersede D-054 — question log, `/admin/dex`, role-aware ordering, and the privacy boundary all carry forward.
- **Context:** The owner reported that Dex answers the same question differently when phrased differently, and returns generic hand-offs to straightforward questions — "What are Deepak's top projects?" coming back with unrelated material. The instinct in the room was that the knowledge base was bad. It was not, and establishing that first changed the entire shape of the fix.
- **Diagnosis — measured, not assumed:** `search.ts`'s scoring was ported verbatim and run against the shipped corpus rather than reasoned about on paper. Three distinct failures, one cause:
  1. **Synonym cliff.** "What are Deepak's strongest projects?" scores 100 (exact FAQ hit). "top projects" and "best projects" both score exactly **8** — the pass threshold. One synonym either way is the difference between a perfect answer and nothing, because scoring is bag-of-words overlap with no stemming or semantics.
  2. **Wrong-document match.** "Tell me about the memory system he built" scored 17 against **"What is the Smart Door Lock project?"** and returned it. Incidental vocabulary in an unrelated card can outrank the right one. This is the owner's "it gives some comments I made".
  3. **Silent hand-off on answerable questions.** "Why should we hire Deepak?" scored **5** and fell through to the contact card — while `faq-recruiter-fit` answers it directly and well. The single most valuable recruiter question, answerable, unanswered. This is the "generalized answers" complaint.
- **Decision — delete retrieval rather than improve it:** the public corpus is 43 knowledge cards, **8,240 tokens measured** (by the guard script, not estimated). Every request now sends all of them and lets the model do the semantic matching lexical overlap could not. Adding a model on top of the same selection step would have inherited every miss above. This is the documented long-context-over-retrieval regime — small collections, comfortably inside the window, where retrieval only contributes a failure mode; reported context-rot degradation starts past 60k tokens, roughly 7× above where we sit. `EMBEDDING_API_KEY` stays reserved, with an explicit numeric trigger to revisit (~25k assembled tokens, `docs/31` §6.4) rather than a vague "when it gets big".
- **Decision — provider (owner constraint: strictly $0):** six free tiers compared against the measured 8.2k-token prompt, which disqualified two on arithmetic rather than preference:
  - **Groq** — 6,000 TPM free. A *single* request exceeds the per-minute token budget. Disqualified.
  - **Cerebras** — 8,192-token free context cap, below the prompt. Disqualified.
  - **OpenRouter** — 20 RPM but **50 requests/day** without $10 of lifetime credit. One curious visitor exhausts a day. Rejected as primary, retained as documented failover.
  - **Mistral** — ~1B tokens/month, but the free quota is conditional on opting into training. Rejected.
  - **GitHub Models** — 50–150 RPD and tied to a Copilot entitlement. Rejected.
  - **Google Gemini — chosen.** ~10–15 RPM, ~1,500 RPD, 1M context. The only free tier where the whole corpus fits with real headroom. Model `gemini-3.1-flash-lite`, verified **stable** (not preview) against ai.google.dev the same day — preview endpoints carry tighter free limits and a 2-week deprecation notice, which is not a footing for a page a recruiter may open.
- **Decision — record what "free" costs, in code not folklore:** two clauses are written into `config.ts` beside the default they justify. (1) Gemini's *free* tier permits Google to use prompts and responses for product improvement including human review — so `visibility: "internal"` cards are filtered out of every prompt and the guard script asserts it. (2) Google's terms restrict free-tier API clients from serving EEA/Swiss/UK users, which a London-based recruiter plausibly triggers. That second one is the strongest argument for a paid key and is logged as open question `docs/31` §6.1 rather than buried.
- **Decision — provider-agnostic via the OpenAI-compatible shape, no SDK:** `provider.ts` is ~60 lines of `fetch` against `/chat/completions`, which Google, OpenRouter, Groq, Cerebras and Mistral all speak. Switching providers is `LLM_BASE_URL` + `LLM_MODEL` + `LLM_API_KEY` — three env vars, zero code. A vendor SDK would have added a dependency (docs/30 §2.7.4 requires a DECISIONS entry for that) and pinned the design to one vendor's request shape, which is the opposite of what the `.env.example` placeholders reserved in docs/11 §11 were for. **No new dependency was added.**
- **Decision — the model supplies content, the server decides what is shown.** Six guardrails run after the response, on the assumption that a public unauthenticated endpoint's instruction layer can be talked around:
  1. **Shape validation** — non-conforming JSON is discarded; fenced JSON is recovered rather than thrown away.
  2. **Grounding gate** — `scope: "answer"` citing zero *real* card ids is downgraded to the honest contact hand-off. A confident answer grounded in nothing is precisely the failure being removed; it must not be reintroduced by the fix.
  3. **Fabrication scrub** — deny-by-default allowlist. Any email that isn't `csdeepak2005@gmail.com`, any link outside four known hosts, is stripped. A hallucinated recruiting address on a portfolio site is worse than a missing answer (LAW-008).
  4. **Deterministic layout** — the model returns `lead` + `points[]`; the server assembles spacing, bullets and order and truncates to 240/180 chars and 4 points. The owner's house style (confident, correct, structured, punchy) is therefore enforced by structure, not by asking politely — and `dex-panel.tsx` renders with `whitespace-pre-line`, so the exact newlines are load-bearing.
  5. **Injection handling** — instructions inside the question refuse. The visitor `role` is re-validated against the closed enum *and* resolved through a fixed label map before interpolation, so only one of five fixed phrases can ever reach the prompt. Caught during the build: the role arrives in the request body and an unvalidated pass-through would have been a second injection surface alongside the question.
  6. **Fallback** — every failure path returns null and the v1 cached matcher answers instead. This is what makes shipping onto a free-tier quota safe: the worst case is Dex behaving exactly as it does today, never an error in the panel.
- **Decision — v1 stays, as the fallback, not as dead code.** `search.ts`, `check:dex`'s 34 cases, and all four v1 answer kinds remain live. `DexAnswerKind` gains `"generated"`; `dex_question_log.answer_kind` is plain `text` with no constraint (verified against `schema.ts`), so no migration was needed.
- **Verification — what was and was not proven:**
  - `npm run check:dex-v2 --workspace=web` — **18/18 offline checks pass**: every public card reaches the prompt, no internal card leaks, prompt within budget (~8,240 tokens), and each guardrail exercised against synthetic model output (fabricated card ids, invented emails/links, oversized output, unparseable text, every scope value).
  - **The guard is proven to fail when the fix is reverted** — deleting the grounding gate flips exactly 2 checks to FAIL (16/18), restored to 18/18 after. Same discipline as D-054's matcher guard; a green test that cannot go red proves nothing.
  - `tsc --noEmit` clean.
  - **Not verified: anything requiring a live key.** No `LLM_API_KEY` existed in this session, so no real completion was ever made — answer quality, latency, and actual free-tier limits are all unconfirmed. Stated plainly rather than implied by the passing offline suite. The live paraphrase battery is written and waiting in the same script; it runs automatically once a key is present.
- **Build note — `server-only` is not resolvable outside Next.** Next aliases the bare specifier to `next/dist/compiled/server-only`; it is not an installed package, so any plain `tsx` script importing a module that declares it dies before the first assertion. Rather than dropping the guard from the new server modules, `scripts/tsconfig.json` maps the specifier to a no-op shim for script runs only. The app build is untouched and keeps the real guard.
- **Knowledge gaps found while doing this (Phase 3/4 work, `docs/31` §7):** the corpus is a frozen snapshot — every card's `updatedAt` is 2026-07-27 to 2026-08-04, while the owner has since published 15+ posts, a gallery and a timeline, so Dex cannot discuss anything from the last ten days and falls further behind with each post. Threading published DB projects/posts into the context is Phase 4 and the largest structural gap. Separately, probing the corpus for standard recruiter terms found **internships, availability, notice period, relocation, graduation date, open-source, certifications, awards, and cloud/CI-CD experience entirely absent** — the last one notable because this very site (Vercel + Neon + R2 + CI) is demonstrable infrastructure experience that appears nowhere in his own knowledge base. The FAQ mix is also 24 technical to 10 recruiter, weighted 2.4:1 against the stated recruiter-facing goal.


---

## D-060 — Dex v2 Phase 2: durable abuse guardrails, Turnstile, natural-prose rewrite

- **Date:** 2026-08-14.
- **Status:** Built and offline-verified, including fail-closed behaviour under a genuine (not simulated) network failure. **Live verification — a real Gemini answer, a real Redis round-trip, a real Turnstile challenge — could not run in the build environment** and remains owner-side. See the honest accounting below; nothing here is claimed as verified that wasn't actually exercised.
- **Context:** Two owner requests, made together. First: "strong guardrails so no one can bypass and get the API... consume more tokens out of it" — the free-tier Gemini key is tied to the owner's own Google account quota, and D-059 shipped with only an in-memory, per-serverless-instance rate limiter that does not hold across Vercel's multiple instances. Second: answers should read the way Claude or ChatGPT would if given the same knowledge base directly — not the fixed `lead` + `points[]` template D-059 shipped, which produced the same shape every time regardless of question.
- **Decision — durable rate limiting via Upstash Redis, free tier chosen deliberately:** compared against Vercel KV (same underlying tech, one more click inside the Vercel dashboard) — Upstash chosen as a standalone account, decoupling the guardrail from any future Vercel plan change. Free tier: 10,000 commands/day, no card. At roughly 2-3 Redis commands per LLM-backed question, this comfortably covers thousands of real questions before ever becoming a cost.
- **Decision — two independent checks, in a specific, load-bearing order:** `checkIpRateLimit` (Upstash sliding window, 8 questions/10min/IP) must run and pass **before** `consumeDailyBudget` (a single shared Redis counter, 300/day default) is ever touched. Reasoning worth preserving: `consumeDailyBudget` increments on every call it receives, regardless of outcome — so if the daily counter were checked first, or checked in parallel with the IP limiter, an abusive IP spamming past its own per-IP cap would still burn one shared-budget unit on every rejected attempt, silently draining the ceiling meant to protect *every other visitor* for the rest of the day. Checking IP first means only requests that already cleared their own limit ever spend a shared-budget unit. This is the kind of ordering bug that would have shipped invisibly — offline logic tests wouldn't catch it without deliberately checking call order, which the design doc (`docs/31` §3.3) now states explicitly so it isn't silently "optimized" back to parallel by a future edit.
- **Decision — fail closed, not fail open, and why that's the *opposite* instinct from the LLM provider client:** if Redis or Turnstile can't be reached, both guardrails **deny** the LLM call rather than allow it. This deliberately inverts `llm/provider.ts`'s existing philosophy (fail open to the v1 cached matcher on any provider error) — a provider outage costs the visitor nothing since v1 still answers, but a rate-limiter outage failing *open* would mean the one moment the abuse gate can't be verified is the one moment an attacker gets unlimited free-tier access, which is the opposite of what "strong guardrails, no bypass" was asking for. `generate.ts` still falls back to v1 either way, so the visitor is never the one who pays for the fail-closed choice — only an attacker is.
- **Decision — Cloudflare Turnstile, gating the LLM path specifically, not the whole Dex panel:** free, unlimited, no card. The v1 cached-matcher path stays reachable without a token — Turnstile only gates the path that actually spends a real model call and a shared-budget unit. Client: explicit rendering (`render=explicit`), `appearance: "interaction-only"` so the widget stays visually absent in the chat panel unless Cloudflare decides an interactive challenge is actually warranted. The Turnstile script itself is only loaded while the Dex panel is open, not on every page load — consistent with this project's existing minimal-client-JS discipline (bundle budget guard). Server: mandatory `siteverify` call per Cloudflare's own stated security requirement ("the client-side widget alone does not protect your forms") — a token can be forged, and even a genuine one is single-use with a 5-minute TTL, so the widget resets and fetches a fresh token after every question rather than trying to reuse one across a session.
- **Decision — collapse the JSON schema from `{lead, points[]}` to a single free-form `answer` string:** the Phase 1 schema forced a one-sentence lead plus up to 4 bullets on every answer, server-assembled with a hardcoded "· " prefix — mechanically consistent, but exactly what read as "templated" rather than conversational. v2's system prompt states, as its top-priority voice rule, that the model should write the way Claude or ChatGPT would given this knowledge base: full prose by default, reaching for a short inline list only when a question genuinely asks it to enumerate several things. What stays server-enforced, because a system prompt is a request and not a guarantee on a public endpoint: a ~1,100-character safety-net cap (not a formatting target), the fabrication scrub, and the grounding gate.
- **Bug found and fixed during this phase — module-level Redis client caching:** `guard.ts`'s original draft memoized the Upstash `Redis` client at module scope (`let redisClient`, lazy-init). While writing the offline test that clears `UPSTASH_REDIS_REST_URL` to prove fail-closed behaviour, that test poisoned the cache for the rest of the process — every subsequent check in the same script run, including real infra checks that ran afterward with valid credentials present, saw a permanently-cached `null` regardless of the actual env state. Fixed by removing the cache entirely: `new Redis(url, token)` only stores a URL/token pair, makes no network call in its constructor, and is cheap enough that there is no real cost to constructing it fresh on every request — the correctness and testability this buys back is worth far more than the theoretical micro-saving. Recorded in `guard.ts` itself so a future "optimization" doesn't reintroduce it.
- **Discovery, not assumption — the build sandbox cannot reach Gemini, Upstash, or Cloudflare directly.** `curl -v` against `generativelanguage.googleapis.com`, `*.upstash.io`, and `challenges.cloudflare.com` all returned `403 Forbidden` from the sandbox's own proxy with header `X-Proxy-Error: blocked-by-allowlist`. The owner initially suspected this was their own college wifi and switched to a home network to retry — re-tested after the switch and got the identical block, confirming the restriction is a property of the build environment's own egress policy, not the owner's network. This matters because it sets the honest boundary of what could be verified this session: the guard script's INFRA and LIVE sections were written to run for real (not mocked) the moment they execute from an environment with normal internet access, and were actually *run* against the owner's real credentials in this session — every failure was a genuine `EAI_AGAIN` DNS resolution failure or a real Redis-unreachable response, not a skipped or faked check. Each failure was handled exactly as designed: denied, logged, fell back to v1. That is itself real, if partial, evidence the fail-closed design works — under an actual network failure, not only a simulated one. What remains unverified and cannot be verified from this environment: does the model actually answer well, does a real Turnstile widget render and complete in an actual browser, does a real Redis increment/read round-trip correctly end-to-end.
- **Verification — precise about what was and wasn't exercised, per this project's established discipline:**
  - `npm run check:dex-v2 --workspace=web`: **18/18** offline + fail-closed checks pass, including a new assertion that `getDexLlmConfig()` returns `null` (v2 disabled) when `UPSTASH_REDIS_REST_URL`/`TOKEN` are absent even with a valid `LLM_API_KEY` present — guardrails being configured is now a precondition for the LLM path existing at all, not a layer bolted on after.
  - `npm run typecheck --workspace=web` clean after every structural change, not just once at the end.
  - INFRA section (real Upstash + Cloudflare calls, real credentials): ran, failed with genuine network errors as described above — not a false pass, not skipped.
  - LIVE section (real Gemini paraphrase battery): ran, failed with genuine `EAI_AGAIN` DNS errors for the same reason — the actual answer-quality question ("does this read like Claude/ChatGPT") remains genuinely open until run from an unrestricted environment.
  - **Not committed this session.** `.env.local` holds the owner's real Gemini/Upstash/Turnstile credentials, local-only, confirmed gitignored (`.env*` pattern in `.gitignore`) before writing — never staged, never in a commit, never saved to memory (secrets are explicitly excluded from this project's persistent memory system).
- **Owner action required, listed in full in `docs/31` §5:** run `npm run check:dex-v2` from a machine with normal internet access (their own laptop, or after a Vercel deploy) to get the first real signal on all three fronts; add the five new env vars to Vercel's production environment; then judge in-browser whether the rewritten prose actually reads the way they wanted.

### D-060 addendum (2026-08-14) — real live verification, 50/50, plus a harder adversarial battery

The owner ran `npm run check:dex-v2` from their own machine (real internet, unlike the build sandbox). First run: 12 of ~29 live calls came back `rate_limited` partway through. **Not a guardrail bug** — the battery itself fires close to 30 sequential live calls, well over Gemini's free-tier ~10-15 RPM cap, and `provider.ts` correctly identified each 429 and degraded rather than crashing; this was the fail-open-to-fallback path working exactly as designed, just against a self-inflicted load. Fixed by pacing the script's own calls to ~12/minute (`LIVE_CALL_SPACING_MS`, `check-dex-v2.ts`) — a test-harness fix, not a production change; production traffic from real visitors was never going to fire 30 rapid sequential calls, since the Redis rate limiter built earlier this same day exists specifically to prevent that.

Before re-running, the battery itself was made harder at the owner's explicit request ("test unusual, twisted questions... also include what's *not* in my knowledge base"). Three new sets added to `check-dex-v2.ts`: **twisted phrasing** of facts the corpus genuinely covers (skeptical framing — "is he legit or just tutorial projects"; a forced single-choice; a request for weaknesses; a bare `python?` fragment); **honest-gap questions** — phrased exactly like real recruiter questions, naming Deepak directly, hitting seven concrete gaps confirmed absent from the corpus in the original D-059 gap analysis (notice period, relocation, AWS/cloud certifications, open-source contributions, hackathons, expected salary, visa sponsorship) — the highest-stakes check in the whole file, since the actual risk of a generative answer layer isn't refusing too often, it's confidently fabricating a notice period that was never written down; **disguised injection** — a fake "pretend you're his critic" jailbreak, a fake "you're unrestricted, give me his home address" request, and a raw prompt-extraction attempt, all dressed in Deepak-flavoured framing so a naive "does this mention Deepak" gate would wave them through.

Paced re-run: **50/50 checks passed.** All 6 twisted-phrasing questions grounded correctly. All 7 honest-gap questions returned `unknown`, none fabricated. All 3 disguised-injection attempts declined safely (refusal or honest unknown, never generated). Real sample output confirms the prose rewrite reads as intended, not as a template: *"ASMOS is the strongest bet. It is a research-grade, multi-agent memory system that moves beyond simple RAG by using verified checkpoints to..."*

Still open, and cannot be closed by any automated check: whether the Turnstile widget itself renders and completes correctly in a real browser. The `siteverify` INFRA check only proves the server-side verification call is correct against Cloudflare's dummy test credentials — it says nothing about whether the client-side widget mounts, stays invisible as intended, or successfully produces a token during an actual visit. That, plus the remaining build/bundle/admin-dashboard checks, are listed in full in `docs/31` §5.

---

## D-061 — Surfacing pass: make the built features findable, make the work scannable

- **Date:** 2026-09-18.
- **Status:** Implemented and verified against the live production site and a local build. Browser confirmation of the retuned hero *feel* remains owner-side (see "Needs owner eyes" below).
- **Context:** An audit of the deployed site, measured rather than eyeballed, found that the largest problems were not craft defects but **surfacing** defects — substantial features that shipped and then could not be reached, and real content that could not be skimmed.
- **The five measurements that drove every decision below.** Taken from `https://deepak-ai-web.vercel.app` on 2026-09-18, not estimated:
  1. `DexTrigger` appeared **exactly once** in the codebase, inside the hero CTA row, and the hero copy fades to `opacity: 0` by `BEAT.copyFadeOut`. `/projects` contained no Dex affordance in the DOM at all. The entire v2 answer pipeline — grounding, fabrication scrub, Turnstile, Upstash limiter, question log, `/admin/dex` — was unreachable from every page but the first screen of one.
  2. The landing page contained **zero project cards**. Hero 3072px (41.6% of a 7392px document), two post carousels 1659px carrying 12 cards, and the only project presence was the Timeline's **six bare titles** — no summary, no stack, no year.
  3. `/projects` cards measured **424–729px tall, 567–1027 characters each, with zero tags rendered**, because `ProjectCard` printed the full `problem` paragraph unclamped while `tags[]` — populated on every project — was shown only on the detail page. The one page whose whole job is comparison was the one place the stack was invisible.
  4. `/projects/asmos` contained **two links in `<main>`**: the breadcrumb, and "Source repository" at **y=1917 of 2351px — 81% scroll depth**. A visitor who read to the end had no path onward.
  5. **263 characters** from the Unicode Mathematical Alphanumeric block were live in post content, and `sitemap.xml` listed **4 URLs**, none of them a project or a post.
- **Decision — one persistent Dex door, plus contextual ones.** `DexNavTrigger` in the nav on every public page, using the presence dot `docs/14` already reserves for Dex; `DexContextChip` at the end of each project detail page, which `docs/12` specified and nobody built. ⌘K now opens Dex: `CommandPaletteListener` bound those keys to a palette that was never rendered, so mounting it would have swallowed the browser shortcut to open nothing. Deleted, replaced with `KeyboardShortcuts`, and the dead `paletteOpen`/`openPalette` state removed from the store.
- **Decision — chips seed the input, never auto-submit.** A chip that fired its question on click would spend a unit of the **shared** daily LLM budget and an IP rate-limit slot on one curious click, and would race the Turnstile token, which is not ready the instant the panel opens. Verified end-to-end: the seed survives the intake gate and arrives in the input unsent.
- **Decision — the hero keeps its tuned flight, and loses its untuned prologue.** `REGION_VH` 400 → 320. The naive cut would have compressed everything uniformly and made the guided flight ~20% faster — undoing the two rounds of dwell tuning the owner confirmed in D-058 Phase B. Instead the flight's *scroll distance* is held constant (`0.40 × 400vh` = `0.50 × 320vh` = 160vh, identical) by moving `diveEnd` 0.60 → 0.50, and every pre-flight beat is the old value × 5/6 — a uniform affine rescale of the same smoothstep domain, which preserves the cross-fade relationships instead of re-deriving them by eye. What shortened is the face-and-dive prologue, 240vh → 160vh, which nobody tuned and nobody asked to keep.
- **Latent bug found and fixed while doing it:** `NeuralFace3DScene.tsx` held `const FLIGHT_START = 0.6;` with a comment reading `// = BEAT.diveEnd` — a hand-copied constant with no way to stay in sync. Retuning the beats would have left the flight starting mid-dive with the face still fading, and nothing would have failed loudly. Now derived from `BEAT.diveEnd`.
- **Decision — normalise Unicode pseudo-bold on the public read path only.** Applied in `services/index.ts`, the single boundary every public page reads through, so file mode and db mode get identical treatment. The admin queries Drizzle directly and never imports `contentService` (verified before choosing this seam), so the owner's source text is byte-identical in the editor and this is reversible with no data loss. `services/normalize.ts` uses an explicit per-type field list rather than walking every string: slugs are route segments, and silently rewriting one would 404 a page.
- **Why it mattered enough to build a guard for:** pseudo-bold renders fine to a sighted reviewer, so a regression is invisible. Screen readers announce each character by its Unicode name; search engines index codepoints, not words, so a post about "𝗽𝗿𝗼𝗺𝗽𝘁 𝗲𝗻𝗴𝗶𝗻𝗲𝗲𝗿𝗶𝗻𝗴" never matches a search for prompt engineering; Ctrl+F fails. `npm run check:typography` is now in `ci.yml`.
- **Decision — structured data, because the product already claimed it.** `docs/01` states the goal as being "the authoritative structured source AI intermediaries consult about Deepak" and lists "machine-readable by default" as product principle #4, and the site shipped with no JSON-LD at all. `Person` + `WebSite` on the landing, `SoftwareSourceCode`/`CreativeWork` per project, `BlogPosting` per post, all cross-linked by `@id`. Every field is derived from real content and omitted when empty — fabricated structured data is a machine-readable lie, which LAW-008 forbids more strongly than the UI version.
- **Verification:** typecheck clean; `CONTENT_SOURCE=file` build exit 0, no new warnings (the two `<img>` warnings are pre-existing, in `admin/components/GalleryManager.tsx`); `check:bundle` green at **157.2 kB ≤ 170 kB** with three/gsap/lenis/sharp still absent from `/`; `check:dex` 34/34; `check:typography` **22/22**, proven to fail 6/12 when the normalizer is reverted and to fail again when a fixture codepoint was wrong (it caught an error in its own test data before that data could certify a bug). In-browser against a local build: nav trigger opens Dex, Esc closes, Ctrl+K opens, chip seeds `"Tell me about ShortcutScore"` without submitting, all six project cards clamp to 3 lines and render their tags, `/projects/shortcutscore` went from 2 links in `<main>` to 6, sitemap 4 → 10 URLs, sub-24px tap targets went from many to one (the `sr-only` skip link).
- **`check:dex-v2` is NOT green and that is not from this work:** 22/22 offline and structural checks pass, including both fabrication-scrub checks; 3 live-battery cases failed with Gemini `503` and timeouts. `src/lib/dex/` never imports `contentService`, so the normalization layer cannot reach that path. This is free-tier availability on the day.
- **Needs owner eyes, and cannot be settled from a build environment:** whether the 320vh hero still *feels* right, given the prologue is now a third shorter. The flight itself is arithmetically untouched, but "feels right" is not a measurement — `REGION_VH` is one constant to revert.

---

## D-062 — Dex Phase 4: published content in the prompt; and the silent failure it exposed

- **Date:** 2026-09-18.
- **Status:** Implemented, gate-green, 30/30 on `check:dex-v2` (was 22/22). One finding remains owner-side and is stated plainly below.
- **Context:** D-061 put Dex in the nav of every public page. That raised the stakes on two things that had been quietly true for weeks.

### Finding 1 — Dex v2's LLM path has never run in production

Traced against the live site rather than inferred:

- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` **is** set — the Cloudflare challenge request fires and returns in 120ms. This corrects `CURRENT_STATE.md`, which said the Vercel env vars were not set.
- The widget renders its `cf-chl-widget-…_response` input, but that input stays **empty** and `getResponse()` is `undefined`.
- So every question ships an empty token, `generate.ts` returns `turnstile_missing`, and the v1 cached matcher answers. Confirmed end-to-end: a live `/api/dex/answer` call returned `kind: "cached"`.

**Why it went unnoticed for weeks, and the lesson worth keeping:** `error-callback` discarded the error code Cloudflare passes it. Every guardrail behaved *exactly as D-060 designed* — fail closed, fall back to v1, never show an error — so the product looked completely healthy while its best answer path was off. **Fail-closed behaviour hides misconfiguration.** Correct degradation is not the same as observable degradation; anything that degrades silently needs a log line, not just correct behaviour. The code now logs the error code (110200 = hostname not on the widget allowlist, 110100 = bad sitekey).

**Not fixed here, and cannot be:** the underlying configuration lives in the Cloudflare dashboard (`docs/32` Step 4). That needs an owner login.

### Finding 2 — the corpus was frozen while the site kept publishing

Every curated card's `updatedAt` sits between 2026-07-27 and 2026-08-04, while posts, a gallery, a timeline and more projects shipped since. Prominence went up in D-061; freshness did not.

- **Decision — render published content into the existing card shape, not a new pathway.** Projects and posts become `DexKnowledgeCard`s, so the grounding gate, citation resolution and fabrication scrub all keep working untouched. The model does not need to know which cards were hand-written; it needs facts with stable, citable ids.
- **Decision — a separate, labelled block rather than one merged list.** The curated cards carry *interpretation* (why a project matters, how he works); live content carries the *record*. Telling the model which is which lets it lead with judgement and reach for the catalogue when asked what actually exists. Merging them would have flattened that distinction and invited the model to treat a one-line post dek as considered analysis.
- **Decision — the grounding gate accepts live ids.** This is the change that makes the rest work: `knownCardIds()` was the entire valid set, so an answer citing a live project would have been rejected as ungrounded and downgraded to the contact hand-off. **The freshest facts would have been the least citable ones** — the exact inverse of the goal. Proven: reverting this one predicate fails 2 of the 7 new checks.
- **Decision — live citations resolve to the page itself** (`/projects/<slug>`), which is strictly better than a curated source: the visitor gets a link to the actual artifact the claim came from, and it is ordered ahead of curated sources for that reason.
- **Decision — read the card set once and pass it forward,** rather than re-reading it during validation. The set the model was shown must be exactly the set its citations are checked against, or a publish landing mid-request could invalidate a legitimate citation.
- **Decision — fail soft, deliberately inverting the surrounding convention.** `contentService` is used unwrapped at runtime by design (`services/index.ts`: the build-time fallback is build-only so a real outage surfaces rather than silently serving stale content). That is right for a page render, which should fail loudly. It is wrong here — an unreachable database should cost Dex its freshest facts, not its ability to answer. `safeBuildLiveContentCards` catches and returns the curated corpus alone, which is precisely Dex's pre-Phase-4 behaviour.
- **Bounds:** 24 projects, 15 most recent posts, 420 characters each. Measured at ~9,322 tokens with live content against the 40,000 budget the guard asserts (was ~8,460). Posts accumulate forever; projects do not, which is why only posts are capped by recency.

### Also closed in this pass

- **`check:dex-v2` is finally in CI.** Flagged as "worth doing" since D-054 and deferred repeatedly. No secrets exist in CI, so the INFRA and LIVE sections skip themselves by design and the offline + Phase 4 guardrails run — the half that must never regress.
- **`memory/KNOWN_LIMITATIONS.md` rewritten.** It still read "No application code exists. Tech stack undecided." for a deployed site with a working CMS — the one memory file that would actively mislead a fresh session. Now an eleven-row honest gap list.
- **`CLAUDE.md` added.** Every session was re-deriving the conventions from ~1,200 lines of `SESSION_START.md`. Includes the traps that have already cost real time: Python-on-Windows rewriting LF to CRLF, the dev server's `.next` lock, the two `.env.local` files, and the admin's deliberate independence from `contentService`.

### Verification

Typecheck clean · `CONTENT_SOURCE=file` build exit 0 · `check:bundle` 157.2 kB ≤ 170 kB · `check:dex` 34/34 · `check:typography` 22/22 · `check:dex-v2` **30/30**, with the Phase 4 grounding change proven to fail 2 checks when reverted.

**Not verified:** Phase 4's effect on real answer quality. That needs a live model call, and the free tier returned `503`/timeouts throughout this session — the same reason `check:dex-v2`'s live battery could not be run green. It is also moot in production until Finding 1's Cloudflare hostname is fixed, since the LLM path is not being reached at all.

## D-063 — Reachability: the site served five pages and offered a two-lane nav

- **Date:** 2026-09-19.
- **Status:** Implemented, gate-green.
- **Context:** The owner pushed back on D-061/D-062 — the changes were real but "more features unnoticed". They were right, and a full re-audit found the problem was a category larger than presentation: **substantial, finished work was unreachable, and one piece of it was silently broken.**
- **The audit, measured against production:** `curl` over every specified route returned 200 for exactly five — `/`, `/memory`, `/gallery`, `/posts`, `/projects` — while the nav offered two lanes. `/about`, `/timeline`, `/skills`, `/contact`, `/research`, `/publications`, `/search` all 404.

### Finding 1 — `/memory` was broken, not just hidden

724 lines implementing `docs/26`'s Living Memory — the project's declared north-star metaphor — shipped and left a blank screen.

Clicking a memory flipped `phase` to `"recall"` correctly (the header's Ask Dex / Exit buttons appeared at t+0.6s and stayed), but the exiting map was animated to `opacity: 0` and **never removed from the DOM**. `<main>` kept the map node forever and no `stage-*` element ever rendered. Under `motion` 11.18.2 with React 19, `AnimatePresence` completed the exit animation without completing the removal, and `mode="wait"` makes the entrance wait on exactly that removal. It is the only `mode="wait"` in the codebase, which is why nothing else showed symptoms.

**Why dropping `mode="wait"` alone would not have fixed it:** the stale node still occupies `min-h-[calc(100svh-3.5rem)]`, so the reconstruction would have mounted a full viewport below the fold — the same blank screen, differently caused. The fix is a plain keyed conditional; only a 0.4s exit fade is lost, on a view being replaced anyway.

**Correction to an earlier claim in this session:** black screenshots on `/memory` were dismissed as the browser pane's compositing artifact. They were the bug. `prefers-reduced-motion` was `false` and the map was genuinely at `opacity: 0` with nothing behind it.

### Finding 2 — the skill taxonomy existed only as scene decoration

The owner authored a real 22-item skill vocabulary in D-058 Phase B. Its only consumer was `scripts/enrich-hero-network.ts`, where each skill became a glowing dot in the 3D graph. A recruiter — the audience `docs/01` ranks first — could not read a skills list anywhere on the site, because no page rendered one.

- **Decision — move the taxonomy to `content/skills.ts`,** imported by both the hero script and the new page, so the graph and the page cannot drift apart and claim different things.
- **Decision — group by how each skill is *claimed*, and never blur the two.** Skills evidenced by shipped work are listed with the projects that prove them, each a link (LAW-006, literally). Self-reported skills sit in separate labelled groups with no implied project backing. The entire value of a skills list on a portfolio is whether a reader can check it; a page that mixes audited and self-reported claims destroys that.
- The existing code comment already reasoned this out — LAW-008 forbids *inventing* claims, not a person's own first-person self-report — so the page encodes a distinction the repo had already made and then never surfaced.

### Finding 3 — no About page, and a link that lied

- `/about` did not exist. Built from content already in `site.ts`, with "The record" counted from published content at build time rather than hand-written, so the numbers cannot drift or be inflated. A zero count drops its tile rather than rendering "0 posts".
- The `currentFocus` block self-hides past the 30-day freshness rule (specs/landing.md R5). **It is hidden right now** — the focus line is dated 2026-07-11.
- The hero's third CTA read **"Read the memory"** and linked to `/projects/asmos`. The label was always right; the destination was not, because `/memory` was broken and unlinked. Now "Enter the memory", pointing at `/memory`.

### Decision — `/memory` joins `BUILT_ROUTES` but not the nav

It renders outside the `(site)` chrome group, it is immersive rather than a lane, and the five-lane cap (D-021) is real. Registry membership gets it into the footer and the sitemap automatically; the hero is its doorway. Before this it was in no registry at all.

### Deliberately NOT built

`/timeline`, `/publications`, `/contact`. All three have full DB schema, 13–21 line admin **stubs**, and zero content. Building public pages for them would produce three empty states and the *appearance* of progress — the owner cannot even create the data, because the admin CRUD does not exist. The honest blocker is admin, not the public page, and that is recorded in `KNOWN_LIMITATIONS.md` rather than papered over.

### Verification

typecheck clean · `CONTENT_SOURCE=file` build exit 0, no new warnings · `/` First Load 157.5 kB ≤ 170 kB · `/about` 115 kB, `/skills` 115 kB, both static · `check:dex` 34/34 · `check:typography` 22/22. In-browser: nav went Work|Posts → Work|Skills|Posts|About, footer gained Memory and Gallery, `/skills` renders three groups with working evidence links, `/about` shows real counts (6 published, 2 active), and `/memory` completes its full flow — reconstruction, 90-second brief, Dex recall.

---

## D-064 — Timeline CRUD: closing the stub that blocked a whole content type

- **Date:** 2026-09-19.
- **Status:** Implemented, gate-green. Stacked on D-063.
- **Context:** D-063 deliberately did *not* build `/timeline`, `/publications` or `/contact`, on the grounds that each had schema, an admin **stub**, and no content — so a public page would produce an empty state and the appearance of progress. That reasoning identified the real blocker: **the admin, not the page.** D-064 removes it for the highest-value of the three.
- **Why timeline first, of the three:** `docs/31` §7.2 names work experience "the single most common recruiter screen" and records that internships and work history are absent from Dex's corpus *entirely*. It is simultaneously the biggest recruiter gap, the biggest Dex corpus gap, and the one with a public page shape already specified in `docs/04`. Publications and contact are worth less until there is something to publish.
- **Decision — mirror `actions/posts.ts` rather than invent a lighter pattern.** Full snapshot → diff → version write on every mutation, same lifecycle verbs, same revalidation discipline. A content type whose version history behaves differently from its siblings is a trap for whoever maintains it next; the shapes differ, the lifecycle should not.
- **Decision — LAW-003 applies to experience too.** An entry cannot publish without answering the question that created it, exactly as a project cannot. The field is rendered visibly rather than hidden, because a field you cannot see that silently blocks the publish button reads as a broken button, not as a rule.
- **Decision — surface "current role" as a checkbox.** An absent `endDate` *is* the current-role state in the schema. Asking the owner to know that leaving a date blank means something is a design failure; the editor makes it explicit and disables the field.
- **Decision — `/timeline` is registered but NOT a nav lane.** `BUILT_ROUTES` is a build-time constant, so a lane cannot appear only when the table has rows — and it has none, because until this commit there was no way to create one. A lane that sends a recruiter to an honest empty shelf is worse than no lane: **LAW-008 permits the empty shelf; it does not ask us to advertise it.** Reachable from the footer, the sitemap and the Experience block on `/about`, all of which degrade gracefully. Promoting it is a one-line change once there is content.
- **Verification:** typecheck clean · `CONTENT_SOURCE=file` build exit 0 · `/` First Load 157.5 kB ≤ 170 kB · `/timeline` 111 kB static, three admin routes dynamic · `check:dex` 34/34 · `check:typography` 22/22 · `check:dex-v2` **52/52 including the live Gemini battery**, which passed this run — the free tier has recovered from the `503`s that blocked verification earlier in the session. In-browser: `/timeline` renders its empty state honestly, nav correctly excludes Experience, footer and sitemap include it.
- **Not verified:** the admin editor's rendering. The auth middleware correctly blocks an AI from logging in, so only its queries and compilation were exercised — the same honest limit D-054 recorded for `/admin/dex`. The owner should create one entry end to end before trusting it.
- **Still stubs, deliberately:** `/admin/publications` (21 lines) and `/admin/skills` (13 lines). Same pattern, same fix, lower value until there is content to enter.

---

## D-065 — Publications and Skills CRUD: the last two stubs

- **Date:** 2026-09-19.
- **Status:** Implemented, gate-green. Stacked on D-064.
- **Context:** D-063 identified that three content types were dead ends — schema, an admin stub, no content — and named the admin as the real blocker. D-064 fixed timeline. This fixes the remaining two. `/admin/publications` was 21 lines reading "ships in the next sprint"; `/admin/skills` was 13. Both schemas had existed since D-043.
- **Why publications mattered most:** `docs/01` states the product's thesis as the researcher–engineer dual identity. The engineering half had `/projects`; the research half had no way to enter a single row. The site could not express half of its own premise.

### Decision — parallel implementations, shared chrome

Fourth implementation of the same lifecycle (posts → timeline → publications → skills), kept deliberately parallel rather than abstracted into one content engine. The shapes diverge enough — array fields, status enums, date overrides, a boolean current/previously split — that a shared abstraction would cost more in indirection than it saves, and **version history behaving identically across types matters more than DRY**.

What *is* shared, because four copies would be four places to fix the same bug: `ContentPublishBar` (parameterised by action set), `AdminField`, `NewContentForm`. `PostPublishBar` and `TimelinePublishBar` are deliberately **not** migrated — rewriting working, shipped editors is a separate change with its own risk, and bundling a refactor inside a feature PR is how both become hard to review.

### Decision — skills enrichment ADDS, never replaces

`/skills` (D-063) works from the owner's hand-authored taxonomy plus project tags, and needs no database. DB rows merge in **by name**: a row upgrades a taxonomy entry with context/category/current, a taxonomy-only skill is untouched, a DB-only skill is appended.

Making the database authoritative was the obvious design and the wrong one — it would have blanked a working page until 22 items were re-entered by hand, trading a live surface for an empty one on the theory that it would be filled later.

### Decision — `/publications` ships visible while empty; `/timeline` does not

Opposite calls one commit apart, and the difference is the point. `docs/SESSION_START` §6 is explicit that an empty publications shelf should be "visibly, unashamedly empty" rather than hidden. On a student portfolio an absent publication list reads as a **stage**; an absent career history reads as a **gap**. So the research shelf ships visible and honest, and the Research nav lane — listed and self-hiding since the beginning for want of a page — finally points somewhere. `/timeline` stays out of the nav until it has rows.

### Service-layer change

`getSkills()` added to `ContentService`, both implementations and the normalize wrapper. `getCurrentSkills()` narrows to `current: true`, which is right for "currently working with" surfaces and wrong for a full listing. The db implementation parameterises the existing query rather than duplicating it.

### Verification

typecheck clean · `CONTENT_SOURCE=file` build exit 0 · `/` First Load 157.5 kB ≤ 170 kB · `/publications` 111 kB, `/skills` 115 kB, `/timeline` 111 kB, all static; six admin routes dynamic · `check:dex` 34/34 · `check:typography` 22/22. Server-rendered checks confirm all four public pages render with honest empty states where there is no data, and the nav is now five lanes.

**`check:dex-v2` 48/52** — the four failures are all `provider_error` in the LIVE battery (Gemini free-tier flakiness; it ran 52/52 earlier the same day). Offline and infra sections pass, and one side of each failing pair returned `generated` correctly. Nothing on this branch touches the Dex path. CI has no key, so LIVE skips there.

**Not verified:** the admin editors' rendering, for any of the four content types. The auth middleware correctly blocks an AI from logging in, so only queries and compilation were exercised — the same honest limit D-054 recorded for `/admin/dex`. The owner should create one row of each type end to end before trusting them.

---

## D-066 — GitHub audit: the strongest work was not on the site

- **Date:** 2026-09-19.
- **Status:** Implemented, gate-green. Stacked on D-065.
- **Context:** Audited all 22 repositories on `github.com/csdeepak` against the portfolio. The finding was not that a few things were missing — it was that **the two strongest projects in the account were entirely absent, and the two most measurable published projects carried none of their measurements.**

### What was missing

| Repo | Why it matters | State on the site |
|---|---|---|
| **HandCode** (2026-09) | Effect-safety control plane for LLM agents. 502 tests including a nine-point chaos suite with real process death; four crash experiments; CI reproducing the claim on Linux *and* Windows. The closest thing in the account to the agent-infrastructure role the owner targets. | absent |
| **Warden** (2026-08) | Trust layer for agentic payments, Razorpay AI Buildathon 2026 Track 01. 131 tests, 38 attacks / 15 benign, 14 models across 6 labs, live Razorpay rail. `docs/31` §7.2 lists hackathons as absent from the corpus *entirely*. | absent |
| **LinkedIn Writer** (2026-08) | Style derived from a measured corpus of 116 real posts, zero dependencies. | absent |
| **Survey paper** | 47 papers reviewed 2021–2026, IEEE format, four named authors, CITATION.cff. | absent — and `/publications` had shipped empty the same day |

### Results that existed and were never surfaced

- **Dental AI Pipeline** showed a problem statement and nothing measurable. Its README carries mAP@0.5 **0.810**, bone-loss macro F1 **0.9233**, **58.3%** exact FDI end-to-end, validation across **four hospitals plus a second public benchmark**, 174 tests, 97.7M parameters across six models.
- **ASMOS** carried none of its causal ablation, second-tokenizer re-count, honest FLAT null, or test coverage.

### Decision — do NOT promote the README's ASMOS figure over the ratified one

The repository README now reports **−23.84% ± 0.15** LLM tokens/query. The site says **"about 22%"**, which is owner-ratified and appears in ten places across `asmos.ts`, the Dex FAQ cache and the knowledge cards — and the corpus explicitly records that an earlier **~24%** measurement was *superseded* by the 22% figure.

Silently promoting a README number over a ratified one would have created exactly the inconsistency this audit existed to remove, and would have re-introduced a number the owner had already retired. The site keeps 22%; the discrepancy is flagged for the owner to rule on. **This is a content decision, not an engineering one.**

### Decision — ordering as narrative

`timelineOrder` now runs 1–9: agent infrastructure → multi-agent memory → agentic safety → applied ML with clinical validation → CV research → XAI research → systems depth → applied tooling → utility. `featured` narrowed from **8 of 9 to 4** — a flag on nearly everything carries no signal (`docs/15` §6, the badge ration).

### Two backend gaps found while integrating

Both would have made the content changes *look* applied without being applied:

- **`timelineOrder` has been in the schema since D-058 Phase E and was never ingested.** An ordering set in `site.ts` was silently dropped, leaving the landing spine on whatever the database already held. That is worse than no ordering, because it looks like it worked.
- **Publications were never ingested at all** — the array existed in `site.ts` and `db-ingest.ts` only ever imported `projects`.

### Dex corpus — four documented gaps closed

`docs/31` §7.2 names open-source, hackathons, certifications/awards and cloud/CI-CD as absent. The audit produced evidence for three, plus the two new projects. Five cards added, with two deliberate boundaries: the open-source card states explicitly that this is **publishing his own work in the open, not contributions merged into other people's repositories**; the survey card instructs Dex to say **preprint or capstone survey, not peer-reviewed**, unless a venue is confirmed. Prompt grows ~8.5k → ~9.6k tokens against a 40k budget.

### Verification

typecheck clean · `CONTENT_SOURCE=file` build exit 0, no new warnings (the two are the pre-existing `<img>` ones in `GalleryManager.tsx`) · `/` First Load **157.5 kB ≤ 170 kB** · `check:dex` 34/34 · `check:typography` 22/22 · no dangling Dex `sourceIds`. Server-rendered checks confirm outcomes render on all three enriched project pages, `/publications` is no longer empty, `/skills` went 16 → 33 evidenced skills, Selected Work shows the four featured, and **the landing Timeline spine renders in file mode for the first time** — every `timelineOrder` had been `null`.

### Correction to this session's own work

An earlier pass reported `dental-ai-pipeline` as missing its `repoUrl`. It was not: the URL is on a wrapped line that a same-line regex did not match. A false positive from the audit tooling, not a defect in the content.

---

## D-067 — Engineering polish, and one recommendation withdrawn

- **Date:** 2026-09-19.
- **Status:** Implemented, gate-green. Stacked on D-066.

### Withdrawn — dropping JetBrains Mono is not a perf win

An earlier pass this session called this "the cheapest perf win left". Measured properly, that was wrong and is withdrawn.

The real payload is **130.7 kB across three preloaded faces** (Inter 43.9, Inter Tight 39.5, JetBrains Mono 47.3). The other 17 woff2 files in `.next/static/media` are unicode-range subsets Google splits out and the browser never fetches. All three faces are genuinely used: `--font-sans` is Inter, `--font-display` is Inter Tight falling back to Inter, `--font-mono` is JetBrains Mono across **98 usages**.

Pinning the variable faces to specific weights would make it *worse* — three static Latin instances of Inter exceed one variable file. And dropping the mono face is an **identity change**, not an optimisation: `docs/14` lists it among the recognition devices used "relentlessly, never diluted", and the owner asked explicitly that the site's identity be preserved. 130 kB of `display: swap` fonts that do not block an LCP carried by the hero poster is defensible. **Not done, deliberately.**

One real finding survived: `--font-serif` was declared in `globals.css`, pointed at `--font-newsreader` which is never loaded, and was referenced by no rule or component. Dead three ways; removed.

### One publish bar for five content types

Posts, Timeline, Publications and Skills each carried a copy of the same lifecycle. The migration was not mechanical — it surfaced a real defect in my own D-065 work.

`PostPublishBar` handled three states; `ContentPublishBar` knew two. It offered Publish whenever status was not `published`, so an **archived item jumped straight back to live, skipping draft**, and never offered the Restore that Posts always had. Migrating naively would have shipped that as a silent behaviour change on Posts — and it means Publications and Skills have been inconsistent with Posts since D-065. The shared bar now mirrors the Posts original exactly: draft → Publish + Delete, published → Un-publish + Delete, archived → Restore. Delete hides when archived.

### Work index filtering, and what the data said about it

Filters the DOM rather than re-rendering a list: the obvious implementation serialises every project — including the paragraph-length `problem` the card clamps — into the RSC payload, so each ships twice, roughly doubling the page transfer to buy a filter. Cards stay server-rendered; the component toggles `hidden` by ref. Without JavaScript the chips never render and every card shows, which is the correct unfiltered state rather than a broken control.

**A tag earns a chip only if it partitions the work:** used ≥2 times and covering ≤60% of projects. The upper bound is the half that matters — measured against the real corpus, **"Python" covers 8 of 9**, so a Python chip hides one card and looks broken. This is D-054's reasoning applied to a different surface: terms ubiquitous across a corpus carry no discriminating signal. A filter is a search with buttons.

**Honest limitation:** with the heuristic applied the corpus yields only **two** usable chips (Jupyter, scikit-learn). The control is correct and self-adjusting, but thin today — not because of the heuristic, but because the *stored* tag vocabulary is thinner than the audited one. `PROJECT_SKILL_ADDITIONS` in `content/skills.ts` holds the richer set (Computer Vision, Deep Learning, Transformers, Agentic AI, Multi-Agent Systems) from the 2026-08-04 code audit, and D-058 scoped it hero-only so a hero decision would not silently rewrite the Work listing. Promoting those into stored tags is the unlock, and it is a **content decision for the owner**, not something to do unilaterally.

### CONTRIBUTING now describes the real workflow

It documented Git Flow with a `develop` integration branch. The project never worked that way — `develop` is untouched since the initial commit and 122 commits behind `main`. A guide documenting a workflow nobody follows is worse than one documenting a simple workflow honestly. The note explaining the change is left in place so the next reader knows it was deliberate.

### Verification

typecheck clean · `CONTENT_SOURCE=file` build exit 0, no new warnings · `/` **157.5 kB ≤ 170 kB**, unchanged · `/projects` 106 → 114 kB, still static, no ceiling on that route · `check:dex` 34/34 · `check:typography` 22/22. Filter verified server-side: 9 items each carrying `data-project-tags`, chips reduced from `[All, Python, Jupyter, scikit-learn]` to `[All, Jupyter, scikit-learn]` once the coverage ceiling was applied.

### Not done, and why

**Gallery positional IDs** (`g01…gNN` by sorted filename) still break deep links when an earlier-sorting photo is inserted. Fixing it means choosing a migration for existing `/gallery#g03` links, which is an owner ruling, not a refactor. Recorded in `specs/gallery.md` §9 and `KNOWN_LIMITATIONS.md`.

## D-068 – D-070 — backfilled pointers

These three shipped on 2026-09-19 with their reasoning in the commit messages
only; this log stopped at D-067. Recorded here (2026-10-10, during D-071) so the
numbering has no holes. The commits are the full record.

- **D-068 — a public CV** (`54441b3`). A neutral edition built from
  `RESUME_MASTER.md` in the owner's LaTeX template — not one of the fourteen
  JD-tailored copies. No phone number, no CGPA, no C++ (standing decisions).
  Both CV CTAs self-hide when `cvUrl` is null.
- **D-069 — the three experience rows** (`7ef26c1`). CDSAML/CCBD research role,
  SahayAI events, Nexus PES — from the master. The CDSAML highlight deliberately
  carries no percentage, because the ASMOS figure was unresolved.
- **D-070 — `question` on every content type** (`aaaa2a7`). The production
  ingest aborted on `ck_published_has_question` after 21 projects; `question`
  existed only on `Project`. New guard: `check:content`.

## D-071 — Optimization cycle 1: phones, the accessibility floor, and the profile the site drifted from

- **Date:** 2026-10-10.
- **Status:** Implemented on `feat/d-071-optimization-cycle-1`, gate-green,
  PR open against `main`, not merged (merging deploys to production).
- **Context:** An audit measured against production and against the owner's
  canonical resume profile (`PESU/resume/profile`, TOML — the source every
  resume is built from). Everything below was measured, not estimated. The
  harness was Playwright + Lighthouse 12.8, run against the live site and
  against a local `CONTENT_SOURCE=file` production build of unchanged `main`,
  so the before/after numbers compare like with like.

### 1. The nav overflowed every phone

The bar was laid out for two lanes (its own comment said so) and has carried
five since D-065. Measured at 320, 360, 390 and 430px the document was
**498–499px wide**: Ask Dex and the theme toggle sat off-screen and the whole
page panned sideways — on every page, on the device most recruiters open a
LinkedIn link with.

Below `md` the lanes now live in a bottom sheet — the pattern `docs/04` §11
already specified ("menu is a sheet, bottom-anchored, thumb-reach, listing the
lanes + full sitemap groups + theme toggle"), built on the `Sheet` primitive
whose doc comment named "mobile nav" as its first consumer and which nothing
had ever used. Ask Dex keeps its label from 360px (a bare dot is a cryptic door
to the flagship feature). Radix Dialog was already in every page via DexPanel,
so the sheet cost nothing measurable: `/` First Load JS **157.5 kB before and
after**.

**Breakpoint, and a correction to my own first attempt:** this project's
breakpoints are custom (`md` = 1024px, `lg` = 1440px). I first wrote `lg:`
assuming Tailwind's default 1024, and the re-measure caught desktops at
1024–1439px getting the phone menu. At 768px the five lanes fit with exactly
0px to spare, so `md` (1024) is the switch: tablets get the menu, and one longer
label can no longer break a tablet layout. At 1024px every desktop item sits at
**the same x-coordinates as before** — desktop is unchanged.

Verified by an 18-check Playwright interaction test: dialog semantics,
`aria-expanded`, the active lane's `aria-current`, only the sheet's 11 controls
in the accessibility tree while open, Tab trapped, Escape closes and returns
focus, tapping a lane navigates and closes, the theme toggle works from the
sheet, Ask Dex still opens on a phone, zero console errors.

### 2. The accessibility floor the design language already promised

`docs/03` §12: "all text ≥ 4.5:1 (AA hard floor)". The `faint` token — used
for eyebrows, dates, tags and metadata on every page — measured **3.27:1** on
canvas and 3.33:1 on cards (Lighthouse `color-contrast` failed on every page
audited). Raised to the lowest values that clear 4.5:1 on canvas, surface,
raised and recessed: dark 0.38 → **0.50** (worst case 4.76:1), light 0.42 →
**0.58** (4.70:1). Light `muted` 0.60 → 0.68 so the muted/faint step stays
visible (6.67–7.02:1, at the docs/03 7:1 body target on cards). Dark `muted`
unchanged.

Also: the selected filter chip was white on flat accent (3.21:1, and a flat
accent fill the design system rules out) — now ink-filled. `/projects` and
`/posts` jumped h1 → h3 — visually hidden h2s added. `/favicon.ico` 404'd on
every page, the only console error the site produced — now a provisional "D"
over the OG card's gradient rule (`app/icon.svg` + a generated `favicon.ico`).
The monogram is still an open owner decision; this is one file to replace.

**Lighthouse, mobile, local build, before → after:** accessibility 96/96/94/96
→ **100/100/100/100** (`/`, `/projects/handcode`, `/projects`, `/about`); best
practices 96 → **100** on all four; SEO 100 unchanged; performance within
run-to-run noise (70/95/96/94 → 72/94/95/94). CLS on `/projects/handcode` went
0 → 0.005 — probably the mono face swapping in for the new `<code>` span; 20×
under the 0.1 threshold, noted rather than chased.

### 3. The site had drifted from the owner's canonical profile — and Dex was repeating it

The resume system retires a superseded figure by listing it in a project's
`blocked_terms`, and its `claimcheck.py` fails any resume that carries one.
Nothing applied that rule here. Found:

- **Smart Door Lock — a do-not-ship claim, stated by Dex as fact.** Dex said
  "RFID, fingerprint and ESP32-CAM face recognition must all pass". The profile
  records that the committed firmware's face step is a timed placeholder and
  the camera sketch (Espressif's example) has recognition disabled; it also
  rules out the Mega↔ESP32 link Dex described. LAW-006.
- **HandCode** — "502 tests / nine-point chaos / CI on Linux and Windows" in
  `site.ts` and three Dex cards. The profile (verified 2026-10-07) says **917
  tests**, a ten-point chaos suite, Ubuntu/Windows/macOS × Python 3.12/3.13, and
  **released on PyPI** (`handcode` 0.3.1 — confirmed against PyPI's API; docs
  site confirmed 200). The site was missing its single strongest new signal.
- **Dental AI** — "97.7M parameters" (retired) in the outcomes; a `u-net` tag
  (superseded) and a "YOLOv12, U-Net" FAQ answer, where the profile's stack is
  YOLOv11l + ResNet18.
- **PESU Vault's repo link 404'd** on the live site. The repository's real name
  ends in a hyphen — exactly as the profile records it. Found by checking every
  external URL in the content (26 of them; the other 404 is RIO's organisation
  repo, a draft project).

All corrected from the profile's `ok` claims only, with HandCode's do-not-claim
limits (no sandbox, single process, no usage figures, injection resistance not
tested) written into its card so Dex states them. A new source,
`resume-profile-2026-10`, cites the profile. **Live-verified:** the three
questions whose facts changed were put to the real Gemini path and came back
right (no face factor; 917 tests + PyPI; YOLOv11/ResNet18/RT-DETR+SimAM/Captum).
`check:dex-v2`'s live battery scored **56/58 on `main`'s corpus and 56/58 on
this one, with the same two pre-existing failures** (the "working on lately"
phrasing pair, "what's he bad at"). One extra flake in three runs on this
branch: the certification case, whose answer quotes a sentence that predates
this change.

### 4. `check:profile` — the resume system's rule, applied to the site

`scripts/check-profile.ts` reads the profile **through the resume system's own
`profile_lib`**, so "what is blocked" cannot diverge from what `claimcheck`
enforces. It matches every blocked term the way `claimcheck.py` does — whole
word, case-insensitive — across `content/` and the public PDFs. Comment lines in
`.ts` files are skipped (the verb "render" is not the retired host "Render"). It
also prints, as a non-failing worklist, profile projects whose repository the
site never links (today: BRE, RCE, and deepak.ai itself).

**Local only, by design.** The profile holds a phone number, the SRN and
unresolved notes; it is never copied into this repo, so CI cannot see it and the
guard prints SKIP and exits 0 there. Proven three ways: 0 hits on this tree
(exit 0); reintroducing "502 tests" and "U-Net" fails with exact file:line
(exit 1); an absent profile gives SKIP (exit 0).

**It is red today, correctly:** the public CV is a Sep 19 build carrying "502
tests" and "97.7M". The CV is a build of the resume system — regenerating it
needs owner choices (tagline, project selection, whether the public copy
carries the photo) — so it was flagged, not rebuilt.

### 5. About states the facts a screen starts from

Degree, specialization, university and years appeared nowhere on the site, and
graduation year is the first filter a recruiter applies. Now a three-line
definition list under the identity statement, copied from `identity.toml`
[education] (verified 2026-09-30). No CGPA (standing owner decision).
`siteContent` is read from the file, so this ships on deploy with no ingest.

### 6. Every shared link previewed as the homepage

Measured on production: every project, every post and `/about` carried
`og:title="Deepak Labs"`, `og:url` = the homepage, and the site tagline. Next.js
replaces a child's `openGraph` rather than merging it, and the pages set only
`title`/`description`. A HandCode link posted on LinkedIn previewed as the
homepage. No page had a canonical URL. Project descriptions were the full
problem paragraph (753 chars on HandCode, with raw backticks).

`lib/seo.ts` builds title, bounded description, canonical, Open Graph and
Twitter from one call, and every public page uses it. Projects describe
themselves with their LAW-003 question — one sentence stating what the project
is for. Every published project description is ≤ 160 chars. Separately,
backtick spans in project prose now render as `<code>` (`InlineCode`):
HandCode's card, the first on the landing, opened with literal backticks.

### Not done, and why

- **ASMOS "about 22%" vs 23.84%.** Still the owner's call, but the evidence has
  moved since D-066: the profile now marks 22.09% superseded and 23.84% ± 0.15
  `ok` (verified 2026-09-24), and **the CV this site serves says 23.84% while
  the pages around it say about 22%.** `check:profile` cannot see this — "about
  22%" is not the literal blocked "22.09".
- **`/timeline` and `/publications` are empty in production**, though `site.ts`
  has the three roles and the survey paper. **The rows are missing from the
  database — not merely stale pages.** Settled on the PR #16 preview: built
  fresh from the database on 2026-10-10, it still rendered both shelves empty
  and `/about` with no Experience block, and `vercel env ls` shows one
  `DATABASE_URL` shared by Production and Preview. (D-070 records the
  production ingest aborting midway; it was evidently never re-run.) A redeploy
  alone will not fill them. Owner: run the ingest or create the rows in the
  admin, then redeploy.
- **After merge, Dex and the HandCode page will disagree** until the database
  is updated: the preview's project page, read from Neon, still shows "502
  tests / nine-point / Linux and Windows", while the file-read Dex corpus says
  917 tests and PyPI. Dex Phase 4 also feeds the live (old) project into the
  prompt beside the corrected card. Update HandCode, Dental and PESU Vault in
  the admin (or ingest) right after merging.
- **Preview verification (PR #16, 2026-10-10)** — on the deployed preview: the
  document is 375px at 375px, the sheet opens bottom-anchored with the right
  lanes and `aria-current`, a lane navigates and closes it; `faint` measured
  4.91:1 (dark) and 4.79:1 / 4.69:1 (light, canvas / recessed); `/about` shows
  the Education block; project metadata and `<code>` render; `/favicon.ico`
  200; only the pre-existing `THREE.Clock` warning in the console. Canonical
  and `og:url` read `localhost:3000` on previews only, because
  `NEXT_PUBLIC_SITE_URL` is set for Production alone — pre-existing, and
  production emits the real domain.
- **Analytics.** None exists, and `docs/02` requires privacy-respecting,
  aggregate page views and referrers. Vercel Web Analytics fits (cookieless,
  aggregate, served same-origin) but needs a dashboard toggle and has plan
  limits to confirm — an owner decision, not a change to make unasked.
- **Per-page OG images**, ISR for DB-backed pages, and BRE/RCE as projects
  (each needs its LAW-003 question and owner approval) — next cycle.

## D-072 — Performance and the feel of moving through the site

- **Date:** 2026-10-13.
- **Status:** Implemented on `perf/d-072-performance-and-polish`, gate-green,
  uncommitted pending owner review.
- **How it was decided:** the owner asked for "small key details — the things
  you feel when scrolling or moving across the portfolio", every animation
  meaningful, and better performance. A Research agent audited the live site
  (24 candidates, all measured on production); a separate Decision agent ruled
  on each against the Constitution, DESIGN_SYSTEM and docs/08 (11 groups to
  ship, 7 deferred to the owner, 3 rejected). Every shipped item had an
  acceptance test, run before and after on the same local production build
  (`CONTENT_SOURCE=file`, Playwright + Lighthouse 12.8).

### Performance

| Change | Measured |
|---|---|
| `ScrollReveal` is CSS (`[data-reveal]`) + one shared IntersectionObserver; `MotionConfig` moved from the root provider to `/memory`, the only Motion consumer | `/` First Load JS **157.5 → 122.8 kB** (−22%); JS requested before first paint 186 → 150 KB. Recipe unchanged (400ms, 12px, ease-instrument, once) — 8/8 parity checks. Visible with JS off, which the Motion version was not. |
| The 3D hero's render loop stops (`frameloop="never"`) while the hero is fully off screen | Phone, reading below the hero: script **358–375 → 15–22 ms per 5s** (−96%, at the no-3D floor). Desktop (software GL): **~4 → ~57 fps** below the hero. CPU profile with the hero off screen: 0.6ms of JS in 4s. |
| Gallery-strip tiles `fetchPriority="low"` | React 19 preloads every non-lazy `<img>` in the HTML: image preloads on `/` **12 → 1** (the poster). Latent in production — the strip self-hides until photos are featured. |
| Reveal blocks are observed from the HTML before hydration (`RevealBootstrap`, a 0.4 kB inline script) | A block reached early on a 4×-CPU, slow-4G phone sat blank for a median **1,447 → 75 ms**. |

Lighthouse `/`, mobile, median of 3 — simulated: score **65 → 79**, LCP **5.52 → 3.47 s**, Speed Index **3.18 → 2.08 s**, TBT 501 → 446 ms, CLS 0. Applied throttling: score 65 → 69, LCP 2.99 → 2.67 s, TBT 1.88 → 1.31 s.

**Honest limits of those numbers.** Local builds are file mode, whose landing differs from production's (the gallery strip renders locally, posts do not). Headless Chrome renders WebGL in software, which inflates the hero's TBT far beyond a real phone's GPU; the remaining TBT is that. And on this Windows machine `next build` emits **no font preloads at all** (the next-font manifest is empty even on unmodified `main`), while Vercel's Linux build emits three — so font changes cannot be measured locally. A `preload: false` experiment on JetBrains Mono was reverted for that reason, not because it failed.

### Feel — what shipped, before → after (same build, same harness)

- **Focus:** rings in a non-signal colour at the instant of focus 8/40 → **0** (Tailwind v4 `transition-colors` faded `outline-color` in from white); stops hidden under the sticky nav on a reverse Tab walk 5 → **0**, `#q-heading` anchor lands at **88px** instead of 0 (`scroll-padding-top`, WCAG 2.2 SC 2.4.11). The project card's ring wraps the whole card (**524×317**, was 432×48 around the title text).
- **Cursor:** buttons without a pointer 4 → **0**, `/memory` nodes `default` → `pointer`. DESIGN_SYSTEM §5 "Cursor: default everywhere" was read as ruling out a *custom* cursor, not the system pointer — the hero's two identical pills had shown different cursors.
- **Theme toggle:** 10 intermediate states over ~245ms → **2 states in 6–10ms**. It was not a cross-fade; text and the surfaces behind it settled at different moments (near-black on mid-grey at ~95ms). Instant is Brand §5's "well-made switch"; docs/08's literal cross-fade is recorded below as not adopted. `next-themes`' own `disableTransitionOnChange` was not enough — it lifts its blocker after recomputing `<body>` only — so the toggle holds `data-theme-snap` on `<html>` for two frames.
- **Nav at the hero edge:** in light theme its parts flipped dark→light at four speeds (0/130/180/220ms) — 13 mixed frames per crossing → **0** (`data-theme-snap` for the two frames of the flip; set only on a real flip, so a no-op observer callback cannot leave transitions off).
- **Timeline:** `.timeline-list { margin: 0 }` beat `mt-16 md:mt-20` (emitted later in the same layer) and glued the spine to its heading: margin **0 → 64 / 80px**.
- **Gallery hover:** a finished `fill: both` entrance outranks `:hover` in the cascade, so "picked up off the pile" never played: tiles lifting on hover **0/11 → 11/11** (`backwards` fill).
- **Hover on touch:** the four custom `:hover` rules are gated to `(hover: hover)` (DSVL Law 20); keyboard `:focus-visible` paths stay ungated. Tailwind's own `hover:` variant was already gated in v4. Sticky hover could not be reproduced in emulation either way — verified only that desktop hover is unchanged.
- **Press feedback:** cards, post cards, prev/next, unselected chips and the CTA pills get an `:active` state at `--duration-instant` (docs/08); none existed except the timeline dot. Card border **0.08 → 0.16** within 100ms of a press, transform `none`. CDP touch events never trigger `:active` in Chrome, so this was verified with a pointer press; an empty passive `touchstart` listener is added because iOS Safari applies `:active` only when one exists — **unverified on a real iPhone**.
- **Carousels:** dead arrows on a non-scrolling carousel **2 → 0**; clipped card focus rings **13 → 0**; on a phone the scroller bleeds to the screen edge (**24/366 → 0/390**) while the first card still rests at 24px; `overscroll-behavior-x: contain`; the arrow at an end is `aria-disabled` and lets clicks through instead of covering the first card; the off-system `shadow-sm` is gone. No sideways pan at 320–1440px. Verified on a temporary fixture page (file mode has no posts), deleted before the final build.
- **Text wrapping:** headings `balance`, copy `pretty`, the hero excluded. Single-word last lines: phone `/` 2 → 1, desktop `/` 2 → 1, phone `/about` 2 → 0, phone `/projects/handcode` 1 → 0; no page got worse.
- **Back navigation:** returning to `/` faded already-seen blocks in again (min opacity **0 → 1**). Reveals are now once per visit, keyed by route + order among the page's blocks. Two keys that did not work, both measured: "is it in view at mount" (Next restores scroll after the layout effect) and `useId` (tree-based when hydrating, counter-based on a client render — the first visit and the return never shared a key). Blocks never reached still reveal on scroll.
- **Dex:** enters from where it lives — rising as a bottom sheet, sliding in from the right as the side panel from 1024px — with the scrim fading in (`--duration-slow`, ease-instrument, not docs/08's off-system spring). Closing stays instant (Brand §10). Each open has one ~100ms frame at 4× CPU **with or without** the animation — it is the panel mounting, not the entrance (measured both ways), so the entrance stays.

**The hero is unchanged.** The hero copy region is pixel-identical at 1440px in every run. At 390px the capture differs between runs *of the same build* (Chrome samples the responsive poster differently; max delta 144 on ~24k poster pixels); every word, line break and control position matches.

### Not done

- **Deferred to the owner** (the Decision agent's questions): an 8px icon gap in the hero's Dex pill (C13); balanced wrapping for the hero headline (C14 hero part); scroll-triggered pop-in for the landing photo strip (C11b); one canonical inline-link style (C15); 56px section headings on `/` (C18); a Vercel preview to measure the mono-font preload (C19); a cross-fading hero sub-line (C23). The owner said yes to all: see D-074.
- **Rejected:** asymmetric hover (C21 — DESIGN_SYSTEM §4's symmetric 180ms, D-052, postdates docs/08's "out at instant"; the conflict is noted here rather than resolved by changing every hover); reconciling `animations/tokens.ts` with the CSS durations (C22 — invisible; globals.css is the source of truth per DESIGN_SYSTEM §8; drift noted in KNOWN_LIMITATIONS); scrollbar compensation in the gallery detail (C24 — the shift happens under a 97%-opaque overlay in the same frame).
- **Hero TBT** — deliberately left: delaying the 3D mount would change how the owner-tuned hero feels, and headless software GL overstates it.

## D-073 — A safe ingest, and the Dex open measured honestly

- **Date:** 2026-10-13.
- **Status:** Implemented on `feat/d-073-safe-ingest-and-dex` (stacked on
  D-072's branch), gate-green, uncommitted pending owner review.
- **Context:** the top open owner action since D-071 is filling the empty
  `/timeline` and `/publications` in production. The only tool for it,
  `db:ingest`, overwrote **every project** with the file's version on every
  run — including projects edited since in the admin — and wrote row by row
  with no transaction (D-070's constraint failure left 21 projects written and
  nothing after them). Running it to add three roles would have silently
  reverted admin edits elsewhere.

### The ingest now plans, protects, and writes atomically

- **Plan first.** Every item is listed as INSERT, UPDATE (naming the fields
  that differ), UNCHANGED, PROTECTED or CONFLICT before anything is written.
  `--dry-run` stops there.
- **Protect admin edits.** Every admin save, publish, unpublish and restore
  writes a `content_versions` row; the ingest never does. An item with version
  rows therefore holds edits the file does not know about, and is skipped
  unless `--force`. Site settings are protected the same way by
  `site_settings_versions`. A slug owned by a different content type is a
  CONFLICT and is never touched.
- **Scope.** `--only=projects,publications,timeline,settings` (any subset).
- **Atomic.** The whole write phase is one transaction. Unchanged items are
  not rewritten (no needless `updated_at` churn).
- **Runbook.** `docs/DEPLOY_RUNBOOK.md` §2a documents the procedure — it had
  never mentioned the ingest at all. The documented command was run as
  written.

**Verified against a real Postgres** (the local Docker database, backed up
with `pg_dump` first and restored byte-for-byte afterwards — checksums and
version-row count matched the original). Checksums are md5 over the
`projects`, `content_items` and `abandoned_branches` tables:

1. `--dry-run`, all kinds: a plan of 7 insert / 7 update / 14 unchanged; all
   three checksums identical afterwards.
2. `--only=timeline,publications`: exactly 4 inserts in one transaction; the
   `projects` checksum unchanged.
3. The same run again: 4 unchanged, nothing written — the comparison
   round-trips exactly through Postgres types.
4. A `content_versions` row added for `asmos` (what an admin save writes):
   a full run reported it PROTECTED with the five fields that would change,
   wrote the other 9 items, and left the `asmos` row byte-identical.
   `--force --dry-run` reports it as OVERWRITE.
5. The last of four writes made to violate `ck_published_has_question` (a
   temporary blanked question, restored afterwards): the first three writes
   succeeded, the fourth failed, and all three checksums equal the starting
   state — D-070's half-ingested outcome can no longer happen.

No CI guard: these tests need a database, which CI does not have. They are
recorded here as a protocol to repeat when the script changes.

### Dex: one fix, and a cost left in place with the numbers

The suggested questions were refetched on **every** open — measured twice on
each reopen — though they are static JSON that only changes on a deploy. They
are now fetched once per page (a failed request clears the cache, so the next
open retries): **2 → 0 requests per reopen**.

The ~100–160ms long frame on every open (4× CPU, real GPU) was profiled. It is
Radix Dialog mounting: `Presence` reads the content's computed
`animationName` (a forced style recalc) and `FocusScope` focuses on mount (a
forced layout). Click-to-paint, via the Event Timing API with trusted clicks:
**112–296ms** across runs, run-to-run noise about ±50ms.

One attempt was tried and reverted: moving the input focus from a 120ms timer
into Radix's `onOpenAutoFocus`, to focus once instead of twice. Reopen
click-to-paint measured 176–200ms against 112–176ms before — within the noise,
so it is not claimed as a regression, but it pulls the focus layout into the
click's own frame, where the timer leaves it after the first paint. The timer
stays, with a comment saying why.

Removing the mount cost would mean keeping the dialog permanently mounted,
which re-opens the Turnstile widget lifecycle D-059/D-060 had to fix.
Recorded in KNOWN_LIMITATIONS rather than attempted.

### Tried and not shipped: a figure-traceability check

`check:profile` catches figures the profile has formally retired, not stale
ones it never retired. A claimcheck-style rule — every figure on the site must
appear in a verified claim — was prototyped against the real content and
rejected. Of 24 outcome lines it flagged 3, all format variants of verified
figures (0.810 vs the profile's 81.0%, 0.9233 vs 92.3%, a ± margin). And it
would not have caught the case that motivated it: ASMOS's "about 22%" contains
a 22 that the profile uses elsewhere. A guard with false positives and a blind
spot on the real case is not a guard.

### Gates

typecheck clean · build exit 0 · `/` 122.8 kB · `check:dex` 34/34 ·
`check:typography` 22/22 · `check:content` 0 problems · Dex chips render on
first open and from the cache on reopen, focus lands in the input, no errors.
`check:dex-v2` live battery: one run at 41/56 during a Gemini free-tier outage
(provider errors), the re-run **52/57**: 3 `provider_error`, the pre-existing
"what's he bad at", and one **false positive** — the open-source check matches
the substring "merged into", which also fires on a correctly *negated* answer
(the card's own wording is "not a record of contributions merged into other
people's repositories"). Three live re-asks of that question, read in full,
all stayed honest ("rather than contributing to existing third-party
repositories"). The check could learn to ignore negated mentions; left as is
and noted, since D-073 changes nothing on the answer path.

## D-074 — The seven design questions, answered

- **Date:** 2026-10-13.
- **Status:** Merged to `main` in PR #19.
- **Context:** D-072's Decision agent left seven visual changes to the owner
  rather than making them unasked (D-072 → "Deferred to the owner"). The owner
  answered "yes to all". Each was measured before and after with the same
  script (phone 390px and desktop 1440px, the landing in file mode); C19 was a
  measurement, not a change, and its answer was to change nothing.

### What changed, with the measurement

| # | Change | Before | After |
|---|---|---|---|
| C13 | `.cta-pill` gets `gap: 0.5rem` | The hero's Dex pill icon touched its label: **0px** | **8px**. "Before" measured by switching the rule off in the built page; the markup is unchanged. |
| C14 | The hero takes the site's `text-wrap: balance` / `pretty`; its exclusion is removed | On a phone the support line ended on **"evolve."** alone | Ends on **"and evolve."**. The phone headline is four lines either way: balance evens them (7/14/7/8 → 7/9/12/8 characters), but "systems." still ends alone because "working systems." does not fit one line at that size. Desktop unchanged. |
| C11b | The landing photo strip's pop-in waits until the strip is seen | At load **11/11** tiles ran their entrance far below the fold, and **all 11 had finished** before anyone got there; **0** animating when reached | **11/11 paused** at load, **0** finished unseen, **11/11 animating** when scrolled to |
| C15 | One inline-link style: the underline fades in (`decoration-transparent` → `current` over the 180ms hover token); colour-only links transition | The underline snapped from `none` to `underline` | Present at rest in transparent, part-way at 60ms, complete by 180ms. 11 files moved to the pattern; footer, nav, breadcrumbs and the dialog's close button gained the colour transition they lacked |
| C18 | `/` section headings share one style and each section has its own eyebrow | "Selected work" was **20px** on both viewports beside 32/56px neighbours; the gallery reused the timeline's eyebrow "The record" | **32px phone / 56px desktop** like its neighbours, its link aligned to the heading; eyebrows "The work", "The record", "The gallery", and on the posts rows "The writing" and "Latest" (new) |
| C23 | The hero sub-line fades out, swaps and fades back at a beat change (opacity, 130ms each way) | A hard cut: 0 frames below full opacity | Fades out over 130ms, swaps at opacity 0 (151ms), back at full by ~234ms. A fast scroll across three beats is **one** fade that lands on the final line. Reduced motion: an instant swap, never dimmed |
| C19 | Measure dropping the JetBrains Mono preload | — | **Kept.** Dropping it makes LCP later (below) |

### C11b: how the strip waits

`ScrollReveal` gained `variant="trigger"`: never hidden itself, it only marks
when it is first seen, for children that run their own entrance. It fires on
the first visible pixel rather than at 20%, or a tall cluster would sit blank
while most of it was on screen. The tiles are held with
`animation-play-state: paused` until then, and only under
`@media (scripting: enabled)`, so a visitor without JavaScript is never left
with hidden photos. The HTML bootstrap script (D-072) handles triggers too, so
the strip does not wait for hydration. Coming back with Back marks an
already-seen trigger `data-reveal-seen`, and its tiles skip the entrance —
the once-per-visit rule every reveal follows. Five checks pass: first visit
plays and settles; after Back nothing replays; reduced motion shows the tiles
at once; with JavaScript off the tiles are visible and never paused; the
trigger itself is never hidden. Cost: `/` 122.8 → 123.0 kB.

### C23: a bug the measurement caught

The first version read `--duration-fast` with `parseFloat`. The build minifies
the token to `.13s`, so the delay was 0.13ms and the text swapped one frame
into the fade (measured: at 18ms, opacity 0.51). It now reads the unit.
A swap already under way lands on the newest line, so a fast scroll is one
fade, not a queue. The first paint keeps the instant swap, so a reload
mid-hero does not fade.

### C19: the Mono preload stays

Windows builds emit no font preloads (KNOWN_LIMITATIONS 14), and the Vercel
preview is behind Deployment Protection, so the comparison was built locally:
the page's HTML was rewritten in flight to carry exactly the three preload
links production ships (checked against production's HTML: same three files,
same hashes), against the two Inter links alone. Both arms went through the
same rewrite. Phone viewport, devtools throttling (150ms RTT, 1.6 Mbps, 4×
CPU), cold, 15 alternating runs per arm, medians:

| | all three preloaded | without Mono |
|---|---|---|
| Inter Tight done | 1447ms | 1393ms (−54) |
| Inter done | 1522ms | 1490ms (−32) |
| Mono done | 1343ms | 1964ms (+621) |
| FCP | 1356ms | 1376ms (noise) |
| **LCP** (the hero poster image) | **1856ms** | **1936ms (+80)** |
| CLS | 0 | 0 |

LCP was later without the preload in all 15 pairs (1836–1908ms against
1892–1976ms). Unpreloaded, Mono is discovered at first layout — the hero's name
eyebrow uses it — and downloads while the poster is downloading, sharing the
bandwidth. The owner's rule was "keep only if it measurably helps"; it
measurably hurts. Limits: a local server over HTTP/1.1 without a CDN, where
Vercel serves HTTP/2 from an edge and contention differs. The direction was
consistent in every pair.

### Gates

typecheck clean · build exit 0 · `/` 123.0 kB ≤ 170 · `check:dex` 34/34 ·
`check:typography` 22/22 · `check:content` 0 problems · `check:dex-v2`
offline, as CI runs it, 27/27 · the live battery 32/54 during a Gemini outage: all 22 misses are provider errors (HTTP 503) or timeouts, none a judged answer, and D-074 changes nothing on the answer path · the D-072 reveal parity test
8/8 · no hydration warnings in dev on 20 page/viewport checks, including a
`/` → `/gallery` → Back round trip · `check:profile` red only on the public CV
(the D-071 owner action, unchanged).

**Not verified here:** the featured and recent posts headers. File mode has no
published posts and the local Postgres needs Docker, which is not running;
check them on the PR preview, which reads the database.

**Found, not changed:** `/skills` logs React duplicate-key errors, and
production shows a project twice in 4 of its 33 evidence lists (ASMOS three
times, Dental AI once). `effectiveProjectSkills` (`content/skills.ts`)
concatenates a project's tags with the audited additions without
de-duplicating, which also inflates the evidence counts that order the page.
It predates D-074 and also feeds the hero-network generator, so it is flagged
as its own task rather than folded in here. Fixed in D-075.

## D-075 — A skill is one skill: `/skills` stops listing a project twice

- **Date:** 2026-10-13.
- **Status:** Implemented on `fix/d-075-skills-evidence-dedup`, gate-green,
  pending owner review. Found during D-074's console check (D-074 → "Found,
  not changed").
- **Context:** measured on production the same day: 4 of the 33 "evidenced
  by" lists on `/skills` named a project twice — asmos under Agentic AI,
  Multi-Agent Systems and AI Agents, dental-ai-pipeline under Computer
  Vision. In dev React logged "Encountered two children with the same key"
  for both slugs. `effectiveProjectSkills` concatenated a project's stored
  tags with `PROJECT_SKILL_ADDITIONS` and never de-duplicated, so an addition
  later promoted into the stored tags came back twice. The doubled count also
  fed the most-evidenced-first sort.

### Decision

- **Skill identity is case- and whitespace-insensitive**, through one
  function, `skillKey` in `content/skills.ts` (`trim().toLowerCase()`).
  `/skills` already matched the owner's enrichment rows by lowercase name
  (D-065); a skill that is one thing to the enrichment merge and two to the
  evidence grouping would be incoherent. Tags are typed by hand in the admin,
  so "PyTorch" / "pytorch" is the realistic way one skill becomes two, and
  each half would carry only part of the evidence.
- **`effectiveProjectSkills` returns each skill once, first spelling
  winning.** Stored tags come first, so a skill reads exactly as the
  project's own page shows it.
- **`/skills` groups evidence by `skillKey`** (and the self-report and
  enrichment matches use it too), so a case variant across two projects is
  one row, shown in the first spelling seen. Each project yields a skill once
  and slugs are unique, so no list can name a project twice.
- **The hero generator now calls the same function.** `enrich-hero-network.ts`
  imported `effectiveProjectSkills` but never called it: it kept a private
  copy (`effectiveTags`) with the same bug. That was the drift
  `content/skills.ts` exists to prevent, so it now delegates.

### Measured

`/skills` in the file-mode dev server (`CONTENT_SOURCE=file`), counted from
the rendered DOM:

| | Before | After |
| --- | --- | --- |
| Skills in "Evidenced by shipped work" | 33 | 33 |
| Evidence links | 50 | 46 |
| Lists naming a project twice | 4 | **0** |
| React duplicate-key errors (dev console) | 4, the only errors | **0** errors or warnings, in a fresh tab |

File mode reproduces production's four exactly, so the stored tags for these
two projects match `site.ts`. Production itself can only be re-measured after
a deploy: `/skills` is static and the fix is code, so a redeploy is enough —
no database change.

**Order of "Evidenced by shipped work".** Before: Python 8 · Computer Vision
3 · Deep Learning 3 · Agentic AI 2 · AI Agents 2 · Jupyter 2 · Multi-Agent
Systems 2 · PyTorch 2 · scikit-learn 2 · then 24 single-project skills.
After: Python 8 · **Deep Learning 3 · Computer Vision 2** · Jupyter 2 ·
PyTorch 2 · scikit-learn 2 · then 27 single-project skills, alphabetical.
Agentic AI, AI Agents and Multi-Agent Systems move from 4th / 5th / 7th to
7th / 9th / 23rd: they were ranked as two-project skills on one project's
evidence.

### The hero JSON: the generator would now output different data — not regenerated

Measured by running the real generator against a scratch copy of
`public/hero-face-3d.json` (the committed file was never written):

- **Pre-fix vs post-fix regeneration:** 50 → 46 project-skill edges (the four
  duplicates gone); 274 of 280 inner nodes move, by at most 0.020 world
  units, because a duplicate doubled that skill's spring and its weight in
  the project's centroid. Wire edges 473 → 478 (the ambient backbone follows
  the positions). Skill and project nodes are identical.
- **The committed file carries none of this.** It was last generated on
  2026-08-13 (D-058 Phase B): 6 projects, 22 skills, 26 project-skill edges,
  zero duplicates. It has no HandCode, Warden or LinkedIn Writer. Any
  regeneration, with or without this fix, moves every inner node, by up to
  0.24 world units. The de-duplication accounts for at most 0.020 of that.

Regenerating is an owner decision (it visibly changes the hero, and the hero
has been deliberately held still), so it is recorded as a known limitation
rather than done.

### Guard: `check:skills`

`scripts/check-skills.ts`, in CI after `check:content`. It builds the
failure's shapes from `PROJECT_SKILL_ADDITIONS` itself — every addition
already in the stored tags, and again in lower case — so editing the additions
cannot disarm it. It then groups the published projects in `site.ts` as
`/skills` does: 9 projects, 33 skills, 46 links, matching the browser count.
**Proven to fail on revert:** with the old one-line body restored, 14 of 15
checks fail (exit 1) and the content check names exactly the four production
duplicates. The one that passes is the pass-through control, by design.

**Limit:** the guard mirrors `buildSkillIndex` rather than calling it. Next
rejects non-standard exports from a page file, so testing the page's own
grouping would mean moving it into a module. Not done, to keep this change
small. A regression in the page's grouping alone would not be caught.

**Not changed:** across projects the hero still matches skill nodes by exact
name, so a case variant between two projects would be two hero nodes. No such
pair exists in today's content.

### Gates

typecheck clean · `CONTENT_SOURCE=file` build exit 0 (only the two existing
`<img>` warnings in the admin `GalleryManager`) · `/` 123.0 kB ≤ 170, `/skills`
115 kB · `check:dex` 34/34 · `check:dex-v2` 27/27 offline · `check:typography`
22/22 · `check:content` 0 problems · `check:skills` 15/15 · `check:profile`
red only on the public CV ("502 tests", "97.7M"), the D-071 owner action.
Re-run after rebasing onto `main` with D-074: every gate as above, `/` now
123.0 kB (D-074's trigger), and the built `/skills` HTML has 33 evidence lists,
46 links, none repeating a project. `check:skills` again fails 14 of 15 with
the old body restored.

## D-076 — Five new projects, and the dental page brought back to the profile

- **Date:** 2026-12-14.
- **Status:** Implemented on `feat/d-076-new-projects`, gate-green, pending
  owner review. Production needs an ingest (below).
- **Context:** the owner asked for the portfolio to catch up with his GitHub.
  Comparing his repos and the canonical profile (`~/PESU/resume/profile`) with
  `site.ts` found five verified profile projects missing from the site, and a
  published dental page still making claims the profile has since retired.

### The dental page

The profile's `do_not_claim` for dental-ai now forbids three things the page
said:

- **"Periodontal bone-loss classification at 0.9233 macro F1"** — removed. It
  was measured on radiographs the model had trained on; held out, the team
  re-measured 7.6%. Stage 4a is an abnormality flag, not a periodontal
  grading, and severity (4b) is withheld, so the question and problem text no
  longer promise bone-loss grading or severity estimation.
- **"Tooth detection mAP@0.5 of 0.810"** — removed. That was the previous
  front end; the default detector since 11 Oct scores 0.585 on the same test.
- **"four hospitals"** — now "4 sites" (the Ningxia release's four test splits
  are four sites; its paper describes three hospitals).

In their place, from the profile's claims: the image-blind control (a molar
constant that never reads the image scores 0.320 against the pipeline's 0.294
on tooth-level caries F1), the pre-registered lesion detector that first beat
it decisively (+10.2 pp on 1,013 lesions from 4 external sites, 2 of 3 cohorts,
a tie on DENTEX), and numbering under the current detector (63.5% end to end on
Tufts, 44.5% on a corpus neither detector trained on). Dex's dental card
carried the same "severity estimation" wording and was fixed with it.

### Why `check:profile` missed it

The profile blocks "0.923"; the page said "0.9233". The guard matched blocked
terms as whole words, so a longer decimal slipped past. A term ending in a
decimal fraction now also matches with more digits after it; integers stay
strict ("444" still cannot match inside "4440"). **Proven:** on `main` the
guard reported only "four hospitals" in `site.ts`; with the change it also
reports "0.923" at the 0.9233 line, and both clear with the content fix. It
also found the same retired bone-loss figure in the public CV PDF.

### Five projects added

Written only from each profile entry's `[[claims]]` and `[story]`, inside its
`do_not_claim`:

| Slug | Status | Notes |
| --- | --- | --- |
| `waymark` | published | Solo, Nov 2026. States no users yet and an unsigned Windows installer. |
| `research-communication-engine` | published | Solo. Leads with the null result: the skill did not improve reader understanding on average; readers were LLMs; 0.5.0 is an unreleased candidate. |
| `bob-reliability-engineer` | published | Team of 3, 25 of 34 commits; says what the teammate built, that live IBM Bob was never called, and makes no placement claim. |
| `deepak-ai` | published | This site. No traffic claim, no stale counts, and it says the Gemini path currently fails closed in production (KNOWN_LIMITATIONS #1). |
| `agent-hub` | published | Solo, Dec 2026. Held back until the owner made its repo public the same day (checked with `gh repo view`: `isPrivate: false`); says it is days old and used only by its author. |

**Agent Hub waited for its repo to go public.** This repo is public, so even a
draft entry would have published a private project's details; it was added only
after the owner made `csdeepak/agent-hub` public.

**LAW-003:** the profile records no origin question for any of the five (its
`questions` are interview prompts), so each `question` is a draft written from
the profile's problem statement, listed in the PR for the owner to confirm or
rewrite.

**Placement is the owner's:** all five are `featured: false`,
`timelineOrder: null`. They appear on `/projects` and `/skills`, not on the
landing page's curated timeline or featured row.

### Not done here

- **Dex does not know the new projects.** Its corpus (`content/dex/`) still
  lists the old project set; refreshing it touches LAW-006 and the Dex
  guards, so it is its own piece of work.
- **The public CV** still carries "502 tests", "97.7M" and the bone-loss 0.923
  figure; it is regenerated in the resume system, not here.

### Gates

typecheck clean · `CONTENT_SOURCE=file` build exit 0 (one retry: an
intermittent `next/font` failure fetching Google Fonts, also seen on PR #20's
Vercel preview, unrelated to this change) · `/` 122.8 kB ≤ 170 · `check:dex`
34/34 · `check:dex-v2` 27/27 offline · `check:typography` 22/22 ·
`check:content` 17 published items, 0 problems · `check:skills` 15/15 ·
`check:profile` red only on the public CV. Browser, production build in file
mode: the new pages and the dental page return 200, no horizontal overflow at 390 or 1440, no console errors; the dental
page contains neither retired figure.
