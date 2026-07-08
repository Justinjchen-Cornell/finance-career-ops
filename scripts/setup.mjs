#!/usr/bin/env node
/**
 * 通用配置器 — 适配任何人、任何行业
 * 输入: profile.yml (+ cv.md 可选)
 * 输出: 个性化搜索策略 + Dashboard 建议
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';  
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROFILE_PATH = resolve(__dirname, '../config/profile.yml');
const CV_PATH = resolve(__dirname, '../cv.md');

// ====== 1. Read inputs ======
if (!existsSync(PROFILE_PATH)) {
  console.log('❌ config/profile.yml not found');
  console.log('   cp config/profile.example.yml config/profile.yml');
  console.log('   Then edit it with your details.');
  process.exit(1);
}

// Simple YAML reader (no dependency needed)
function readYAML(text) {
  const obj = {};
  let currentKey = null;
  let currentList = null;
  for (const line of text.split('\n')) {
    if (line.trim() === '' || line.trim().startsWith('#')) continue;
    const indent = line.match(/^(\s*)/)[1].length;
    const trimmed = line.trim();
    
    if (trimmed.startsWith('- ') && currentList !== null) {
      currentList.push(trimmed.substring(2).replace(/['"]/g, ''));
      continue;
    }
    
    const kv = trimmed.match(/^(\w[\w_]*):\s*(.*)/);
    if (kv) {
      const key = kv[1];
      let value = kv[2].replace(/['"]/g, '').trim();
      if (value === '') { currentKey = key; currentList = []; obj[key] = currentList; }
      else if (value === '[]' || value === '{}') { obj[key] = []; currentList = []; currentKey = key; }
      else { obj[key] = value; currentList = null; }
    }
  }
  return obj;
}

const profile = readYAML(readFileSync(PROFILE_PATH, 'utf-8'));
if (!profile.full_name) {
  console.log('❌ profile.yml missing full_name field');
  process.exit(1);
}

console.log('👤 ' + profile.full_name);
console.log('📍 ' + (profile.location || '?'));

// ====== 2. Extract from CV (if available) ======
let cvKeywords = [];
if (existsSync(CV_PATH)) {
  const cv = readFileSync(CV_PATH, 'utf-8');

  // Extract ALL capitalized multi-word phrases as potential skills/industries
  const phrases = cv.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+\b/g) || [];
  cvKeywords = [...new Set(phrases)].slice(0, 30);

  // Also extract things in backticks, quotes, and bullet points
  const backticked = cv.match(/`([^`]+)`/g) || [];
  backticked.forEach(b => cvKeywords.push(b.replace(/`/g, '')));

  // Extract lines starting with "Skills:", "Expertise:", etc.
  const skillLines = cv.match(/(?:Skills|Expertise|Competenc|Proficienc).*?\n([\s\S]*?)(?:\n\n|\n#|$)/i);
  if (skillLines) {
    skillLines[1].split(/[,;\n]/).forEach(s => {
      const cleaned = s.replace(/^[-*\s]+/, '').trim();
      if (cleaned.length > 3) cvKeywords.push(cleaned);
    });
  }

  cvKeywords = [...new Set(cvKeywords)].filter(k => k.length > 3 && k.length < 60);
  console.log('📄 CV keywords: ' + cvKeywords.slice(0, 10).join(', ') + (cvKeywords.length > 10 ? '...' : ''));
}

// ====== 3. Build search strategy from target_roles × locations ======
const targetRoles = profile.target_roles || profile.roles || ['Investment Director', 'Fund Manager'];
const locations = profile.location_preferred || profile.locations || ['Hong Kong'];
const industries = profile.industries || [];

// Use CV keywords to enrich role searches
const roleKeywords = targetRoles.map(r => {
  // Check if CV keywords contain related terms
  const related = cvKeywords.filter(k =>
    k.toLowerCase().includes(r.toLowerCase().split(' ')[0]) ||
    r.toLowerCase().includes(k.toLowerCase().split(' ')[0])
  );
  return { role: r, related: related.slice(0, 3) };
});

// ====== 4. Generate platform-specific searches ======
const searches = { linkedin: [], liepin: [], indeed: [] };

// Location name mapping
const cityNames = {
  'Hong Kong': { en: 'Hong Kong', cn: '香港' },
  'Singapore': { en: 'Singapore', cn: '新加坡' },
  'Shenzhen': { en: 'Shenzhen', cn: '深圳' },
  'Chengdu': { en: 'Chengdu', cn: '成都' },
  'Dubai': { en: 'Dubai', cn: '迪拜' },
  'London': { en: 'London', cn: '伦敦' },
  'Beijing': { en: 'Beijing', cn: '北京' },
  'Shanghai': { en: 'Shanghai', cn: '上海' },
};

for (const loc of locations) {
  const city = cityNames[loc] || { en: loc, cn: loc };

  for (const rk of roleKeywords) {
    // LinkedIn: role keyword search
    const linkedinQuery = rk.role.replace(/\s+/g, '%20');
    searches.linkedin.push({
      name: `${city.en}-${rk.role.substring(0, 15)}`,
      url: `https://www.linkedin.com/jobs/search/?keywords=${linkedinQuery}&location=${encodeURIComponent(city.en)}&f_TPR=r2592000`
    });

    // Indeed HK
    if (city.en === 'Hong Kong') {
      searches.indeed.push({
        name: `Indeed-${rk.role.substring(0, 12)}`,
        url: `https://hk.indeed.com/jobs?q=${linkedinQuery}&l=${encodeURIComponent(city.en)}&fromage=14&sort=date`
      });
    }
  }

  // Liepin (Chinese markets only)
  if (['香港', '深圳', '成都', '北京', '上海'].includes(city.cn)) {
    targetRoles.forEach(role => {
      searches.liepin.push({ city: city.cn, kw: role, name: `${city.cn}-${role.substring(0, 10)}` });
    });
  }
}

// ====== 5. Write generated config ======
const outDir = resolve(__dirname, '../config/generated');
mkdirSync(outDir, { recursive: true });

writeFileSync(resolve(outDir, 'search-queries.json'), JSON.stringify(searches, null, 2), 'utf-8');

// ====== 6. Dashboard insights (universal) ======
const insights = [
  { icon: '🎯', text: `Primary target: ${locations[0]} — ${targetRoles[0]}`, type: 'fire' },
  { icon: '📊', text: `${searches.linkedin.length} LinkedIn + ${searches.liepin.length} Liepin + ${searches.indeed.length} indeed searches configured`, type: 'tip' },
];
if (cvKeywords.length > 0) {
  insights.push({ icon: '💡', text: `CV-detected: ${cvKeywords.slice(0, 5).join(', ')}`, type: 'tip' });
}
insights.push({ icon: '✅', text: 'Run scripts/report.mjs weekly', type: 'fire' });

writeFileSync(resolve(outDir, 'insights.json'), JSON.stringify(insights, null, 2), 'utf-8');

// ====== 7. Summary ======
console.log('\n✅ Configuration generated:');
console.log('   LinkedIn searches:', searches.linkedin.length);
console.log('   猎聘 searches:', searches.liepin.length);
console.log('   Indeed HK searches:', searches.indeed.length);
console.log('   CV keywords extracted:', cvKeywords.length);
console.log('\n📋 Generated files:');
console.log('   config/generated/search-queries.json');
console.log('   config/generated/insights.json');
console.log('\nNext: node scripts/scan.mjs && node scripts/report.mjs');
