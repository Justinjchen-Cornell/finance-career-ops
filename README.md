<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18+-339933?logo=node.js" alt="Node">
  <img src="https://img.shields.io/badge/License-MIT-blue" alt="MIT">
  <img src="https://img.shields.io/badge/Privacy-First-darkgreen" alt="Privacy">
  <img src="https://img.shields.io/badge/Your%20LLM-Your%20Rules-purple" alt="LLM">
</p>

<p align="center">
  <h1 align="center">🕶️ Stealth CV</h1>
  <p align="center"><b>Your job hunt. Invisible.</b></p>
</p>

---

> Searching for a job without your boss, colleagues, or LinkedIn network finding out.
> Stealth CV runs on your machine. Your data. Your LLM. Your rules.

---

## The problem with every job platform

| Platform | What they know | Who else knows |
|----------|---------------|----------------|
| LinkedIn Premium | Your search history, profile views, #OpenToWork badge | Recruiters, your network, your boss |
| 猎聘 VIP | Your resume, salary expectations, browsing history | HR at every company you apply to |
| Indeed/Glassdoor | What jobs you click, how long you look | Advertisers, data brokers |
| External recruiters | Your CV, salary, motivations | Whom they decide to share with |

**Every click tells a story. Every platform keeps the receipts.**

Stealth CV changes that. Everything runs locally. Your CV never leaves your drive. Your LLM API key is your own. The only person who knows you are looking — is you.

---

## What it does — in 42 seconds

```
1. You drop in your CV           →  System reads your experience
2. You set target cities & roles  →  Generates cross-platform searches
3. Every Monday, auto-scan        →  4 platforms, 6 markets, 0 traces
4. Your LLM scores every match    →  Top 15 on a local dashboard
5. You apply to the ones you want →  Nobody else knows
```

---

## vs LinkedIn Premium — the numbers

| | LinkedIn Premium | Stealth CV |
|---|---|---|
| Annual cost | 00 | /usr/bin/bash |
| Platforms searched | 1 | 4 |
| Who sees your activity | LinkedIn + recruiters + your network | Nobody |
| Your data location | LinkedIn servers | Your machine |
| Chinese JD support | No | Yes |
| Auto-scan (weekly) | No | Yes |
| LLM evaluation | No | Yes (your API key) |
| Interview prep | No | Yes (behavioral + technical + case) |
| Works for any profession | Yes | Yes — reads YOUR CV |

---

## One-line pitch (use these)

> *"LinkedIn Premium, but private. And free."*

> *"Your CV scouts 4 job platforms. Nobody sees you looking."*

> *"The only person who knows you are job hunting — is you."*

---

## Quick Start

```bash
git clone https://github.com/Justinjchen-Cornell/finance-career-ops.git
cd finance-career-ops && npm install
cp config/profile.example.yml config/profile.yml   # 30 seconds
node scripts/setup.mjs   # Reads your CV -> builds search strategy
node scripts/scan.mjs    # First scan
node scripts/report.mjs  # Open dashboard
```

**Prerequisites**: Node 18+ · Edge browser · Python 3.11+ (Liepin) · Your LLM API key

---

## Real-world use case

> *"I am a PE veteran in Chengdu. I wanted to explore opportunities in Hong Kong and Singapore — but my industry is small. Everyone knows everyone. If my CV hit a recruiter's desk, my current partners would know within 48 hours."*
>
> *Stealth CV let me search across 4 platforms, score 270+ jobs with my own LLM, and apply only to the 15 that truly matched. Nobody knew until I chose to tell them."*

---

## How it works (under the hood)

```
  cv.md           profile.yml
     |                |
     v                v
  setup.mjs ──> auto-generated searches
                    |
     .──────────────┼──────────────.
     v              v              v
  LinkedIn(19)  Liepin(10)   Indeed+CTgoodjobs(6)
     |              |              |
     '──────────────┼──────────────'
                    v
            pipeline.md (unified, deduped)
                    |
        .───────────┼───────────.
        v           v           v
    match.mjs   report.mjs   interview-prep
   (LLM score)  (dashboard)  (mock interview)
```

---

## Supported markets

| Market | LinkedIn | Liepin | Indeed | CTgoodjobs |
|--------|----------|--------|--------|------------|
| Hong Kong | Yes | Yes | Yes | Yes |
| Singapore | Yes | - | - | - |
| Shenzhen | Yes | Yes | - | - |
| Chengdu | Yes | Yes | - | - |
| Dubai | Yes | - | - | - |
| London | Yes | - | - | - |

---

## Interview prep that actually prepares you

```
You: "I want to practice for a Cushman & Wakefield MD interview"
AI:  "Walk me through your largest structured finance deal."
You: "13 billion RMB, 4-party consortium, equity+debt hybrid..."
AI:  "Good. Now — what was the LTV? What did the most skeptical LP
      object to? What did you say that changed their mind?"
You: "..."
AI:  "Score: 6/10. You have the numbers but you are not telling the
      *story*. Try again — this time lead with the conflict."
```

Three modes: Behavioral (STAR deep-dive) · Technical (deal structure) · Case (live scenario).

---

## Configuration

```yaml
# config/profile.yml — this is all you need
full_name: "Your Name"
target_roles: ["Investment Director", "Engineering Manager"]
location_preferred: ["Hong Kong", "Singapore"]

llm:
  provider: "deepseek"       # openai | deepseek | gemini | anthropic
  model: "deepseek-chat"
  api_key: "${LLM_KEY}"     # your key. your cost. ~0.01 RMB/match.
```

---

## Why open source

Because your job search data should not be a SaaS subscription. Because you should control who sees what. Because the best headhunter is the one that works for you — not for a platform.

---

## Roadmap

| Done | Building |
|------|----------|
| Multi-platform stealth scan | BOSS直聘 integration |
| CV-adaptive search generation | WeChat push notifications |
| LLM scoring (any provider) | One-click deploy script |
| Weekly dashboard | Application tracker |
| Liepin auto-apply | Salary benchmark |
| Interview prep (3 modes) | Company background auto-check |

---

<p align="center">
  <b>MIT License</b> · Star if it helps you · Share your story
</p>
<p align="center">
  <sub>Built by someone who needed this and could not find it. Now yours.</sub>
</p>
