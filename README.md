<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18+-339933?logo=node.js" alt="Node">
  <img src="https://img.shields.io/badge/Playwright-Edge-2EAD33" alt="Playwright">
  <img src="https://img.shields.io/badge/License-MIT-blue" alt="MIT">
  <img src="https://img.shields.io/badge/Privacy-First-green" alt="Privacy">
</p>

# CV Ops

> **Your private AI headhunter.** Searches across platforms. Scores with your LLM. Prepares you for interviews. Nobody knows you are looking.

---

## The problem

You are a professional who wants to explore opportunities — but you cannot let your current employer, colleagues, or industry contacts know.

LinkedIn Premium broadcasts your activity. Recruiters share your resume without asking. Job boards sell your data. Every click leaves a trace.

**CV Ops runs on your machine. Your data stays yours.**

---

## What it does

| Step | What happens |
|------|-------------|
| 1. Drop in your CV | System reads your experience, extracts skills and industries |
| 2. Auto-generate searches | Creates tailored queries across LinkedIn + Liepin + Indeed + CTgoodjobs |
| 3. Weekly scan | Windows Task Scheduler runs every Monday — finds what is new |
| 4. LLM scores matches | Your own API key. Your own model. ~0.01 RMB per JD |
| 5. Dashboard with insights | Top 15 matches, geo breakdown, market trends, action items |
| 6. Interview prep | AI relentlessly grills you on your STAR stories before the real thing |

---

## Why this, not LinkedIn Premium

| | LinkedIn Premium | CV Ops |
|---|---|---|
| Your data | On their servers | **On your machine** |
| Who knows you are looking | LinkedIn, recruiters, your network | **Nobody** |
| Platforms searched | LinkedIn only | **4 platforms** (LinkedIn + Liepin + Indeed + CTgoodjobs) |
| Chinese JD support | No | **Yes** — bilingual CN+EN |
| LLM evaluation | No | **Yes** — your own API key |
| Weekly automation | No | **Yes** — Monday 18:55 auto-run |
| Costs | 00/year | **Free** + your LLM API costs |
| Works for any profession | Yes | **Yes** — reads YOUR CV, not hardcoded |

---

## Quick Start

```bash
git clone https://github.com/Justinjchen-Cornell/finance-career-ops.git
cd finance-career-ops && npm install
cp config/profile.example.yml config/profile.yml
node scripts/setup.mjs   # Reads CV -> generates search strategy
node scripts/scan.mjs    # Search all platforms
node scripts/report.mjs  # Dashboard + weekly report
```

**Prerequisites**: Node 18+ · Edge browser · Python 3.11+ · Your LLM API key

---

## How the interview prep works

```
You: "I want to practice for a Cushman & Wakefield MD interview"
AI:  "Walk me through your biggest structured finance deal."
You: "In 2018, I led a 13 billion RMB acquisition..."
AI:  "Interesting. But specifically — what was the LTV ratio, and
      how did you convince the most skeptical LP?"
You: "The LTV was 55%. The skeptical LP was Sichuan Development..."
AI:  "Score: 7/10. Good on numbers, vague on stakeholder management.
      Let me push deeper — what did you say that changed their mind?"
```

The AI adapts difficulty. Strong answers get harder follow-ups. Weak spots get coached.

---

## Features

- **CV-First**: Reads your resume, generates tailored searches. PE veteran gets different queries than backend engineer.
- **Multi-Platform**: LinkedIn + Liepin + Indeed + CTgoodjobs. 19 automated searches across 6 markets.
- **Privacy by Design**: No cloud. No tracking. Your CV and LLM API key stay on your machine.
- **LLM Scoring**: OpenAI, DeepSeek, Gemini, Anthropic — plug in whatever you use.
- **Weekly Dashboard**: HTML dashboard with Top 15, geographic breakdown, market insights.
- **Interview Prep**: Relentless mock interviewer. Behavioral, technical, and case modes.
- **Auto-Apply**: Liepin one-click apply for high-match positions (獵聘 CLI).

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
full_name: "Your Name"
target_roles: ["Investment Director", "Board Secretary"]
location_preferred: ["Hong Kong", "Singapore"]

llm:
  provider: "deepseek"
  model: "deepseek-chat"
  api_key: "${LLM_KEY}"
```

---

## Who is this for

- Professionals who cannot afford their job search to be public
- Chinese professionals targeting global roles
- Senior executives (Director/VP/MD level)
- Anyone who wants their CV to do the work

---

## License

MIT

<p align="center"><sub>Built by someone who needed this and could not find it. Now open source.</sub></p>
