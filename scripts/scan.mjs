#!/usr/bin/env node
/**
 * LinkedIn 海外自动扫描 — 复用 Edge 登录态副本，无人值守
 * 每周由 weekly-report.mjs 调用，结果写入 pipeline-overseas.md
 */

import { chromium } from 'playwright';
import { writeFileSync, mkdirSync, existsSync, cpSync, rmSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { homedir } from 'os';
import { join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA = resolve(__dirname, 'data');
const OUT = resolve(DATA, 'pipeline-overseas.md');
mkdirSync(DATA, { recursive: true });

const SEARCHES = [
  // SG
  { name: 'SG-PE', url: 'https://www.linkedin.com/jobs/search/?keywords=Investment%20Director%20Private%20Equity&location=Singapore&f_TPR=r2592000' },
  { name: 'SG-ESG', url: 'https://www.linkedin.com/jobs/search/?keywords=ESG%20Carbon%20Sustainable&location=Singapore&f_TPR=r2592000' },
  // UAE
  { name: 'UAE-PE', url: 'https://www.linkedin.com/jobs/search/?keywords=Investment%20Director%20Private%20Equity&location=Dubai%20UAE&f_TPR=r2592000' },
  { name: 'UAE-ESG', url: 'https://www.linkedin.com/jobs/search/?keywords=ESG%20Carbon%20Sustainable&location=Abu%20Dhabi%20UAE&f_TPR=r2592000' },
  // UK
  { name: 'UK-PE', url: 'https://www.linkedin.com/jobs/search/?keywords=Investment%20Director%20PE%20Real%20Estate&location=London%20UK&f_TPR=r2592000' },
  { name: 'UK-ESG', url: 'https://www.linkedin.com/jobs/search/?keywords=ESG%20Carbon%20Green%20Finance&location=London&f_TPR=r2592000' },
  // HK (from portals.yml)
  { name: 'HK-PE', url: 'https://www.linkedin.com/jobs/search/?keywords=Investment%20Director%20PE%20Real%20Estate&location=Hong%20Kong&f_TPR=r2592000' },
  { name: 'HK-ESG', url: 'https://www.linkedin.com/jobs/search/?keywords=ESG%20Carbon%20Green%20Finance&location=Hong%20Kong&f_TPR=r2592000' },
  { name: 'HK-CoSec', url: 'https://www.linkedin.com/jobs/search/?keywords=Company%20Secretary%20Board%20Secretary&location=Hong%20Kong&f_TPR=r2592000' },
  { name: 'HK-Distressed', url: 'https://www.linkedin.com/jobs/search/?keywords=Distressed%20Restructuring%20NPL&location=Hong%20Kong&f_TPR=r2592000' },
  { name: 'HK-FamOffice', url: 'https://www.linkedin.com/jobs/search/?keywords=Family%20Office%20Wealth%20Management&location=Hong%20Kong&f_TPR=r2592000' },
  // SZ
  { name: 'SZ-PE', url: 'https://www.linkedin.com/jobs/search/?keywords=Investment%20Director%20PE%20Fund&location=Shenzhen&f_TPR=r2592000' },
  { name: 'SZ-ESG', url: 'https://www.linkedin.com/jobs/search/?keywords=ESG%20Carbon%20Green%20Finance&location=Shenzhen&f_TPR=r2592000' },

  // ====== HK 本地招聘平台 ======
  { name: 'HK-Indeed-PE', url: 'https://hk.indeed.com/jobs?q=Investment+Director+Private+Equity&l=Hong+Kong&fromage=14&sort=date' },
  { name: 'HK-Indeed-ESG', url: 'https://hk.indeed.com/jobs?q=ESG+Carbon+Green+Finance&l=Hong+Kong&fromage=14&sort=date' },
  { name: 'HK-Indeed-CoSec', url: 'https://hk.indeed.com/jobs?q=Company+Secretary+Board+Secretary&l=Hong+Kong&fromage=14&sort=date' },
  { name: 'HK-CTgoodjobs-PE', url: 'https://www.ctgoodjobs.hk/ctjob/listing/search?keywords=Investment+Director+Private+Equity&locations=HKG' },
  { name: 'HK-CTgoodjobs-ESG', url: 'https://www.ctgoodjobs.hk/ctjob/listing/search?keywords=ESG+Carbon+Green+Finance&locations=HKG' },
  { name: 'HK-CPJobs-PE', url: 'https://www.cpjobs.com/hk/search?q=Investment+Director+Private+Equity' },
];

const EDGE_PROFILE = join(homedir(), 'AppData', 'Local', 'Microsoft', 'Edge', 'User Data');
const TEMP_PROFILE = join(homedir(), 'AppData', 'Local', 'Temp', 'career-ops-edge-profile');

async function main() {
  console.log('🔍 LinkedIn 海外自动扫描...\n');

  // Step 1: 复制 Edge 用户配置（避免"正在使用"的锁）
  console.log('  Copying Edge profile...');
  try {
    if (existsSync(TEMP_PROFILE)) rmSync(TEMP_PROFILE, { recursive: true, force: true });
    cpSync(EDGE_PROFILE, TEMP_PROFILE, { 
      recursive: true,
      filter: (src) => !src.includes('Cache') && !src.includes('GPUCache') && !src.includes('Code Cache') 
    });
    console.log('  Profile copied');
  } catch(e) {
    console.log('  Profile copy failed:', e.message);
    console.log('  Falling back to fresh session (login may be required)');
  }

  // Step 2: 启动浏览器（用复制的配置）
  let browser;
  try {
    browser = await chromium.launchPersistentContext(
      existsSync(TEMP_PROFILE) ? TEMP_PROFILE : undefined,
      { headless: true, channel: 'msedge' }
    );
  } catch(e) {
    console.log('  Browser launch failed:', e.message.substring(0,80));
    // Fallback: headless new context
    browser = await chromium.launch({ headless: true, channel: 'msedge' });
    browser = await browser.newContext();
  }

  const page = await browser.newPage();
  const allJobs = [];

  // Step 3: 逐条搜索
  for (const s of SEARCHES) {
    try {
      await page.goto(s.url, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await page.waitForTimeout(4000);

      const jobs = await page.evaluate(() => {
        const results = [];
        const seen = new Set();
        // Multi-platform selectors: LinkedIn, Indeed, CTgoodjobs, CPJobs
        const selectors = [
          'a[href*="/jobs/view/"]',           // LinkedIn
          'a[data-jk]',                         // Indeed
          'h2.jobTitle a, .jobTitle a',         // Indeed v2
          '.job-item a[href*="/job/"]',          // CTgoodjobs
          '.listing-item a[href*="/job/"]',      // CTgoodjobs v2
          '.search-result a[href*="/job/"]',     // CPJobs
          '.job-card a[href*="/job/"]',          // CPJobs v2
          'a[href*="/rc/clk"]',                  // Indeed redirect
        ];
        for (const sel of selectors) {
          document.querySelectorAll(sel).forEach(a => {
            const href = a.href;
            if (!href || seen.has(href) || href === window.location.href) return;
            seen.add(href);
            const title = (a.getAttribute('title') || a.getAttribute('aria-label') || a.querySelector('span')?.textContent || a.textContent || '').trim();
            if (title && title.length > 5 && !/(?i)(intern|junior|graduate)/i.test(title)) {
              results.push({ title: title.substring(0, 100), url: href });
            }
          });
          if (results.length >= 10) break; // Stop once we have enough
        }
        return results.slice(0, 15);
      });

      jobs.forEach(j => { j.source = s.name; allJobs.push(j); });
      console.log(`  ${s.name}: ${jobs.length} jobs`);
    } catch(e) {
      console.log(`  ${s.name}: ERROR - ${e.message.substring(0,50)}`);
    }
  }

  await browser.close();

  // Step 4: 清理临时配置
  try { rmSync(TEMP_PROFILE, { recursive: true, force: true }); } catch {}

  // Step 5: 写入 pipeline
  const lines = [
    '# Pipeline — Overseas',
    `# ${new Date().toISOString().split('T')[0]} (auto-scan)`,
    '',
    `Total: **${allJobs.length}** jobs from Singapore / Dubai / London`,
    '',
  ];
  const cats = {};
  allJobs.forEach(j => { const c = j.source; if (!cats[c]) cats[c] = []; cats[c].push(j); });
  for (const [cat, jobs] of Object.entries(cats)) {
    lines.push(`### ${cat} (${jobs.length})`);
    jobs.forEach(j => lines.push(`- [ ] ${j.url} | ${j.title}`));
    lines.push('');
  }
  writeFileSync(OUT, lines.join('\n'), 'utf-8');

  console.log(`\n✅ Saved: ${OUT} (${allJobs.length} jobs)`);
}

main().catch(e => { console.error('❌', e.message); process.exit(1); });
