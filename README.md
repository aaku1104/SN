<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=220&section=header&text=ScheduNova&fontSize=90&fontColor=fff&animation=twinkling&fontAlignY=38&desc=An%20Agentic%20AI%20Framework%20for%20Behaviour-Aware%20Personal%20Scheduling&descAlignY=62&descSize=16" width="100%"/>

<br/>

<a href="#">
  <img src="https://readme-typing-svg.demolab.com?font=Georgia&weight=600&size=24&pause=1200&color=10173F&center=true&vCenter=true&width=800&lines=Procrastination-Aware+Adaptive+Productivity+Management;Observe+%E2%86%92+Reason+%E2%86%92+Schedule+%E2%86%92+Monitor+%E2%86%92+Adapt;88.4%25+Prediction+Accuracy+%C2%B7+84.7%25+Task+Completion;Plan+Less.+Live+More." alt="Typing SVG" />
</a>

<br/><br/>

[![Status](https://img.shields.io/badge/Status-Active%20Research-4F3F82?style=for-the-badge&logo=statuspage&logoColor=white)](#)
[![License](https://img.shields.io/badge/License-MIT-C41E5C?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](LICENSE)
[![AI](https://img.shields.io/badge/AI-Agentic%20Framework-C2530F?style=for-the-badge&logo=openai&logoColor=white)](#)
[![NLP](https://img.shields.io/badge/NLP-Voice%20%2B%20Chat-B8860B?style=for-the-badge&logo=googlemessages&logoColor=white)](#)
[![Survey](https://img.shields.io/badge/Survey-115%20Respondents-10173F?style=for-the-badge&logo=googleforms&logoColor=white)](#)
[![Sponsors](https://img.shields.io/badge/Sponsors-Welcome-C41E5C?style=for-the-badge&logo=githubsponsors&logoColor=white)](https://github.com/sponsors)

<br/>

[![Visitors](https://visitor-badge.laobi.icu/badge?page_id=schedunova.schedunova-frontend&left_color=%2310173F&right_color=%234F3F82&left_text=Total%20Visits)](https://github.com/your-username/ScheduNova-frontend)

<br/>

</div>

---

<div align="center">

## ✦ &nbsp; What is ScheduNova?

</div>

> **ScheduNova** is an agentic AI framework for **behaviour-aware, context-adaptive personal scheduling**. It doesn't just build a calendar — it learns how *you* actually execute tasks, predicts when you're likely to procrastinate, and continuously adapts your schedule around your real-world behaviour.

Most scheduling tools answer: *"When is there time for this task?"*

ScheduNova answers: ***"When is this task most realistically likely to be completed — by you?"***

The system follows a closed-loop architecture:

```
Observe  →  Reason  →  Schedule  →  Monitor  →  Adapt
```

Behavioural history, execution feedback, task-level constraints, contextual signals, and procrastination-risk scores all feed into every scheduling decision. The result is a schedule that is not just temporally feasible — it is behaviourally realistic.

<br/>

---

<div align="center">

## 📊 &nbsp; Results at a Glance

</div>

<div align="center">

| Metric | Baseline | ScheduNova | Improvement |
|:---|:---:|:---:|:---:|
| **Task Completion Rate** | 62.1% | **84.7%** | +22.6 pp |
| **Missed Deadline Rate** | 18.4% | **4.2%** | −77.1% |
| **Procrastination Prediction F1** | — | **0.87** | — |
| **Prediction Accuracy** | — | **88.4%** | — |
| **CSP Conflict Repair Latency** | 4.2 min (manual) | **12.4 ms** | ~20,000× faster |
| **Usability Score** | — | **4.12 / 5** | — |
| **Intelligibility Score** | — | **4.45 / 5** | — |
| **Intelligibility–Trust Correlation** | — | **r = 0.76** | — |

</div>

> Improvement validated by paired Wilcoxon signed-rank test (p < 0.001) across 115 respondents.

<br/>

---

<div align="center">

## 🧠 &nbsp; The Research Problem

</div>

A survey of **115 respondents** (56.5% female, 49.6% aged 18–20) revealed the real scale of scheduling failure in academic environments:

| Behaviour | Respondents | % |
|:---|:---:|:---:|
| Unexpected activities disturb planned schedules | 86 | **74.78%** |
| Too many tasks make prioritisation difficult | 80 | **69.57%** |
| Start assignments closer to deadline than planned | 73 | **63.48%** |
| Reschedule tasks multiple times | 71 | **61.74%** |
| Workload affects ability to follow a schedule | 68 | **59.13%** |
| Social-media distractions affect task completion | 66 | **57.39%** |
| Poor task-duration estimation causes problems | 64 | **55.65%** |

**Spearman correlation analysis** confirmed that these behaviours are deeply linked:

| Variable Pair | ρ | Significance |
|:---|:---:|:---:|
| Task postponement ↔ Starting near deadline | **0.656** | p < 0.001 |
| Starting near deadline ↔ Repeated rescheduling | **0.569** | p < 0.001 |
| Task postponement ↔ Deadline delays | **0.530** | p < 0.001 |
| Task postponement ↔ Repeated rescheduling | **0.529** | p < 0.001 |

Static scheduling can't fix this. Behaviour-aware scheduling can.

<br/>

---

<div align="center">

## 💜 &nbsp; User Acceptance of ScheduNova's Capabilities

</div>

<div align="center">

| Capability | Acceptance |
|:---|:---:|
| Behaviour-specific interventions | **94.78%** |
| Adaptive rescheduling after task failure | **93.91%** |
| AI-assisted decomposition of large goals | **93.04%** |
| Personalised reminders | **90.43%** |
| Explain why a task is high-risk | **86.96%** |
| Automatically prioritise academic tasks | **86.09%** |
| Predict risk of delaying a task | **83.48%** |

</div>

<br/>

---

<div align="center">

## 🏗️ &nbsp; System Architecture

</div>

### The Closed-Loop Scheduling Cycle

```mermaid
flowchart TD
    USER(["👤 User + Context\ntasks · calendar · habits · voice · environment"])

    subgraph BIE["🧠 Behaviour Intelligence Engine — OBSERVE"]
        GA["Goal Analysis Module"]
        PD["Procrastination Detection Module"]
        HL["Habit Learning Module"]
        BM["Behaviour Monitoring Module"]
        RISK["📊 Execution Risk Score  R(tᵢ)"]
        GA & PD & HL & BM --> RISK
    end

    subgraph DIE["💡 Decision Intelligence Engine — REASON"]
        DI["Priority · Deadline · Duration\nProductive Periods · Calendar\nPreferences · Behavioural Risk · History"]
        ACT["High-risk task?\n→ Schedule earlier\n→ Split into sub-units\n→ Add buffer time"]
        DI --> ACT
    end

    subgraph SCHED["📅 Constraint-Based Adaptive Scheduler — SCHEDULE"]
        OBJ["Minimise: deadline violations + execution risk\n+ scheduling conflicts + preference violations"]
        CON["Constraints: Assignment · No Overlap\nDeadline · Calendar · Preferences · Behaviour"]
        OBJ & CON
    end

    subgraph MON["🔍 Execution Monitoring + Feedback — MONITOR"]
        STATES["Completed · Postponed · Cancelled · Ignored\nAccepted Recommendation · Overridden"]
        SIG["Signals → Risk ID · Productivity Mapping\nPreference Recalibration"]
        STATES --> SIG
    end

    subgraph ADAPT["🔄 Continuous Behaviour Model Update — ADAPT"]
        EQ["S(t+1) = F_adapt(S(t), feedback(t))"]
        CSP["Localised CSP repair — 12.4 ms avg\nUnaffected items locked in place"]
        EQ --> CSP
    end

    USER --> BIE
    BIE --> DIE
    DIE --> SCHED
    SCHED --> MON
    MON --> ADAPT
    ADAPT -->|"next cycle"| BIE

    style USER fill:#10173F,color:#fff,stroke:#4F3F82
    style BIE fill:#1a0a2e,color:#fff,stroke:#4F3F82
    style DIE fill:#1a0a2e,color:#fff,stroke:#C2530F
    style SCHED fill:#1a0a2e,color:#fff,stroke:#B8860B
    style MON fill:#1a0a2e,color:#fff,stroke:#C41E5C
    style ADAPT fill:#1a0a2e,color:#fff,stroke:#4F3F82
```

<br/>

---

<div align="center">

## 🤖 &nbsp; Multi-Agent Architecture

</div>

ScheduNova distributes scheduling intelligence across **8 specialised agents** that cooperate rather than compete:

```mermaid
flowchart LR
    subgraph INPUT["📥 Input Layer"]
        UI["User Input\nvoice · text · calendar"]
        CTX["Context Sources\ninternal + external"]
    end

    subgraph AGENTS["🤖 Agent Layer"]
        CA["🗂️ Context Agent\nCollects & organises\ncontextual info"]
        PA["⚡ Priority Agent\nTask importance\n& urgency"]
        GAA["🎯 Goal Analysis Agent\nLinks tasks to\nhigher-level goals"]
        CRA["⚔️ Conflict Resolution Agent\nDetects & repairs conflicts\nCSP · 12.4 ms"]
        SA["📅 Scheduling Agent\nGenerates feasible\ntime-slot assignments"]
        LA["📚 Learning Agent\nUpdates behavioural\nuser model"]
        COMA["💬 Communication Agent\nUser interaction &\nrecommendations"]
        NLP["🗣️ NLP & Intent Agent\nNatural language → structured\nscheduling actions"]
    end

    subgraph CORE["⚙️ Centralised Scheduling Process"]
        CSP["Constraint Solver\nBalances all agent outputs\nagainst scheduling constraints"]
    end

    subgraph OUT["📤 Output"]
        SCHED["Personalised\nAdaptive Schedule"]
        EXP["Explainable\nReasoning"]
    end

    UI --> NLP --> CORE
    CTX --> CA --> CORE
    CA --> PA & GAA
    PA & GAA & CRA & SA & LA & COMA --> CORE
    CORE --> SCHED & EXP
    SCHED -->|"execution feedback"| LA

    style INPUT fill:#10173F,color:#fff,stroke:#4F3F82
    style AGENTS fill:#0d0d1a,color:#fff,stroke:#4F3F82
    style CORE fill:#1a0a2e,color:#fff,stroke:#C41E5C
    style OUT fill:#10173F,color:#fff,stroke:#B8860B
```

<br/>

---

<div align="center">

## 📐 &nbsp; The Math Behind Nova

</div>

**Procrastination / Execution Risk Score**

$$R(t_i) = f(PF_i,\ AD_i,\ DP_i,\ CR_i,\ SA,\ H_i)$$

where `PF` = postponement frequency, `AD` = average delay, `DP` = deadline proximity, `CR` = completion rate, `SA` = schedule adherence, `H` = historical behaviour.

**Scheduling Objective** — multi-objective optimisation:

```mermaid
flowchart TD
    INPUTS["Task tᵢ Input Signals"]

    subgraph RISK_CALC["Execution Risk Estimation"]
        PF["PFᵢ — Postponement Frequency"]
        AD["ADᵢ — Average Delay"]
        DP["DPᵢ — Deadline Proximity"]
        CR["CRᵢ — Completion Rate"]
        SA["SA — Schedule Adherence"]
        HB["Hᵢ — Historical Behaviour"]
        SCORE["R(tᵢ) = f(PF, AD, DP, CR, SA, H)\nExecution Risk Score"]
        PF & AD & DP & CR & SA & HB --> SCORE
    end

    subgraph OBJ["Multi-Objective Scheduling Optimisation"]
        DV["w₁ · DV(S)\nDeadline Violations"]
        ER["w₂ · ER(S)\nExecution Risk"]
        SC["w₃ · SC(S)\nScheduling Conflicts"]
        PV["w₄ · PV(S)\nPreference Violations"]
        COST["minimise  C(S) = w₁·DV + w₂·ER + w₃·SC + w₄·PV"]
        DV & ER & SC & PV --> COST
    end

    subgraph ADAPT_EQ["Dynamic Rescheduling"]
        ST["S(t) — Current Schedule"]
        FB["feedback(t) — Execution Outcomes"]
        ST1["S(t+1) = F_adapt(S(t), feedback(t))"]
        CSP["Localised CSP Repair\nAffected variables only → 12.4 ms"]
        ST & FB --> ST1 --> CSP
    end

    INPUTS --> RISK_CALC
    SCORE --> OBJ
    COST --> ADAPT_EQ

    style RISK_CALC fill:#1a0a2e,color:#fff,stroke:#4F3F82
    style OBJ fill:#1a0a2e,color:#fff,stroke:#C41E5C
    style ADAPT_EQ fill:#1a0a2e,color:#fff,stroke:#B8860B
```

<br/>

---

<div align="center">

## 💬 &nbsp; Explainable Scheduling — Nova in Action

</div>

ScheduNova doesn't just move tasks — it explains *why*, linking every change to observable behavioural evidence:

```
Nova says:

  "I moved 'DSA Assignment' to 6:30 PM from 9:00 PM — similar tasks
   were rescheduled twice after 8 PM. You also have a lab at 8 PM,
   so a 6:30–7:30 PM slot avoids the overlap and gives you buffer
   time before tomorrow's deadline."
```

This transparency is why intelligibility scores (**4.45 / 5**) correlated strongly with user trust (**r = 0.76**). When users understand the reasoning, they follow the schedule.

<br/>

---

<div align="center">

## 🎨 &nbsp; Frontend Pages

</div>

The frontend is a **zero-dependency** pure HTML + CSS + JS application — no frameworks, no build step:

```
ScheduNova-frontend/
├── homepage.html    — Editorial landing page, parallax blobs, stacking feature cards
├── login.html       — Authentication entry
├── signup.html      — User onboarding
├── dashboard.html   — Productivity chart, task schedule, completion tracking
├── nova.html        — Voice / chat interface with the Nova agent
└── settings.html    — Routine config, preferences, behavioural profile
```

**Design system — matched to the research theme:**

| Token | Value | Role |
|:---|:---:|:---|
| `--navy` | `#10173F` | Primary — authority |
| `--pink` | `#C41E5C` | Energy, urgency |
| `--lavender` | `#4F3F82` | Focus, intelligence |
| `--orange` | `#C2530F` | Warmth, action |
| `--yellow` | `#B8860B` | Clarity, insight |
| `--paper` | `#FDFBF7` | Warm off-white base |

Features: glassmorphism UI, smooth lerp scroll, blob parallax, intersection-observer reveals, cursor-tracked ambient glow — all in vanilla CSS/JS.

<br/>

---

<div align="center">

## 🚀 &nbsp; Getting Started

</div>

```bash
# Clone the repo
git clone https://github.com/your-username/ScheduNova-frontend.git
cd ScheduNova-frontend

# No install step needed — open directly
# Use VS Code Live Server, or just double-click homepage.html
open homepage.html
```

**Recommended flow:** `homepage` → `signup` → `dashboard` → `nova` → `settings`

<br/>

---

<div align="center">

## 🔭 &nbsp; Research Roadmap

</div>

```mermaid
timeline
    title ScheduNova Research & Development Roadmap
    section ✅ Phase 1 — Complete
        Behaviour model & logistic regression : Procrastination prediction F1 = 0.87
        CSP constraint-based scheduler : Conflict repair in 12.4 ms
        Frontend — zero-dependency UI : homepage · dashboard · nova · settings
    section 🔄 Phase 2 — Next
        Wearable cognitive-load sensing : PPG · HRV · EDA · sleep staging
        Biological capacity score : Schedule intense work at cognitive peaks
    section 🔄 Phase 3 — Planned
        Privacy-preserving learning : DP-SGD · local-first model updates
        Data retention controls : User-defined retention windows
    section 🔄 Phase 4 — Planned
        Richer behavioural models : Calibrated gradient boosting · SHAP attributions
        Time-dependent risk : Probability shifts as deadline approaches
    section 🔄 Phase 5 — Planned
        Ecosystem integrations : Google Calendar · Notion · Outlook · messaging
        Multimodal accessibility : Voice + text confirm · keyboard quick-actions
    section 🔄 Phase 6 — Planned
        Longitudinal evaluation : Full-semester study · finals week stress testing
        Subgroup analysis : Chronic procrastinators vs disciplined users
```

<br/>

---

<div align="center">

## 💜 &nbsp; Sponsor ScheduNova

</div>

ScheduNova is independent research exploring what truly intelligent personal scheduling looks like. The core insight — *treating procrastination risk as a first-class scheduling variable* — has measurable, statistically significant impact. Your sponsorship keeps this research open and moving forward.

<div align="center">

| | What your support funds |
|:---:|:---|
| 🔬 | **AI research** — advancing the behaviour-aware scheduling engine |
| 📱 | **Mobile app** — iOS and Android with real-time agent interaction |
| 🔗 | **Integrations** — Google Calendar, Notion, Outlook, messaging |
| 🧪 | **Longitudinal studies** — semester-long real-world evaluation |
| 🔐 | **Privacy-preserving learning** — local-first DP model updates |
| 📖 | **Open source** — keeping core modules public and documented |

</div>

<br/>

<div align="center">

[![Sponsor](https://img.shields.io/badge/%E2%9D%A4%EF%B8%8F%20Sponsor%20ScheduNova-GitHub%20Sponsors-C41E5C?style=for-the-badge&logo=githubsponsors&logoColor=white)](https://github.com/sponsors)

</div>

<br/>

> *"Incorporating execution behaviour into scheduling decisions can produce schedules that are not only temporally feasible but more closely aligned with how an individual actually works."*
> — ScheduNova Research Paper

<br/>

---

<div align="center">

## 📄 &nbsp; License &nbsp;·&nbsp; Contributing

</div>

Released under the **MIT License**. Contributions welcome across UI, AI, docs, and accessibility.

```bash
git checkout -b feature/your-idea
# Keep the zero-dependency philosophy for the frontend
# No frameworks · No bundlers · The simplicity is intentional
```

<br/>

---

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=130&section=footer&text=Plan%20Less.%20Live%20More.&fontSize=28&fontColor=fff&animation=twinkling&fontAlignY=65" width="100%"/>

<br/>

**Built with care — ScheduNova Research Team**

[![GitHub](https://img.shields.io/badge/GitHub-ScheduNova-10173F?style=flat-square&logo=github&logoColor=white)](#)
&nbsp;·&nbsp;
[![Research](https://img.shields.io/badge/Paper-Agentic%20AI%20Scheduling-4F3F82?style=flat-square&logo=semanticscholar&logoColor=white)](#)
&nbsp;·&nbsp;
[![Contact](https://img.shields.io/badge/Email-hello@schedunova.io-C41E5C?style=flat-square&logo=gmail&logoColor=white)](mailto:hello@schedunova.io)

<br/>

*If ScheduNova has inspired you, a ⭐ means more than you know.*

</div>
