<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18+-339933?logo=node.js" alt="Node">
  <img src="https://img.shields.io/badge/Playwright-Edge-2EAD33" alt="Playwright">
  <img src="https://img.shields.io/badge/License-MIT-blue" alt="MIT">
</p>

# CV Ops

> Your CV is the search query. Your LLM is the evaluator. Your data stays local.

Drop in your resume. The system reads your experience, generates cross-platform searches, scores every match with YOUR LLM, and delivers a weekly dashboard.

---

## Why this exists

Every open-source job tool assumes you are a software engineer applying in English to US remote roles.

This one does not.

| You need | career-ops | LinkedIn | **CV Ops** |
|----------|-----------|----------|-------------|
| Chinese JD matching | No | No | **Yes** (Liepin + BOSS) |
| Your own LLM | Claude only | No | **Any** (OpenAI/DeepSeek/Gemini) |
| CV-adaptive search | Manual config | No | **Reads your CV** |
| Multi-platform | ATS only | LinkedIn only | **4 platforms unified** |
| Data stays local | Yes | No | **Yes** |
| Weekly auto dashboard | No | No | **Yes** |
| Any profession | Hardcoded SE | No | **Yes** |

**The gap**: Chinese professionals going global. Global professionals targeting China. Senior roles that are not posted as "Software Engineer". Privacy-conscious executives. No tool covered this intersection — until now.

---

## Quick Start

```bash
git clone https://github.com/Justinjchen-Cornell/cv-ops.git && cd cv-ops && npm install
cp config/profile.example.yml config/profile.yml  # Edit with your details
node scripts/setup.mjs   # Reads your CV -> generates search strategy
node scripts/scan.mjs    # Search all platforms
node scripts/report.mjs  # Dashboard + weekly report
```

**Prerequisites**: Node 18+ · Edge browser (logged into LinkedIn) · Python 3.11+ (for Liepin) · Your LLM API key

---

## Architecture

```
cv.md  ->  setup.mjs  ->  auto-generated searches
                              |
LinkedIn(19) + Liepin(10) + Indeed(3) + CTgoodjobs(2)
                              |
                     pipeline.md (unified)
                     /        |                    match.mjs   report.mjs   liepin apply
           (LLM score)  (dashboard)  (auto-submit)
```

---

## Features

**CV-First** — Reads your CV, extracts industries and skills, generates tailored searches. PE veteran gets different queries than backend engineer.

**Multi-Market** — Hong Kong · Singapore · Shenzhen · Chengdu · Dubai · London. Bilingual (CN+EN) JD matching.

**LLM-Powered** — Configure your own API key. Each JD scored on 5 dimensions. ~0.01 RMB per evaluation.

**Weekly Dashboard** — Windows Task Scheduler runs every Monday 18:55. HTML dashboard with Top 15, geographic breakdown, market insights.

**Privacy-First** — CV on your machine. LLM API key is yours. No SaaS. No analytics. No tracking.

---

## Supported Markets

| Market | LinkedIn | Liepin | Indeed | CTgoodjobs |
|--------|----------|--------|--------|------------|
| Hong Kong | Yes | Yes | Yes | Yes |
| Singapore | Yes | - | - | - |
| Shenzhen | Yes | Yes | - | - |
| Chengdu | Yes | Yes | - | - |
| Dubai | Yes | - | - | - |
| London | Yes | - | - | - |

---

## Configuration

```yaml
# config/profile.yml
full_name: "Your Name"
target_roles: ["Investment Director", "Board Secretary"]
location_preferred: ["Hong Kong", "Singapore"]

llm:
  provider: "openai"       # openai | deepseek | gemini | anthropic | custom
  model: "gpt-4o-mini"
  api_key: "${LLM_KEY}"
```

---

## Who is this for

- Finance professionals targeting HK, Singapore, cross-border roles
- Chinese professionals going global (bilingual, multi-market)
- Senior executives who need privacy
- Anyone who wants their CV to do the searching

## Who is this NOT for

- Mass-appliers wanting to spray 500 applications
- Entry-level job seekers (the scoring favors experienced candidates)
- People who prefer SaaS over local tools

---

## Philosophy

Job tools optimize for volume. This optimizes for fit. Your experience should not be reduced to 3 keywords in a search box. The system reads what you have actually done, finds where it is valued, and tells you why.

---

## License

MIT

<p align="center"><sub>Built by someone who needed this and could not find it.</sub></p>
