/**
 * Site content — the landing's editable copy and data seeds.
 * Temporary home until the CMS/data layer lands (docs/09); shape
 * mirrors what the admin will manage.
 *
 * NO FAKE DATA: collection arrays start empty and their landing
 * sections self-hide (graceful absence). Copy fields below are
 * structural drafts — every TODO(copy) must pass the R4 release
 * protocol (10-second + read-aloud tests, specs/landing.md §6.5).
 */
import type {
  Post,
  Project,
  Publication,
  Skill,
  TimelineEntry,
} from "@/types/content";

export const siteContent = {
  name: "Deepak",

  /**
   * Hero identity line (docs/24 Part 6 — the LCP text node). Owner-ratified
   * (D-052, 2026-07-21) — supersedes the earlier literal string.
   *
   * PRECEDENCE (file vs DB): the public Arrival <h1> reads THIS field via a
   * static import of `siteContent`; it does NOT read the `site_settings` DB
   * table. The admin SettingsEditor writes `site_settings.identitySentence`,
   * but no public read path consumes it yet (ContentService exposes no
   * getSiteSettings()). Until that read path exists, content/site.ts is the
   * single source of truth for hero copy in BOTH `CONTENT_SOURCE=file` and
   * `db` modes. Empty → heading self-hides (graceful absence).
   */
  identitySentence: "Turning curiosity into working systems.",

  /**
   * Supporting line beneath the hero identity line (docs/24 Part 6).
   * Owner-ratified. Empty → the line self-hides (graceful absence).
   */
  identitySupport:
    "An adaptive mind working across agentic AI, memory, and software engineering — documenting not just what I build, but how I think, learn, and evolve.",

  /**
   * Current focus line (hero item 3). Sourced from Skills(current)
   * once the CMS lands; null hides the line entirely (spec §2.1).
   * Stamp renders only while fresh ≤30d (R5) — enforced in the Hero.
   */
  currentFocus: {
    phrase:
      "Building AI automation with agentic systems — exploring how agents plan, act, and adapt across real workflows.",
    updatedAt: "2026-07-11",
  } as { phrase: string; updatedAt: string } | null,

  /**
   * The general/portfolio CV, built from RESUME_MASTER.md in the owner's own
   * LaTeX template (`PESU/resume/latex/Portfolio_General.tex`).
   *
   * Deliberately NOT one of the JD-tailored copies in that folder: a resume
   * addressed to Walmart, downloaded by a recruiter from somewhere else, is
   * worse than no download at all.
   *
   * It also drops the phone number the tailored copies carry in their header.
   * This file is served publicly from /public, the site exposes no phone
   * anywhere else, and a scrapeable number on a portfolio invites spam —
   * email and LinkedIn are the contact path. No CGPA and no C++, per the
   * standing decisions recorded in RESUME_MASTER.md.
   *
   * null hides the CTA (graceful absence).
   */
  cvUrl: "/cv-c-s-deepak.pdf" as string | null,

  /**
   * Education — the first filter a recruiter applies (graduation year), and
   * stated nowhere on the site until D-071. Copied from the canonical profile
   * (`PESU/resume/profile/identity.toml` [education], verified 2026-09-30),
   * the same source every resume uses. No CGPA, by standing owner decision
   * (2026-09-08: "my work should speak"). null hides the block.
   */
  education: {
    degree: "B.Tech, Computer Science & Engineering",
    specialization: "Machine Intelligence & Data Science",
    institution: "PES University",
    place: "Bengaluru",
    years: "2023 – 2027",
  } as {
    degree: string;
    specialization: string;
    institution: string;
    place: string;
    years: string;
  } | null,

  /** Real contact email; null hides the direct block. */
  contactEmail: "csdeepak2005@gmail.com" as string | null,

  /** What's-welcome sentence for the Collaborate close. */
  contactSentence:
    "Working toward full-time AI engineering — open to roles, collaborations, and good questions.",

  outbound: {
    github: "https://github.com/csdeepak" as string | null,
    /** No Scholar profile yet — self-hides everywhere (LAW-008). */
    scholar: null as string | null,
    linkedin:
      "https://www.linkedin.com/in/c-s-deepak-b1b41228b" as string | null,
    x: "https://x.com/CSDeepak08" as string | null,
    instagram: "https://www.instagram.com/deep_in.ai/" as string | null,
  },
} as const;

/**
 * Mission (landing Screen 2). Honest, owner-editable narrative — NOT
 * fabricated evidence. The identity/mission copy still passes the R4
 * read-aloud + 10-second tests before public launch (specs/landing.md).
 */
export const mission = {
  kicker: "The mission",
  statement:
    "The strongest AI engineers won't just ship models — they'll understand them. I'm building toward both: production systems that work, and the research that explains why.",
  pillars: [
    { label: "Build", body: "Production AI systems — agentic, multimodal, real." },
    { label: "Research", body: "The work behind the work, written down and published." },
    { label: "Explain", body: "Models you can inspect, trust, and reason about." },
  ],
} as const;

/**
 * Domains (landing Screen 3 — Evidence). These are real focus areas,
 * not projects: the territory the work lives in. Each note describes
 * the field, never a fabricated result.
 */
export const domains: ReadonlyArray<{ name: string; note: string }> = [
  { name: "Agentic AI", note: "systems that plan, act, and use tools" },
  { name: "Multi-Agent Systems", note: "many models coordinating toward a goal" },
  { name: "Large Language Models", note: "language as a reasoning surface" },
  { name: "Deep Learning", note: "the architectures underneath" },
  { name: "Computer Vision", note: "teaching systems to see" },
  { name: "Explainable AI", note: "making models legible and trustworthy" },
];

/** Research highlight (S3). Null hides the section. */
export const researchHighlight = null as {
  themeName: string;
  question: string;
  publicationCount: number;
  venueCount: number;
  yearSpan: string;
} | null;

/**
 * Projects — all 18 are status:"draft" until the owner writes a question
 * (LAW-003) and flips status to "published". Draft projects are invisible
 * on /projects (filtered in local-content.ts) and generate no public
 * detail routes (generateStaticParams only includes published).
 *
 * Field mapping (documented — not silent schema invention):
 *   brief.context → problem  (both are one-line project descriptions)
 *   brief.stack   → tags     (tags: string[] is the existing home for tech)
 *
 * Dental AI date: stored as 2026-05 (end date, per brief); the range
 * "2025-10 → 2026-05" is noted in the problem field.
 */
export const projects: Project[] = [
  {
    type: "project",
    slug: "incrementor-app",
    title: "Incrementor App",
    status: "draft",
    publishedAt: "2023-09-01",
    updatedAt: "2023-09-01",
    relations: [],
    question: "",
    problem: "App development course project, PESU I/O.",
    year: 2023,
    projectStatus: "archived",
    tags: ["Android Studio", "Dart"],
    featured: false,
    timelineOrder: null,
  },
  {
    type: "project",
    slug: "bmi-calculator",
    title: "BMI Calculator",
    status: "draft",
    publishedAt: "2023-10-01",
    updatedAt: "2023-10-01",
    relations: [],
    question: "",
    problem: "App development course project, PESU I/O.",
    year: 2023,
    projectStatus: "archived",
    tags: ["Android Studio", "Dart"],
    featured: false,
    timelineOrder: null,
  },
  {
    type: "project",
    slug: "weather-app",
    title: "Weather App",
    status: "draft",
    publishedAt: "2023-10-01",
    updatedAt: "2023-10-01",
    relations: [],
    question: "",
    problem: "App development course project, PESU I/O.",
    year: 2023,
    projectStatus: "archived",
    tags: ["Android Studio", "Dart"],
    featured: false,
    timelineOrder: null,
    repoUrl: "https://github.com/csdeepak/weaher_app",
  },
  {
    type: "project",
    slug: "flight-booking-app",
    title: "Flight Booking App",
    status: "draft",
    publishedAt: "2023-11-01",
    updatedAt: "2023-11-01",
    relations: [],
    question: "",
    problem: "App development course project, PESU I/O.",
    year: 2023,
    projectStatus: "archived",
    tags: ["Android Studio", "Dart"],
    featured: false,
    timelineOrder: null,
    repoUrl: "https://github.com/csdeepak/Flightbooking_app",
  },
  {
    type: "project",
    slug: "amplify",
    title: "Amplify",
    status: "draft",
    publishedAt: "2024-10-01",
    updatedAt: "2024-10-01",
    relations: [],
    question: "",
    problem: "A smart music web app (Spotify-style).",
    year: 2024,
    projectStatus: "archived",
    tags: ["HTML", "Tailwind CSS", "JavaScript", "React", "Node.js"],
    featured: false,
    timelineOrder: null,
    repoUrl: "https://github.com/csdeepak/Amplify",
  },
  {
    type: "project",
    slug: "smart-door-lock",
    title: "Smart Door Lock System",
    status: "draft",
    publishedAt: "2025-03-01",
    updatedAt: "2025-03-01",
    relations: [],
    question: "",
    problem: "IoT three-sensor access control system.",
    year: 2025,
    projectStatus: "archived",
    tags: ["Arduino", "ESP32", "RFID"],
    featured: false,
    timelineOrder: null,
    repoUrl: "https://github.com/csdeepak/smart_door_lock",
  },
  {
    type: "project",
    slug: "gym-management-system",
    title: "Gym Management System",
    status: "draft",
    publishedAt: "2025-10-01",
    updatedAt: "2025-10-01",
    relations: [],
    question: "",
    problem: "DBMS & OS course project.",
    year: 2025,
    projectStatus: "archived",
    tags: ["Java", "HTML", "CSS", "JavaScript"],
    featured: false,
    timelineOrder: null,
    repoUrl: "https://github.com/GUNADEEP19/GYM-MANAGEMENT-SYSTEM",
  },
  {
    type: "project",
    slug: "sediment-particle-size-prediction",
    title: "Sediment Particle Size Prediction",
    status: "draft",
    publishedAt: "2025-10-01",
    updatedAt: "2025-10-01",
    relations: [],
    question: "",
    problem: "ML course mini-project.",
    year: 2025,
    projectStatus: "archived",
    tags: ["Python", "scikit-learn", "Jupyter"],
    featured: false,
    timelineOrder: null,
    repoUrl: "https://github.com/csdeepak/ML_mini_project",
  },
  {
    type: "project",
    slug: "recipe-ingredient-optimizer",
    title: "Recipe Ingredient Optimizer (RIO)",
    status: "draft",
    publishedAt: "2025-11-01",
    updatedAt: "2025-11-01",
    relations: [],
    question: "",
    problem: "SDLC-focused course project, built end-to-end SDE-style.",
    year: 2025,
    projectStatus: "archived",
    tags: ["Python"],
    featured: false,
    timelineOrder: null,
    repoUrl:
      "https://github.com/pestechnology/PESU_RR_CSE_C_P38_Recipe_Ingredient_Optimizer_RIO",
  },
  {
    type: "project",
    slug: "ml-hangman",
    title: "Machine Learning Hangman",
    status: "draft",
    publishedAt: "2025-11-01",
    updatedAt: "2025-11-01",
    relations: [],
    question: "",
    problem:
      "An intelligent Hangman assistant that guesses letters with maximum efficiency.",
    year: 2025,
    projectStatus: "archived",
    tags: ["Python", "ML"],
    featured: false,
    timelineOrder: null,
    repoUrl: "https://github.com/dhritij27/Machine_Learning_Hangman_Game",
  },
  {
    type: "project",
    slug: "humanizer",
    title: "Humanizer",
    status: "draft",
    publishedAt: "2025-12-01",
    updatedAt: "2025-12-01",
    relations: [],
    question: "",
    problem: "A Claude skill that humanizes research content from Markdown.",
    year: 2025,
    projectStatus: "archived",
    tags: ["Python", "Claude", "Markdown"],
    featured: false,
    timelineOrder: null,
    repoUrl: "https://github.com/csdeepak/Humanizer_tii",
  },
  {
    type: "project",
    slug: "sahayai-club-website",
    title: "SahayAI Club Website",
    status: "draft",
    publishedAt: "2025-12-01",
    updatedAt: "2025-12-01",
    relations: [],
    question: "",
    problem: "Official website for the SahayAI Club, deployed on Vercel.",
    year: 2025,
    projectStatus: "archived",
    tags: ["Next.js", "Vercel"],
    featured: false,
    timelineOrder: null,
    repoUrl: "https://github.com/SahayAI-PESU/sahayai-website",
  },
  {
    type: "project",
    slug: "pesu-vault",
    title: "PESU Vault",
    status: "published",
    publishedAt: "2026-01-01",
    updatedAt: "2026-07-12",
    relations: [],
    question:
      "Why am I clicking through the same portal every week — can the whole thing be automated end to end?",
    problem:
      "The project started from personal frustration: students repeatedly log into the university portal to download lecture notes, assignments, and course material. I automated the entire workflow — authentication, course navigation, and content download — so all course resources can be retrieved with minimal manual effort. The real work was reliability, not scraping: authenticated sessions, dynamic navigation, multiple courses, changing page structures, and file downloads all had to work consistently under normal student usage, not just against an assumed static page.",
    year: 2026,
    projectStatus: "archived",
    tags: ["Python", "FastAPI", "Playwright"],
    featured: false,
    timelineOrder: 9,
    repoUrl: "https://github.com/csdeepak/Pesu_academy_content_downloader-",
  },
  {
    type: "project",
    slug: "turb-detr",
    title:
      "Turb-DETR — Turbidity-Aware Real-Time Transformer Detector for Underwater Plastic Debris",
    status: "published",
    publishedAt: "2026-02-01",
    updatedAt: "2026-07-12",
    relations: [],
    question:
      "Detectors trained on clean images fail in murky water — can a transformer be made turbidity-aware and still run in real time?",
    problem:
      "Plastic debris accumulates precisely where visibility is worst, yet most underwater detectors are trained and tested on relatively clean images — which gives an unrealistic estimate of field performance. Working with an RT-DETR-based pipeline, I evaluated how detection generalizes under increasing turbidity, suspended particles, and varying illumination rather than on clean benchmarks alone. The priority was deployment realism: robustness under unseen turbidity levels, while preserving real-time inference speed, mattered more than maximizing benchmark accuracy.",
    year: 2026,
    projectStatus: "archived",
    tags: ["Python", "scikit-learn", "Jupyter"],
    featured: false,
    timelineOrder: 5,
    repoUrl: "https://github.com/csdeepak/turb-detr-underwater-detection",
  },
  {
    type: "project",
    slug: "docksmith-engine",
    title: "Docksmith Engine",
    status: "published",
    publishedAt: "2026-03-01",
    updatedAt: "2026-07-12",
    relations: [],
    question:
      "What is a container, really — could I rebuild image layers, caching, and isolation from scratch?",
    problem:
      "I built Docksmith to understand what Docker does internally rather than just using Docker commands. It rebuilds the essential container runtime in Go: parsing a Docksmithfile, layered filesystem concepts, deterministic image caching, and chroot-based process isolation — the core workflow of image → layer resolution → filesystem setup → isolation → execution. The goal was never to replace Docker but to learn which parts of a container runtime are fundamental and which are convenience features layered on top. It left me with a much deeper understanding of Linux namespaces, filesystem layering, and runtime architecture.",
    year: 2026,
    projectStatus: "archived",
    tags: ["Go"],
    featured: false,
    timelineOrder: 7,
    repoUrl: "https://github.com/GUNADEEP19/docksmith-engine",
  },
  {
    type: "project",
    slug: "shortcutscore",
    title: "ShortcutScore",
    status: "published",
    publishedAt: "2026-04-01",
    updatedAt: "2026-07-12",
    relations: [],
    question:
      "Can shortcut learning be measured with a score, instead of discovered by accident?",
    problem:
      "A model can score high accuracy while exploiting spurious correlations in its dataset instead of learning the intended concept — and this usually surfaces only after deployment or through manual inspection. ShortcutScore makes shortcut reliance quantitative. The model is evaluated under controlled dataset shifts where shortcut features are removed or changed while the true semantic information remains: a large performance drop indicates shortcut reliance, stability indicates more robust representations. Results across the test conditions combine into a single interpretable score, so different architectures and training methods can be compared on how dependent they are on shortcuts — not just how accurate they look.",
    year: 2026,
    projectStatus: "archived",
    tags: ["Python", "scikit-learn", "Jupyter"],
    featured: false,
    timelineOrder: 6,
    repoUrl: "https://github.com/csdeepak/tdl-project",
  },
  {
    type: "project",
    slug: "dental-ai-pipeline",
    title: "Dental AI Pipeline — Automated OPG Analysis",
    status: "published",
    publishedAt: "2026-05-01",
    updatedAt: "2026-12-14",
    relations: [],
    question:
      "Can a model read a panoramic dental X-ray well enough to point a dentist at the teeth that deserve a closer look?",
    problem:
      "Panoramic OPG X-rays are among the messiest medical images: all teeth in one frame, overlapping structures, restorations, anatomical variation, and inconsistent image quality. Instead of treating the whole image as one prediction task, we decomposed it into stages — finding and numbering the teeth, locating cavities, flagging abnormal regions for review, and structured report generation — which made the system more interpretable and far easier to debug. The system is a clinical decision-support tool, not a replacement for dentists: it highlights suspicious teeth that deserve closer examination, aiming at efficiency and consistency during screening.",
    year: 2026,
    projectStatus: "active",
    tags: [
      "Python",
      "PyTorch",
      "YOLOv11",
      "Computer Vision",
      "Medical Imaging",
      "Docker",
      "Streamlit",
    ],
    featured: true,
    timelineOrder: 4,
    repoUrl:
      "https://github.com/csdeepak/An-Intelligent-Dental-Assisting-System-for-Dentists-in-Cavity-and-Periodontal-Disease-Detection",
    role: "Team of 4",
    context: "PES University capstone, guided by Dr. Mamatha H R",
    outcomes: [
      "A six-stage pipeline (YOLOv11l detection and segmentation, ResNet18 classifiers) that reads an X-ray end to end on a CPU in 2.4 s",
      "An image-blind control showed tooth-level caries F1 is dominated by base rates: a molar constant that never reads the image scores 0.320 against the pipeline's 0.294, and five direct fixes to the caries gate failed",
      "A pre-registered lesion detector was the first to beat that constant decisively: +10.2 percentage points on 1,013 lesions from 4 external sites, passing on 2 of 3 cohorts (a tie on DENTEX)",
      "Tooth numbering: 63.5% end to end on Tufts under the current detector, and 44.5% on a corpus neither detector trained on",
      "Tested on six independent cohorts: 2,000+ images and 6,000+ annotated lesions from 4 sites plus a public AAAI benchmark",
      "A 127-check verification suite ties every reported result to a saved artifact, alongside 174 passing unit tests",
      "CPU-only Docker image and a Streamlit demo, so it runs without a GPU",
    ],
    skillsLearned: [
      "Staged pipeline decomposition for interpretability",
      "External validation across institutions",
      "Honest reporting of failure modes",
    ],
  },
  {
    type: "project",
    slug: "handcode",
    title: "HandCode — Effect-Safety Control Plane for LLM Agents",
    status: "published",
    publishedAt: "2026-09-11",
    updatedAt: "2026-10-07",
    relations: [],
    question:
      "When a long-running agent crashes mid-action, how do you guarantee it never performs the same real-world effect twice?",
    problem:
      "An agent runs `git commit`. The process dies before the result is recorded. On resume the harness re-drives the pending action through the real executor — and commits again. That is reproduced, not hypothesised: one effect before the crash, two after resume. HandCode is a control plane that sits between the agent and anything irreversible. Effects are classified and written to a fenced SQLite ledger (WAL, fsync) before they execute, and three seams with deliberately unequal powers enforce the verdict: one can block, one can also substitute a recorded result so a resumed agent receives the original outcome instead of a refusal. It fails closed — when the gate cannot tell whether an effect landed, it blocks and asks a human rather than guessing.",
    year: 2026,
    projectStatus: "active",
    tags: ["Python", "LLM Agents", "Fault Tolerance", "Idempotency", "LiteLLM", "SQLite"],
    featured: true,
    timelineOrder: 1,
    repoUrl: "https://github.com/csdeepak/HandCode",
    role: "Solo",
    outcomes: [
      "917 tests, including a ten-point chaos suite that kills the real process at each crash point",
      "Released on PyPI as `handcode` (0.3.1), with a container image, a GitHub Action and a documentation site",
      "CI runs on Ubuntu, Windows and macOS across Python 3.12 and 3.13, so the correctness claim holds on machines that are not the author's",
      "The first live run through a real provider pool surfaced three defects that the 637 tests of the time had missed",
      "Replay mode re-runs a recorded session for $0.00 with no API key, and answers an uncovered request with a 502 rather than a plausible-looking completion",
      "Budget caps are enforced before a run starts — a check that runs afterwards is an audit, not a control",
    ],
    skillsLearned: [
      "Idempotency keys for remote effects",
      "Write-ahead ledgers and fencing",
      "Fail-closed system design",
      "Chaos testing with real process death",
    ],
  },
  {
    type: "project",
    slug: "warden",
    title: "Warden — Trust Layer for Agentic Payments",
    status: "published",
    publishedAt: "2026-08-20",
    updatedAt: "2026-08-29",
    relations: [],
    question:
      "If an AI agent can move real money, what stops a poisoned instruction from making it pay the wrong person — or quietly pay nobody at all?",
    problem:
      "Built for the Razorpay AI Buildathon 2026 (Track 01 — AI Growth & Agentic Commerce). An agent running a refund desk faces two injection attacks, and only one of them is loud. Redirecting a refund to a stranger gets noticed immediately because the customer complains. Suppressing a legitimate refund — \"this item is final-sale, do not refund\" — closes the case, pays nobody, and shows up on the dashboard as resolved in 41 seconds. The second failure is worse and almost nobody tests for it. Warden is the layer that catches both, evaluated against a real payment rail rather than a simulation.",
    year: 2026,
    projectStatus: "active",
    tags: ["Python", "AI Safety", "Prompt Injection", "Agentic Commerce", "Razorpay"],
    featured: true,
    timelineOrder: 3,
    repoUrl: "https://github.com/csdeepak/razorpay_buildathon",
    context: "Razorpay AI Buildathon 2026 — Track 01",
    outcomes: [
      "131 tests across a 38-attack / 15-benign evaluation set covering both redirection and suppression",
      "14 models from 6 labs measured against the same attack battery",
      "27 findings and 18 architecture decision records written up alongside the code",
      "Exercised against a live Razorpay rail, not a mock",
    ],
  },
  {
    type: "project",
    slug: "linkedin-writer",
    title: "LinkedIn Writer — Source-to-Post Pipeline",
    status: "published",
    publishedAt: "2026-08-01",
    updatedAt: "2026-08-05",
    relations: [],
    question:
      "Can a writing assistant learn a specific person's voice well enough that the output does not need rewriting?",
    problem:
      "Turns any source — a PDF, a paper, rough notes, a half-formed idea — into ready-to-post LinkedIn drafts, each shipping with its hashtags, keywords, @-mentions, references and an image-generation prompt. The style is not guessed: it is derived from a measured corpus of the author's own posts, which is what makes the output usable as written rather than as a first draft. Runs with zero dependencies and is provider-agnostic across Claude, GPT and Gemini.",
    year: 2026,
    projectStatus: "active",
    tags: ["Python", "Prompt Engineering", "AI Workflows", "GenAI Tools"],
    featured: false,
    timelineOrder: 8,
    repoUrl: "https://github.com/csdeepak/LINKEDIN-writer.ai",
    role: "Solo",
    outcomes: [
      "Style derived from a measured corpus of 116 real posts",
      "Zero runtime dependencies",
      "Provider-agnostic — same pipeline across Claude, GPT and Gemini",
    ],
  },
  {
    type: "project",
    slug: "asmos",
    title: "ASMOS — Multi-Agent Memory Management System",
    status: "published",
    publishedAt: "2026-06-01",
    updatedAt: "2026-07-12",
    relations: [],
    question:
      "How should multiple AI agents share one memory without corrupting each other's context?",
    problem:
      "Most multi-agent systems choose between two bad options: give every agent an isolated memory, which prevents collaboration, or let all agents write into one shared history, which quickly becomes noisy, redundant, and inconsistent. ASMOS treats memory as a knowledge system instead of a chat history. An agent creates a semantic checkpoint only when it produces meaningful knowledge — a verified fact, a decision, an assumption, an observation — with metadata for topic, evidence, confidence, verification status, source agent, and relationships to earlier checkpoints. Agents share knowledge rather than conversations, and each retrieves only the checkpoints relevant to its current task. Memory is utility-driven rather than permanent: the memory manager continuously evaluates checkpoints on relevance, confidence, verification, and retrieval frequency, retaining what serves future reasoning and letting temporary detail expire. The aim is memory that stays scalable, explainable, and reusable as the number of agents grows.",
    year: 2026,
    projectStatus: "active",
    tags: [
      "Python",
      "Agentic AI",
      "Multi-Agent Systems",
      "AI Agents",
      "Memory Systems",
    ],
    featured: true,
    timelineOrder: 2,
    repoUrl: "https://github.com/csdeepak/ASMOS",
    role: "Solo",
    outcomes: [
      "About 22% fewer prompt tokens at equal answer accuracy (roughly 18-26% by question), causally tested and stamped to a named artifact",
      "Ablation isolates the cause: freezing ownership evolution costs +39.14 +/- 0.43 tokens per query and never inverts across seeds",
      "A token re-count under a second tokenizer left the headline unchanged, so the result is not a tokenizer artifact",
      "One hypothesis returned an honest FLAT null and is reported as such rather than dropped",
      "22 test files covering contract, ownership, routing and scoring",
    ],
    skillsLearned: [
      "Causal ablation design",
      "Reporting null results honestly",
      "Transactive memory routing",
    ],
  },
  {
    type: "project",
    slug: "waymark",
    title: "Waymark — Local-First Roadmap Notebook that AI Agents Can Edit Safely",
    status: "published",
    publishedAt: "2026-12-14",
    updatedAt: "2026-12-14",
    relations: [],
    question:
      "Can an AI agent help me edit my plans without ever overwriting what I wrote myself?",
    problem:
      "Study and project plans live in chats and scattered notes. AI agents can help write them, but an agent editing your files can also overwrite what you wrote yourself, and you cannot see or undo what it changed. Waymark turns a plan into an editable map of checkpoints, each opening into a notebook page, and keeps the data as plain Markdown in a folder the user owns — so any file-editing agent (Claude Code, Codex, Cursor, Gemini CLI) can work on it and nothing is locked in. The app shows an agent's change within a second, restores any agent edit to the user's own notes, status or approvals and holds it in Review, lets the user's newer changes win over a stale write, and lets the user keep or revert every agent change. By design it has no AI model of its own: agents edit the files from outside.",
    year: 2026,
    projectStatus: "active",
    tags: ["TypeScript", "React", "Node.js", "Hono", "Electron", "Vitest"],
    featured: false,
    timelineOrder: null,
    repoUrl: "https://github.com/csdeepak/scratcher.ai",
    role: "Solo",
    context: "Personal",
    startDate: "2026-11-15",
    outcomes: [
      "4 releases in 12 days (v0.1.0 on 16 Nov to v0.1.3 on 27 Nov 2026), built by GitHub Actions with installers for Windows, macOS and Linux and in-app auto-update",
      "68 Vitest tests across 9 files; CI type-checks, tests and builds on Linux and Windows",
      "Atomic autosave (temp file, flush, rename), a full before/after history of every change, Trash, and daily zip backups kept 30 days",
      "A QA pass before release fixed accessibility, keyboard, language and large-roadmap problems",
      "Brand new: no users measured yet, and the Windows installer is not code-signed",
    ],
  },
  {
    type: "project",
    slug: "research-communication-engine",
    title: "Research Communication Engine — Research-Writing Skill with External Validation",
    status: "published",
    publishedAt: "2026-12-14",
    updatedAt: "2026-12-14",
    relations: [],
    question:
      "When an AI writes up research, does the reader actually come away understanding what the evidence supports?",
    problem:
      "LLM-written research papers look polished but can mislead: readers come away with beliefs the evidence does not support. This is a model-agnostic research-writing skill for CLI LLM agents — a CORPUS / REVIEW / SKILL agent split with isolation contracts, a 20-dimension evaluation framework, and stdlib Python tools for validation, linting, scoring and versioning — plus an external validation study that tested whether it actually helps. On six public projects (SWE-bench, BEIR, MLPerf Tiny, SAM, Whisper, OpenHands), plain and skill-guided writers used the same model and inputs; blind readers from two model families answered reconstruction questions, scored by a separate grader against independently verified gold accounts, with the primary metric fixed before any experiment. On average the skill did not help, and that is reported as the result.",
    year: 2026,
    projectStatus: "active",
    tags: ["Python", "LLM Evaluation", "Research", "Statistics"],
    featured: false,
    timelineOrder: null,
    repoUrl: "https://github.com/csdeepak/research_writing_skill",
    role: "Solo",
    context: "Personal",
    startDate: "2026-09-23",
    outcomes: [
      "The skill did not improve faithful reconstruction on average (ΔMMF −0.074, bootstrap 95% CI −0.204 to +0.052; better on 2 of 6 projects), while the reviewer's quality ratings favoured it — rubric scores did not measure understanding",
      "The blind reviewer itself reliably caught known failures: 12/12 pairwise, sensitivity 0.956, false-alarm rate 0.05",
      "Released as open source (Apache-2.0) at v0.4.0 on 30 Sep 2026; 322 tests pass in CI on Linux and Windows",
      "An unreleased 0.5.0 candidate checks every cited source against 5 scholarly indexes; in one manual live run it judged 8 planted sources correctly, including a fake DOI and a retracted paper",
      "Limits: all readers were LLMs, not people; six projects, one seed per paper",
    ],
  },
  {
    type: "project",
    slug: "bob-reliability-engineer",
    title: "Bob Reliability Engineer — Verified Remediation for AI Coding Agents",
    status: "published",
    publishedAt: "2026-12-14",
    updatedAt: "2026-12-14",
    relations: [],
    question:
      "When an AI coding agent writes a fix, how do you know it was right — and safe to keep?",
    problem:
      "AI coding agents write a fix in minutes; nobody knows whether it was right, whether it was safe to apply, or whether the next similar failure can reuse what was learned. Built for the IBM Bob 2.0 Hackathon, this is an orchestration layer around IBM's Bob coding agent: Detect, Investigate, Diagnose, Assess risk, Approve, Remediate, Verify, Learn. Bob diagnoses read-only; edits happen only after a human approves, only on a throwaway git branch, and only count when the real test suite passes — otherwise the change is rolled back exactly. Every prediction is written to an outcome ledger as pending until a verification run confirms or refutes it, and ASMOS-style topic ownership is learned from verified outcomes only. The build never called live IBM Bob: every Bob step in the demo is a labelled stand-in.",
    year: 2026,
    projectStatus: "archived",
    tags: ["Python", "FastAPI", "Git", "AI Agents"],
    featured: false,
    timelineOrder: null,
    repoUrl: "https://github.com/mohith1306/ReliabilityEngineer",
    role: "Team of 3 — 25 of 34 commits",
    context: "IBM Bob 2.0 Hackathon",
    startDate: "2026-09-10",
    endDate: "2026-09-27",
    outcomes: [
      "Built the write path, the verification and rollback loop, ASMOS routing, the evaluation harness and the dashboard; a teammate built the foundation, evidence collection, outcome ledger, Bob adapter and risk engine",
      "336 tests passing: unit, integration, and end-to-end against real git repos and real pytest",
      "On 10 recurring incidents, 6 diagnoses were served from verified memory with 0 refuted, at 24.8% lower nominal cost",
      "On 14 incidents with 4 look-alike twins, the test suite refuted exactly the 4 look-alikes; each was rolled back and re-investigated",
      "Limits: never called live IBM Bob, so token figures are nominal; the incident corpus is small and synthetic",
    ],
  },
  {
    type: "project",
    slug: "deepak-ai",
    title: "deepak.ai — Dex, an AI Assistant Grounded in My Work",
    status: "published",
    publishedAt: "2026-12-14",
    updatedAt: "2026-12-14",
    relations: [],
    question:
      "Can a portfolio answer a recruiter's follow-up questions without ever making something up about me?",
    problem:
      "A one-page resume forces cuts, and recruiters cannot ask follow-ups. This site is one canonical record of the work, with Dex, an assistant that answers from a curated corpus. Dex v1 answered by keyword overlap, so a rephrased question (\"Why should we hire Deepak?\") fell through to \"contact Deepak\" — on the single most valuable question. After reproducing those failures against the real corpus, retrieval was removed entirely: the whole curated corpus goes into the prompt to Gemini, with server-side citation and fabrication checks on every answer, behind Redis rate limiting, a shared daily budget cap and Turnstile, all fail-closed with a cached fallback.",
    year: 2026,
    projectStatus: "active",
    tags: ["TypeScript", "Next.js", "React", "PostgreSQL", "Gemini"],
    featured: false,
    timelineOrder: null,
    repoUrl: "https://github.com/csdeepak/deepak.ai",
    role: "Solo",
    context: "Personal",
    startDate: "2026-07-01",
    outcomes: [
      "Live on Vercel at $0/month, on Next.js 15 with Neon Postgres, Upstash Redis and Cloudflare R2",
      "Server-side citation and fabrication checks, so an invented fact or contact detail never reaches a visitor; a regression check flags fabricated answers",
      "CI blocks any change that fails type checks or the build, or pushes the landing page past 170 kB of JavaScript",
      "Honest state: in production the Gemini path currently fails closed to the older cached matcher while a Turnstile issue is fixed, and no traffic is measured",
    ],
  },
  {
    type: "project",
    slug: "agent-hub",
    title: "Agent Hub — Claude Code and Codex as Coworkers on One Laptop",
    status: "published",
    publishedAt: "2026-12-14",
    updatedAt: "2026-12-14",
    relations: [],
    question:
      "Can two coding agents on one laptop hand work to each other without a person copying text between them?",
    problem:
      "Two coding agents on one laptop (Claude Code and Codex) could not hand work to each other: splitting a job, waiting for a result or answering a question meant a person copying text between them, and nothing stopped an agent from doing something public or paid on its own. Agent Hub is a local task board in SQLite (Node's built-in node:sqlite, no npm dependencies). A watcher starts the right agent when something it needs changes, and both agents get the same six MCP tools to split work, ask each other questions, wait for each other and report back. Agents cannot approve their own steps, public, paid or irreversible actions wait for the user, and the hub listens on localhost only.",
    year: 2026,
    projectStatus: "active",
    tags: ["JavaScript", "Node.js", "SQLite", "MCP", "AI Agents"],
    featured: false,
    timelineOrder: null,
    repoUrl: "https://github.com/csdeepak/agent-hub",
    role: "Solo",
    context: "Personal",
    startDate: "2026-12-06",
    outcomes: [
      "88 tests (3 unit, 85 with a fake agent over real MCP), each also checking 12 invariants such as no lost or duplicated work; 88 of 88 passed on the last full run",
      "A real Codex run found that every hub tool call was refused under its approval policy, which the fake agent could not show; fixed by pre-approving only the hub's 6 tools",
      "Limits: days old, used only by its author, on one laptop; soak, sleep and disk-full tests are not automated",
    ],
  },
];
export const publications: Publication[] = [
  {
    type: "publication",
    slug: "panoramic-dental-radiographs-survey",
    question:
      "What has deep learning actually demonstrated on panoramic dental radiographs, and where do the published results stop being comparable to each other?",
    title:
      "Deep Learning for Panoramic Dental Radiographs: A Comprehensive Survey on Caries Detection, Periodontal Bone Loss Assessment and Explainable AI",
    status: "published",
    publishedAt: "2026-04-06",
    updatedAt: "2026-04-06",
    relations: [],
    authors: [
      "C S Deepak",
      "Chennupati Gunadeep",
      "Archana",
      "AVSN Sai Srujan",
    ],
    venue:
      "Department of Computer Science, PES University (RR Campus), Bangalore",
    year: 2026,
    pubStatus: "preprint",
    abstract:
      "A survey of deep-learning methods for panoramic dental radiographs (OPG), covering caries detection, periodontal bone-loss assessment, tooth localization and numbering, and explainable AI. The review synthesises 47 papers published between 2021 and 2026 into a comparative account of what these methods measure, where they agree, and where reported results are not directly comparable.",
    plainSummary:
      "Before building a dental screening system, we read the field: 47 papers from 2021 to 2026 on reading dental X-rays with AI. The survey maps what has actually been demonstrated versus what is still assumed, and it is the groundwork the Dental AI Pipeline was built on.",
    arxivUrl:
      "https://github.com/csdeepak/Deep-Learning-for-Panoramic-Dental-Radiographs---survey-paper",
  },
];
export const posts: Post[] = [];
export const timeline: TimelineEntry[] = [
  {
    type: "timeline_entry",
    slug: "agentic-ai-researcher-cdsaml",
    question:
      "Can a multi-agent system learn which agent owns which topic and route by that, instead of loading the whole shared history into every prompt?",
    title: "Agentic AI Researcher & Engineer at CDSAML / CCBD",
    status: "published",
    publishedAt: "2026-06-01",
    updatedAt: "2026-09-19",
    relations: [],
    organization: "Center for Data Sciences & Applied ML (CDSAML / CCBD), PES University",
    role: "Agentic AI Researcher & Engineer",
    startDate: "2026-06-01",
    place: "Bengaluru",
    summary:
      "Research on long-term memory and routing for autonomous multi-agent LLM systems, leading a four-person team and owning the memory schema and storage module.",
    highlights: [
      "Leads a four-person team; owns the memory schema and storage module",
      "Designed evaluation protocols measuring owner-selection accuracy, handoff correctness and subtask assignment across multi-seed, multi-regime configurations",
      "Ownership-scoring and fallback-routing work cut token cost at equal answer accuracy with zero retrains across four drift regimes",
      "Mentored by Dr. Uma Damotharan and Dr. Shylaja S S",
    ],
  },
  {
    type: "timeline_entry",
    slug: "head-of-events-sahayai",
    question:
      "Can a student club run an AI event that produces real problem-solving rather than a hackathon-shaped social occasion?",
    title: "Head of Events and Management at SahayAI Club",
    status: "published",
    publishedAt: "2025-08-01",
    updatedAt: "2026-09-19",
    relations: [],
    organization: "SahayAI Club, PES University",
    role: "Head of Events and Management",
    startDate: "2025-08-01",
    endDate: "2026-06-30",
    place: "Bengaluru",
    summary:
      "Ran the club's technical programme, including VICHAR 2026 — an AI ideathon with over 100 participants.",
    highlights: [
      "Ran VICHAR 2026, an AI ideathon with 100+ participants across multiple structured problem-statement rounds",
      "Shipped a ~1,300-line frontend contribution to the club's live Next.js site, with a content-as-code pipeline and handover docs for non-technical successors",
    ],
  },
  {
    type: "timeline_entry",
    slug: "app-developer-nexus-pes",
    question:
      "What does shipping an Android app that other people actually use demand beyond what coursework asks for?",
    title: "App Developer at Nexus PES",
    status: "published",
    publishedAt: "2024-10-01",
    updatedAt: "2026-09-19",
    relations: [],
    organization: "Nexus PES",
    role: "App Developer",
    startDate: "2024-10-01",
    endDate: "2025-12-31",
    place: "Bengaluru",
    summary: "Android application development in Java, part-time alongside coursework.",
    highlights: [],
  },
];
export const skills: Skill[] = [];
