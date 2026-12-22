export type CaseStudySection = {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
  code?: string;
  table?: { header: string[]; rows: string[][] };
};

export type CaseStudy = {
  slug: string;
  title: string;
  subtitle: string;
  oneLiner: string;
  problem: string;
  sections: CaseStudySection[];
  decisions: { title: string; body: string }[];
  results: { metric: string; value: string }[];
  improvements: string[];
  demonstrates: string[];
};

export const caseStudies: Record<string, CaseStudy> = {
  gridpulse: {
    slug: "gridpulse",
    title: "GridPulse",
    subtitle: "Texas Grid Predictability in the Data Center Era",
    oneLiner:
      "A machine learning study of 67,600 hours of ERCOT grid and weather data that asks whether AI data center growth has made Texas electricity harder to predict.",
    problem:
      "For decades Texas demand was easy to forecast: when it is hot, air conditioners run and demand climbs. Data centers do not follow the weather. They run at a steady level day and night, and ERCOT's queue of large-load requests passed 233 GW at the end of 2025, more than 70% of it data centers. If a growing share of demand no longer follows the weather, does the grid become harder to predict? Simulation studies assume how this load behaves. I could not find one that measured it from the actual hourly record.",
    sections: [
      {
        heading: "What I built",
        paragraphs: [
          "An end-to-end analysis of hourly ERCOT data from January 2019 to September 2026, built from public sources only: the EIA-930 grid monitor (demand, ERCOT's own day-ahead forecast and generation by fuel), demand for each of the 8 weather zones and ERA5 weather from Open-Meteo at the stations used in earlier ERCOT research.",
          "I tested four hypotheses with linear models (OLS, Ridge, Lasso), tree models (random forest, gradient boosting), PCA with K-means clustering of daily load shapes, bootstrap confidence intervals and classifiers for grid stress hours. Every forecast is scored year by year with time-ordered cross-validation, so no model ever trains on the future.",
          "The repo ships a frozen 12 MB data snapshot, a headless notebook runner, a script that checks 31 key numbers against the reference run and pytest checks on the data and features. The findings are published as a static site on GitHub Pages.",
        ],
      },
      {
        heading: "Hypotheses and verdicts",
        paragraphs: [
          "H1. Always-on load raises the overnight floor faster than the afternoon peak. Supported: since 2019 the daily low rose 41% and the daily high 34%, and Far West Texas grew from 7.7% to 13.5% of all demand.",
          "H2. This makes Texas load harder to predict. Rejected for demand: 24-hour-ahead error stays around 3% and is lowest in the latest year. Net load did get harder (10.6% to 12.4%), but because the solar fleet tripled, not because of the new load.",
          "H3. Texas load is becoming less weather-driven for its size. Supported: each degree of heat added 5.8% of base demand in 2019 and 4.6% in 2025, a drop whose 95% interval does not touch zero. In Far West Texas the share of demand that weather explains fell from 0.65 to 0.21.",
          "H4. Grid stress hours can be flagged a day ahead better than \"same as yesterday\". Partly: the yesterday rule scores 0.75 AUC-PR and the best model 0.77, but logistic regression misses half as many stress hours (66 vs 130).",
        ],
      },
      {
        heading: "Pipeline",
        code: `EIA-930 BALANCE + SUBREGION     Open-Meteo ERA5 (8 stations)
              |                              |
              +------- align to UTC hour ----+
                              |
             Demand-weighted Texas weather signal
                              |
         Features: weather, calendar, lagged demand
                              |
   +-------------+------------+-------------+-------------+
   |             |            |             |             |
 Load shape   Forecasts    Weather      Stress hour   Zone-level
 PCA+K-means  OLS to GBM   response     classifiers   regressions
              (by year)    (bootstrap)  (vs yesterday)
                              |
         Frozen snapshot + 31 checked numbers + pytest`,
      },
    ],
    decisions: [
      {
        title: "Catching five data bugs that never raised an error",
        body: "EIA renamed its columns in 2024, the two sources stamp hours differently, two columns shared a name, the target was misaligned by a day and same-hour wind and solar let the model rebuild the answer by arithmetic. None of them failed loudly. Each would have corrupted the results, so every one now has a test.",
      },
      {
        title: "Time-ordered validation instead of random splits",
        body: "Random splits let a model learn from next week to predict last week, which flatters every score on a time series. Each forecast trains only on earlier years and is scored on the next one, five times. That is also what made the year-by-year comparison possible.",
      },
      {
        title: "Weighting weather by where the demand is",
        body: "A single Texas temperature hides the fact that Houston and Far West Texas behave very differently. I built one weather signal per zone and weighted it by each zone's share of demand, which is what exposed Far West Texas as the place where demand stopped following the weather.",
      },
      {
        title: "Reporting the hypothesis that failed",
        body: "I expected the new load to make demand harder to forecast. It did not. Instead of bending the question, the conclusion says so plainly and points to the real new difficulty, which is on the supply side as solar grows.",
      },
    ],
    results: [
      { metric: "Hours of grid data", value: "67,600 (2019 to 2026)" },
      { metric: "Day-ahead demand forecast error", value: "About 3% every year" },
      { metric: "Far West weather fit (R²)", value: "0.65 → 0.21" },
      { metric: "Cooling response per degree", value: "5.8% → 4.6% of base" },
      { metric: "Reference numbers checked", value: "31, reproducible" },
    ],
    improvements: [
      "Run the same analysis on other US grids (PJM, MISO, CAISO and SPP) to see whether Texas stands out.",
      "Use weather forecasts instead of actual weather as inputs, so the errors match what an operator would see in real time.",
      "Add customer-type data if ERCOT publishes it. Today the Far West pattern fits data center growth but cannot prove it, since oil and gas activity is another possible driver.",
    ],
    demonstrates: [
      "Turning an open policy question into testable hypotheses with clear verdicts",
      "Time series forecasting with honest, time-ordered validation",
      "Unsupervised learning (PCA and K-means) and classification on real public data",
      "Statistical rigor with bootstrap confidence intervals",
      "Reproducible research: frozen data, checked reference numbers and tests",
    ],
  },
  "bug-risk-radar": {
    slug: "bug-risk-radar",
    title: "Bug Risk Radar",
    subtitle: "Predicting Exploited Vulnerabilities on Day One",
    oneLiner:
      "A model that reads a new software vulnerability on the day it is published and ranks how likely attackers are to use it, tested on 145,022 CVEs it had never seen.",
    problem:
      "About 48,000 CVEs were published in 2025, more than 130 a day, and only about 1 in 200 is ever used in a real attack. Teams have long sorted by CVSS severity, but severity measures how bad a bug could be, not how likely anyone is to attack it. Since April 2026 NIST no longer enriches about 80% of new CVEs, so most bugs now arrive with only a short description, a vendor, a product and sometimes the reporter's own score. The question: using only that day-one information, can a model find the bugs attackers will use?",
    sections: [
      {
        heading: "What I built",
        paragraphs: [
          "Bug Risk Radar is a ridge logistic regression over 365,933 CVEs from 2010 to 2026. For each new CVE it reads the description as TF-IDF word and word-pair weights, the reporter's own CVSS parts, the vendor and reporting organization, engineered flags such as \"remote\" and \"unauthenticated\" and the vendor's recent history on CISA's Known Exploited Vulnerabilities (KEV) list. KEV is the label.",
          "I compared six models (ridge, lasso, Naive Bayes, random forest, XGBoost and an MLP on sentence embeddings) against four baselines. Each trains on earlier years and is scored on the next, five times. The 2025 to 2026 CVEs were locked away and scored once, after every setting was frozen. The main measure is PR-AUC, because exploited bugs are rare.",
          "Beyond the main model, I tested whether NIST's extra data really helps and used survival analysis (Kaplan-Meier curves and a Cox model) to see which bugs reach the KEV list fastest. The results are published as an interactive site where you can read a bug the way the model does.",
        ],
      },
      {
        heading: "Hypotheses and verdicts",
        paragraphs: [
          "H1. A day-one model beats sorting by CVSS severity. Supported: +0.032 PR-AUC on the locked test set (95% CI +0.021 to +0.050), written down before the test set was scored.",
          "H2. NIST's extra data does not improve the day-one model. Rejected on today's database (+0.021 PR-AUC), but it holds when NIST data is rebuilt as it stood 7 days after publication (-0.010, 95% CI -0.032 to +0.011). On the day it mattered, a third of 2021 bugs had no NIST data yet.",
          "H3. Day-one features predict how fast an exploited bug reaches the KEV list. Supported: attack vectors differ (log-rank p = 9.3e-05) and a named vendor doubles the listing rate (hazard ratio 2.13).",
        ],
      },
      {
        heading: "Pipeline",
        code: `CVE List (day-one fields)      CISA KEV (labels)
              |                             |
              +-------------+---------------+
                            |
   Strip hindsight sentences ("exploited in the wild")
                            |
   TF-IDF text + CNA CVSS + vendor + flags + KEV history
                            |
   Ridge logistic regression  ← 6 models, 4 baselines
                            |   5 yearly folds
   Locked 2025 to 2026 test set, scored once
                            |
   Top 100 a month: 34% caught (CVSS 17%, EPSS 24%)

   NVD change history → H2 only    EPSS → benchmark only`,
      },
    ],
    decisions: [
      {
        title: "Removing the sentences that give the answer away",
        body: "Some descriptions already say a bug is being attacked, like Apple's \"may have been exploited\". Removing only the phrases was not enough: the model learned the leftover \"Apple is\" and its validation score more than doubled. I now remove the whole sentence. A model that reads the answer looks brilliant and is useless.",
      },
      {
        title: "A simple ridge model over XGBoost and embeddings",
        body: "Ridge had the best mean PR-AUC across five yearly folds (0.075 against 0.052 for XGBoost) and held up better when the 2026 mix of reporting organizations shifted. XGBoost fell from 0.063 to 0.009 on 2026 bugs. Ridge is also easy to read, which matters when a security team has to trust the ranking.",
      },
      {
        title: "Measuring NIST data as it stood at the time",
        body: "NIST changed at least one field after the KEV listing for 79.5% of exploited 2021 bugs. Testing on today's database would credit NIST with hindsight. Rebuilding its fields from the change history as they stood a week after publication flipped the answer.",
      },
      {
        title: "Removing the year column and fixing a fake vendor",
        body: "A publication-year feature let the model guess a trend it could never check, so it is gone and a test fails if it returns. A cleanup step also turned every \"n/a\" vendor into one huge fake vendor. Neither raised an error; both would have bent the results.",
      },
    ],
    results: [
      { metric: "Exploited bugs caught at 100 a month", value: "34% vs 17% CVSS" },
      { metric: "Lead over EPSS at that budget", value: "+10.1 points" },
      { metric: "Test PR-AUC", value: "0.046 vs 0.014 CVSS" },
      { metric: "Test ROC-AUC", value: "0.888" },
      { metric: "CVEs in the locked test set", value: "145,022" },
    ],
    improvements: [
      "Score each day's new CVEs automatically and publish the ranked list.",
      "Check the labels against other lists of exploited bugs, such as CIRCL and ENISA, since KEV misses some.",
      "Retrain every month so the model keeps up with drift, like the 2026 shift in which organizations publish CVEs.",
    ],
    demonstrates: [
      "Framing a real security triage problem as a ranking task under a fixed budget",
      "Finding and removing label leakage that would have inflated every score",
      "Time-aware evaluation with a locked test set and paired bootstrap tests",
      "Survival analysis (Kaplan-Meier and Cox) alongside classification",
      "Choosing an interpretable model on evidence, not on fashion",
    ],
  },
  "sentinel-ai": {
    slug: "sentinel-ai",
    title: "Sentinel AI",
    subtitle: "Scheduled Retail Monitoring with LLM Reports",
    oneLiner:
      "A scheduled workflow that checks retail sales and stock, flags anomalies with z-scores and uses an LLM to turn the numbers into a short report with recommendations.",
    problem:
      "Retail operations teams drown in data but starve for signal. A store going off-trend on Wednesday does not get noticed until the Monday review meeting. By then the window to act has closed. The bottleneck is not data availability, it is the human time required to read it.",
    sections: [
      {
        heading: "What I built",
        paragraphs: [
          "Sentinel AI runs on an hourly APScheduler cycle. Each run queries a SQLite database of synthetic retail data, flags products whose recent sales sit 2 or more standard deviations from their 30-day mean and checks how many days of stock are left. If something is critical it sends an HTML email alert. GPT-OSS 120B then writes the report from numbers Python has already computed.",
          "Python controls the order of every step and the LLM is called once. It is a fixed workflow today. Letting the model choose its own tools is the next version.",
          "The React dashboard shows a trace of each run: which step ran, what it found and why that step exists. Email alerts work locally. The hosted demo cannot send them because Render's free tier blocks SMTP.",
        ],
      },
      {
        heading: "Architecture",
        code: `APScheduler (hourly cycle)
       |
  SQLite query
       |
  Z-score engine     ← arithmetic decoupled from LLM
       |
  Inventory check
       |
  Email alert        ← only if something is critical
       |
  GPT-OSS 120B       ← writes the report, nothing else
  (Groq API)
       |
  Report + run trace saved to SQLite
       |
  React dashboard`,
      },
    ],
    decisions: [
      {
        title: "Decoupling LLM reasoning from arithmetic",
        body: "The most important architectural call in this project. Early versions let the LLM run the z-score calculation. It hallucinated. Not sometimes. Reliably. LLMs are not calculators and treating them as one produces subtly wrong alerts that are worse than no alerts. The fix: the z-score engine is pure Python math. The LLM only receives pre-computed numbers and is responsible for the written report, what it is actually good at.",
      },
      {
        title: "SQLite over a hosted database",
        body: "A hosted Postgres would have been overkill for the demo scale and introduced a free-tier cold-start dependency. SQLite keeps the deployment self-contained. For production at real retail scale, the query layer would swap to Postgres with small changes to the SQL and no change to the workflow.",
      },
      {
        title: "A fixed sequence over free tool choice",
        body: "The checks are the same on every run, so Python calls them in a fixed order and the LLM is used once. That makes runs predictable, cheap and easy to debug. If the LLM call fails, detection and alerts still run and a basic report is saved.",
      },
    ],
    results: [
      { metric: "Anomaly threshold", value: "±2.0 SD from 30-day mean" },
      { metric: "Cycle frequency", value: "Hourly while the server is awake" },
      { metric: "Peak memory", value: "Under 200MB" },
      { metric: "Infrastructure cost", value: "$0 (free tier)" },
      { metric: "LLM calls per run", value: "1" },
    ],
    improvements: [
      "Add evals. The simulator already injects spikes and crashes, so they can be logged as ground truth to measure detector precision and recall. The 3-day average misses many one-day events, so this comes first.",
      "Check the LLM's report against the numbers it was given and score how faithful it is.",
      "Let the model choose its own tools with a step limit and expose those tools through an MCP server.",
      "Keep every run. Reports are saved once per day, so later runs overwrite earlier ones.",
      "Add a human-in-the-loop checkpoint for high-severity alerts. A confirmation step for critical findings reduces alert fatigue from false positives.",
    ],
    demonstrates: [
      "Scheduled LLM workflow design with a clear split between code and model",
      "Statistical anomaly detection decoupled from the LLM",
      "Structured prompting with a fallback when the LLM call fails",
      "Full-stack deployment across FastAPI, React and SMTP integration",
      "Honest evaluation of system limitations and production gaps",
    ],
  },
  "doc-cypher": {
    slug: "doc-cypher",
    title: "DocCypher",
    subtitle: "Hybrid RAG Document Intelligence System",
    oneLiner:
      "A document question-answering system that answers from PDFs with page-level citations using hybrid retrieval that fuses BM25 and dense vector search.",
    problem:
      "Standard RAG systems return confident-sounding hallucinations. They retrieve the wrong chunks, the LLM pattern-matches plausible text and the user has no way to verify the answer. For any real-world document Q&A, answers must be grounded in specific pages the user can audit.",
    sections: [
      {
        heading: "What I built",
        paragraphs: [
          "DocCypher accepts a PDF, chunks and indexes it twice (once via BM25 for lexical matching, once via dense embeddings for semantic retrieval), then fuses the two using Reciprocal Rank Fusion with k=60. The top 20 candidates are reranked down to 5, which become context for the LLM.",
          "Every answer includes page citations. Clicking a citation shows the source passage, file and page. This is retrieval engineering, not a ChatGPT wrapper.",
        ],
      },
      {
        heading: "Retrieval pipeline",
        code: `PDF upload
     |
  Chunking (1500 chars, 150 overlap)
     |
     +-----------------+
     |                 |
  BM25 index      Dense embeddings
  (lexical)       (gemini-embedding-2)
     |                 |
     +--------+--------+
              |
     Reciprocal Rank Fusion (k=60)
              |
     Top 20 candidates
              |
     Keyword-overlap reranker → top 5
              |
     GPT-OSS 120B (Groq)
              |
     Answer + page citations`,
      },
    ],
    decisions: [
      {
        title: "Hybrid retrieval over pure dense vectors",
        body: "Dense embeddings miss exact keyword matches. BM25 misses semantic paraphrases. Real users query both ways. Fusing the two via RRF covers both cases.",
      },
      {
        title: "API-based embeddings over local model",
        body: "Running the embedding model locally pushed peak memory over 1.5GB, above most free-tier deployment limits. Migrating to an API-based embedding layer dropped peak memory under 200MB and enabled zero-cost deployment on Render. The latency trade-off was acceptable for a document Q&A workload.",
      },
      {
        title: "Reranking before LLM context",
        body: "The initial retrieval surfaces 20 plausible candidates. The LLM only sees 5. A lightweight keyword-overlap scorer picks them, which keeps the prompt short without loading a model. How much it improves answers has not been measured yet.",
      },
    ],
    results: [
      { metric: "Retrieval candidates", value: "20 → 5 after rerank" },
      { metric: "Peak memory", value: "1.5GB → under 200MB" },
      { metric: "RRF constant", value: "k=60" },
      { metric: "Grounding", value: "Page-level citations" },
      { metric: "Infrastructure cost", value: "$0 (free tier)" },
    ],
    improvements: [
      "Add evals: a test set with known answers and source pages, recall@5 for each retrieval setup and citation accuracy.",
      "Experiment with hypothetical document embeddings (HyDE) for queries that are short and underspecified.",
      "Swap the reranker from a heuristic to a cross-encoder model for higher-precision top-k selection.",
    ],
    demonstrates: [
      "Retrieval engineering beyond naïve dense vector search",
      "Reciprocal Rank Fusion and reranking as production patterns",
      "Memory-constrained deployment and zero-cost architecture",
      "Prompted citations that point to the exact page",
      "Trade-off thinking: latency vs memory vs answer quality",
    ],
  },
  "snap-iq": {
    slug: "snap-iq",
    title: "SnapIQ",
    subtitle: "Vision-Powered Document Intelligence",
    oneLiner:
      "Upload a photo of any business document: invoice, receipt, delivery note and get back clean, structured JSON with vendor, date, line items and totals, ready to plug into any workflow.",
    problem:
      "Every automation pipeline has a physical-world problem. You can build the most sophisticated ERP workflow in the world, but if your invoices arrive as WhatsApp images and phone photos, someone still has to manually read them and type the data in. That manual step is the bottleneck. It is slow, error-prone and does not scale.",
    sections: [
      {
        heading: "What I built",
        paragraphs: [
          "SnapIQ accepts any image of a business document. The frontend base64-encodes it, the FastAPI backend constructs a multimodal prompt pairing a strict extraction schema with the raw image bytes and sends both to a vision-capable LLM in a single inference call.",
          "The model reads the image the way a human does (layout, logos and table structure) and returns JSON validated against a Pydantic schema. The frontend renders vendor, date and total as metric cards, line items as a structured table and a plain-English summary generated by the model.",
        ],
      },
      {
        heading: "Pipeline",
        code: `Image upload (JPG / PNG / WEBP)
     |
Base64 encode in browser
     |
POST /analyze (FastAPI backend)
     |
Multimodal prompt + image bytes sent to Vision LLM
     |
Model reads image, extracts fields
     |
JSON: vendor · date · currency · line items · tax · total · summary
     |
Pydantic validation
     |
React renders structured result card`,
      },
    ],
    decisions: [
      {
        title: "Strict JSON schema in the prompt",
        body: "Prompt engineering is what separates a demo from a reliable system. The extraction prompt instructs the model to return only a strict JSON schema with no markdown, no explanation, no additional text. Every field is specified by name and type including null handling. This makes the output predictable and parseable every time, regardless of document layout.",
      },
      {
        title: "Model-agnostic via OpenRouter",
        body: "Hardcoding a single vision model locks you to one provider's availability, pricing and latency. OpenRouter lets the same code swap between vision-capable models without changes. When a better or cheaper model ships, it is a one-line config update.",
      },
      {
        title: "Backend-mediated, not direct frontend calls",
        body: "It is tempting to have the React frontend call the vision API directly. You save an HTTP hop. You also expose your API key and lose all control over prompt construction, validation and error handling. A dedicated FastAPI layer adds ~50ms and saves you from production incidents.",
      },
    ],
    results: [
      { metric: "Supported input formats", value: "JPG, PNG, WEBP" },
      { metric: "Response format", value: "Strict JSON (Pydantic-validated)" },
      { metric: "Document types", value: "Receipts, invoices, delivery notes" },
      { metric: "Deployment", value: "Vercel + Render free tier" },
      { metric: "Infrastructure cost", value: "$0" },
    ],
    improvements: [
      "Add confidence scores per extracted field so downstream automation can route low-confidence extractions to human review.",
      "Support multi-page documents by chunking and stitching model outputs.",
      "Add a simple eval set of 100 documents across 10 formats to measure field-level accuracy over time.",
    ],
    demonstrates: [
      "Multimodal AI engineering: vision + language in a single inference",
      "Strict structured outputs from an LLM via schema-enforced prompting",
      "Pydantic validation and typed HTTP errors at every boundary",
      "End-to-end full-stack deployment from browser to model to UI",
      "Provider-agnostic architecture via OpenRouter",
    ],
  },
};
