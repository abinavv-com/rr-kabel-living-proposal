import type { ProposalContent, Provenance } from "@/content/types";

// Every editable word of the proposal lives in this file. Components render it; they never
// hardcode proposal copy. Public claims carry a source link. Anything we projected, modelled
// or imagined is labelled "Illustrative". Anything that is our judgement is "HMC point of view".

const ILLUSTRATIVE: Provenance = { kind: "illustrative", label: "Illustrative" };
const HMC: Provenance = { kind: "proposal", label: "HMC point of view" };

const SOURCE = {
  investors: {
    kind: "public",
    label: "RR Kabel investor disclosures",
    url: "https://www.rrkabel.com/investor/",
  },
  research: {
    kind: "public",
    label: "RR Kabel research & innovation",
    url: "https://www.rrkabel.com/research-innovation/",
  },
  certifications: {
    kind: "public",
    label: "RR Kabel certifications",
    url: "https://www.rrkabel.com/certifications/",
  },
  products: {
    kind: "public",
    label: "RR Kabel product range",
    url: "https://www.rrkabel.com/products/",
  },
} satisfies Record<string, Provenance>;

export const proposal: ProposalContent = {
  recipient: "RR Kabel",
  thesis: "A living proposal for what comes next.",

  contact: {
    name: "Havish",
    role: "Havish M Consulting",
    phone: "+91 98185 24222",
    phoneHref: "+919818524222",
    email: "havish@havishmconsulting.com",
  },

  chapters: [
    {
      id: "what-we-heard",
      index: "01",
      title: "What we heard",
      summary:
        "The business is growing faster than the systems that describe it. The constraint is no longer information — it is how quickly a person can act on it.",
      noteIds: ["rrise-context", "channel-reality", "plant-floor-reality"],
    },
    {
      id: "where-value-sits",
      index: "02",
      title: "Where value sits",
      summary:
        "Ten places where a small, well-scoped AI layer removes hours of human relay work — sorted by how quickly the value shows up.",
      noteIds: ["opportunity-thesis", "portfolio-mix", "pilot-economics"],
    },
    {
      id: "how-we-would-work",
      index: "03",
      title: "How we would work",
      summary:
        "Small teams, working prototypes, and one honest measurement per idea. Nothing goes to a plant or a distributor until it has earned it.",
      noteIds: ["ai-operating-model", "data-foundations", "risk-and-governance"],
    },
    {
      id: "what-we-propose",
      index: "04",
      title: "What we propose",
      summary:
        "A 90-day path from a two-week discovery to one pilot running against real work, with a decision gate at every phase.",
      noteIds: ["ninety-day-shape", "why-hmc"],
    },
  ],

  notes: [
    {
      id: "rrise-context",
      title: "A wires-and-cables business carrying a consumer business",
      eyebrow: "Context",
      body: [
        "RR Kabel runs two businesses under one roof: a wires and cables operation sold largely through a distribution network, and a fast-moving electrical goods portfolio — fans, lighting, switches, appliances — that behaves like consumer goods.",
        "They share a brand, a channel and a factory footprint, but they do not share a rhythm. Cables move on project cycles and commodity input prices. FMEG moves on retail seasons and shelf presence.",
        "Most of the friction we would target sits exactly where those two rhythms meet: one distributor, one salesperson, one plant, two different clocks.",
      ],
      relatedIds: ["opportunity-thesis", "portfolio-mix", "channel-reality"],
      provenance: [SOURCE.products, HMC],
    },
    {
      id: "portfolio-mix",
      title: "Two portfolios, two very different data problems",
      eyebrow: "Context",
      body: [
        "Cables are specification-heavy. A single enquiry can carry conductor size, insulation grade, voltage class, standard compliance and a delivery window — usually in a PDF, an email body, or a photograph of a handwritten sheet.",
        "FMEG is variant-heavy. The same fan exists in a dozen finishes and sweep sizes, each with its own price, stock position and regional demand curve.",
        "The first problem is extraction and matching. The second is forecasting and allocation. They need different tools, which is why we would not attempt one system to solve both.",
      ],
      relatedIds: ["rrise-context", "opportunity-thesis", "data-foundations"],
      provenance: [SOURCE.products, HMC],
    },
    {
      id: "channel-reality",
      title: "The channel is the product experience",
      eyebrow: "What we heard",
      body: [
        "For most of the market, RR Kabel is experienced through a distributor, a retailer counter, or an electrician's recommendation — not through a corporate system.",
        "That means the highest-leverage software is rarely internal dashboards. It is whatever shortens the loop between a question at a counter and a confident answer.",
        "A quotation that takes two days to come back has already lost, regardless of how good the price was.",
      ],
      relatedIds: ["rrise-context", "opportunity-thesis"],
      provenance: [HMC],
    },
    {
      id: "plant-floor-reality",
      title: "The plant already generates the data — it just does not get read",
      eyebrow: "What we heard",
      body: [
        "Extrusion lines, drawing machines and test benches produce continuous signal. Quality labs produce structured results. Maintenance produces work orders and downtime codes.",
        "In most manufacturers of this size, that data is captured faithfully and read retrospectively — in a monthly review, when the loss has already happened.",
        "Nothing here requires new sensors. It requires reading what is already recorded, sooner, and putting it in front of the person who can act.",
      ],
      relatedIds: ["data-foundations", "opportunity-thesis"],
      provenance: [SOURCE.certifications, HMC],
    },
    {
      id: "opportunity-thesis",
      title: "Where an AI layer actually pays",
      eyebrow: "Thesis",
      body: [
        "We are not proposing to modernise RR Kabel's systems. Those systems work. We are proposing to sit a thin layer on top of them that does the reading, matching and drafting a person currently does by hand.",
        "The test we apply to every idea: does it remove a specific relay step where a human moves information from one place to another without adding judgement?",
        "Ideas that pass that test tend to pay back in weeks. Ideas that require an organisation to change how it decides tend to take years — we flag those honestly rather than pricing them as quick wins.",
      ],
      relatedIds: ["pilot-economics", "ai-operating-model", "portfolio-mix"],
      provenance: [HMC],
    },
    {
      id: "data-foundations",
      title: "What has to be true before anything ships",
      eyebrow: "How we would work",
      body: [
        "Each opportunity needs three things: a readable source of truth, a named owner who can accept or reject an output, and a way to measure whether the output was right.",
        "Where one of the three is missing, that is the first piece of work — not a reason to abandon the idea.",
        "We would not ask for a data lake, a platform migration, or a central model. We would ask for read access to the specific tables, folders or exports a given prototype needs.",
      ],
      relatedIds: ["risk-and-governance", "ai-operating-model", "plant-floor-reality"],
      provenance: [HMC],
    },
    {
      id: "ai-operating-model",
      title: "Small teams, working software, honest measurement",
      eyebrow: "How we would work",
      body: [
        "Every prototype gets one business owner and one HMC engineer. No steering committee until there is something to steer.",
        "We build against real documents and real records from week one. Demos on synthetic data teach you nothing about whether a thing will survive contact with a plant.",
        "Every prototype carries one number: what it saves, in hours or rupees or defects, measured the same way before and after.",
      ],
      relatedIds: ["data-foundations", "pilot-economics", "risk-and-governance"],
      provenance: [HMC],
    },
    {
      id: "pilot-economics",
      title: "What a pilot costs and what it should return",
      eyebrow: "Thesis",
      body: [
        "A single scoped prototype is a matter of weeks, not quarters, and runs alongside existing systems rather than replacing them.",
        "For sizing conversations we model a quotation-desk pilot as recovering several hours per person per week — a figure we would replace with a measured baseline in the first two weeks of discovery.",
        "We would rather kill an idea in week three than defend it in month nine.",
      ],
      relatedIds: ["opportunity-thesis", "ninety-day-shape", "ai-operating-model"],
      provenance: [ILLUSTRATIVE, HMC],
    },
    {
      id: "risk-and-governance",
      title: "Where we deliberately keep a human in the loop",
      eyebrow: "How we would work",
      body: [
        "Anything that reaches a customer, a price, a certification claim or a safety parameter is drafted by the system and approved by a person. That is a design rule, not a phase-one compromise.",
        "Every generated output is traceable to the source document or record it came from. If it cannot be traced, it is not shown.",
        "Commercial and personal data stays inside RR Kabel's boundary; we scope tooling around that constraint rather than asking for an exception.",
      ],
      relatedIds: ["data-foundations", "ai-operating-model"],
      provenance: [HMC],
    },
    {
      id: "ninety-day-shape",
      title: "Why ninety days",
      eyebrow: "What we propose",
      body: [
        "Ninety days is long enough to discover, build and run something against real work, and short enough that nobody has to defend a decision made against stale information.",
        "It breaks into four phases with a decision gate at each: discover, prioritise, prototype, pilot. Any gate can end the engagement cleanly.",
        "At the end you own the code, the measurements and the decision — whether or not you continue with us.",
      ],
      relatedIds: ["pilot-economics", "why-hmc"],
      provenance: [HMC],
    },
    {
      id: "why-hmc",
      title: "Why us",
      eyebrow: "What we propose",
      body: [
        "We build, we do not only advise. Every engagement leaves working software behind, not a slide deck describing software.",
        "We have run this pattern in heavy manufacturing — document extraction, maintenance intelligence, and reporting automation against real plant and finance data.",
        "This proposal is itself the demonstration: it was designed, built and shipped as working software rather than sent as an attachment.",
      ],
      relatedIds: ["ai-operating-model", "ninety-day-shape"],
      provenance: [HMC],
    },
  ],

  opportunities: [
    {
      id: "spec-to-reel-copilot",
      title: "Spec-to-Reel Copilot",
      theme: "growth",
      summary:
        "Reads an incoming cable enquiry — PDF, email or photographed sheet — extracts conductor size, insulation, voltage class and standard, and returns matching SKUs with an unpriced draft quotation.",
      whyNow:
        "Enquiry documents are already unstructured text and the product catalogue is already structured. This is a matching problem, not a research problem.",
      nextStep:
        "Two weeks against 100 historical enquiries, scored on how often the top-three SKU suggestion matches what was actually quoted.",
      provenance: [SOURCE.products, HMC],
    },
    {
      id: "tender-radar",
      title: "Tender & Project Radar",
      theme: "markets",
      summary:
        "Watches public tender portals and infrastructure announcements, filters for cable-relevant scope, and delivers a ranked weekly brief to the projects team.",
      whyNow:
        "The sources are public and machine-readable. The work today is a person reading portals — the definition of a relay step.",
      nextStep:
        "Run it read-only for four weeks in parallel with the current process and compare what each one caught.",
      provenance: [HMC],
    },
    {
      id: "distributor-signal",
      title: "Distributor Signal",
      theme: "channel",
      summary:
        "Turns secondary sales and stock data into a per-distributor early warning — who is drifting, who is over-stocked on a slow variant, who is quietly growing.",
      whyNow:
        "Channel data already arrives; it is reviewed monthly by exception rather than continuously by pattern.",
      nextStep:
        "Backtest against the last four quarters: would it have flagged the accounts that actually declined, before they declined?",
      provenance: [ILLUSTRATIVE, HMC],
    },
    {
      id: "counter-answer",
      title: "Counter Answer",
      theme: "channel",
      summary:
        "A phone-first assistant for retail counters and electricians that answers product-fit, compatibility and substitution questions from approved catalogue and datasheet content only.",
      whyNow:
        "The catalogue and datasheets are already published. The constraint is retrieval speed at the counter, not content.",
      nextStep:
        "Ship to a single region's retailers with a strict 'answer only from approved sources' rule and log every unanswered question.",
      provenance: [SOURCE.products, HMC],
    },
    {
      id: "line-yield-watch",
      title: "Line Yield Watch",
      theme: "operations",
      summary:
        "Reads extrusion and drawing line data continuously and alerts a supervisor when a run drifts toward scrap, instead of reporting it after the shift.",
      whyNow:
        "The signal already exists and is already stored. Only the read cadence changes.",
      nextStep:
        "One line, one product family, eight weeks — compare scrap rate against the same line's prior-quarter baseline.",
      provenance: [ILLUSTRATIVE, HMC],
    },
    {
      id: "maintenance-foresight",
      title: "Maintenance Foresight",
      theme: "operations",
      summary:
        "Learns from historical work orders and downtime codes to rank which machines most deserve the next planned window.",
      whyNow:
        "Maintenance history is one of the most complete datasets in any plant, and it is almost never used predictively.",
      nextStep:
        "Rank the top ten machines by predicted downtime risk and let the maintenance lead mark each ranking right or wrong for one quarter.",
      provenance: [ILLUSTRATIVE, HMC],
    },
    {
      id: "quality-dossier",
      title: "Quality Dossier",
      theme: "operations",
      summary:
        "Assembles test results, certificates and compliance evidence into a customer- or audit-ready pack, drafted automatically and approved by the quality lead.",
      whyNow:
        "The evidence exists across certifications and lab records; the assembly is manual and repetitive.",
      nextStep:
        "Draft the next ten packs automatically, have quality approve or correct each, and measure the correction rate.",
      provenance: [SOURCE.certifications, HMC],
    },
    {
      id: "input-cost-lens",
      title: "Input Cost Lens",
      theme: "margin",
      summary:
        "Links copper, aluminium and polymer input movements to per-SKU margin so pricing conversations start from exposure rather than from last month's average.",
      whyNow:
        "Commodity exposure is the single largest swing factor in a cable P&L, and the market data is public.",
      nextStep:
        "Rebuild the last eight quarters of margin movement and check the model explains what actually happened.",
      provenance: [SOURCE.investors, ILLUSTRATIVE],
    },
    {
      id: "sku-rationaliser",
      title: "SKU Rationaliser",
      theme: "margin",
      summary:
        "Finds FMEG variants that consume working capital and shelf space without earning either, and proposes a defensible prune list.",
      whyNow:
        "Variant counts grow monotonically unless something actively argues for removal. Nothing currently does.",
      nextStep:
        "Produce a ranked prune list for one FMEG category and have the category owner accept or reject each line.",
      provenance: [ILLUSTRATIVE, HMC],
    },
    {
      id: "export-compliance-desk",
      title: "Export Compliance Desk",
      theme: "markets",
      summary:
        "Checks an export order against destination-market standards and certification requirements before it ships, and drafts the documentation pack.",
      whyNow:
        "RR Kabel already holds a broad set of international certifications; the cost is in per-order verification, not in the certifications themselves.",
      nextStep:
        "Shadow one destination market for six weeks and count the discrepancies it catches ahead of dispatch.",
      provenance: [SOURCE.certifications, SOURCE.research],
    },
  ],

  roadmap: [
    {
      id: "discover",
      days: "Days 1–14",
      title: "Discover",
      outcome:
        "A shared, written picture of where hours actually go — with a measured baseline for each candidate.",
      activities: [
        "Interviews across quotations, channel, plant and quality",
        "Walk the real documents and records, not the process diagrams",
        "Baseline the two or three metrics we will be judged on",
      ],
    },
    {
      id: "prioritise",
      days: "Days 15–30",
      title: "Prioritise",
      outcome:
        "Ten opportunities scored on value and feasibility, narrowed to two we would build and one we would build first.",
      activities: [
        "Score each idea against effort, data readiness and owner appetite",
        "Kill anything without a named owner",
        "Agree the single success number for the pilot",
      ],
    },
    {
      id: "prototype",
      days: "Days 31–60",
      title: "Prototype",
      outcome:
        "Working software running against real RR Kabel documents and records, in front of the people who would use it.",
      activities: [
        "Build against production-shaped data from week one",
        "Weekly review with the business owner, not a monthly steering call",
        "Instrument accuracy and correction rate from the first run",
      ],
    },
    {
      id: "pilot",
      days: "Days 61–90",
      title: "Pilot",
      outcome:
        "One team using it for real work, with a measured before-and-after and a clear scale-or-stop decision.",
      activities: [
        "Limited rollout to one desk, one line or one region",
        "Human approval retained on every customer-facing output",
        "Written recommendation: scale, adjust, or stop",
      ],
    },
  ],

  guidePrompts: [
    {
      id: "ninety-days",
      question: "What can happen in 90 days?",
      keywords: ["90", "ninety", "days", "day", "timeline", "pilot", "start", "quickly", "long"],
      answer:
        "Four phases with a gate at each: two weeks of discovery to baseline where hours go, two weeks to score and narrow ten ideas to one, a month building working software against real records, and a month running it with one team. You end with a measured before-and-after and a scale-or-stop decision — and you can stop cleanly at any gate.",
      noteIds: ["ninety-day-shape", "pilot-economics"],
    },
    {
      id: "first-idea",
      question: "Which opportunity would you start with?",
      keywords: ["which", "first", "start", "opportunity", "idea", "recommend", "priority", "begin"],
      answer:
        "The Spec-to-Reel Copilot. Incoming enquiries are already unstructured text and the catalogue is already structured, so it is a matching problem we can test against a hundred historical enquiries in two weeks — no new data collection, no process change, and a success measure that is unarguable.",
      noteIds: ["opportunity-thesis", "portfolio-mix"],
    },
    {
      id: "data-access",
      question: "What data would you need from us?",
      keywords: ["data", "access", "need", "systems", "erp", "integration", "security", "require"],
      answer:
        "Read access to the specific records a given prototype needs — nothing more. For the quotation copilot that is historical enquiry documents and the product catalogue. We do not ask for a data lake, a platform migration, or a central model, and commercial and personal data stays inside your boundary.",
      noteIds: ["data-foundations", "risk-and-governance"],
    },
    {
      id: "trust",
      question: "How do we know the AI is not making things up?",
      keywords: ["trust", "wrong", "hallucinate", "making", "accurate", "accuracy", "risk", "safe", "verify"],
      answer:
        "Two design rules. Anything reaching a customer, a price, a certification claim or a safety parameter is drafted by the system and approved by a person. And every generated output is traceable to the source document it came from — if it cannot be traced, it is not shown.",
      noteIds: ["risk-and-governance", "ai-operating-model"],
    },
  ],
};
