#!/usr/bin/env node
import { execSync } from 'child_process';
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const LP = resolve(__dirname, '../liepin-cil-main/.venv/Scripts/python.exe');
const REPORTS = resolve(__dirname, 'reports');
const today = new Date();
const dateStr = today.toISOString().split('T')[0];
const OUT = resolve(REPORTS, 'weekly-' + dateStr + '.md');
mkdirSync(REPORTS, { recursive: true });

const SEARCHES = [
  ['投资总监 私募 PE','香港','HK-PE'],['董事会秘书 投资者关系','香港','HK-董秘'],
  ['ESG 碳中和 绿色金融','香港','HK-ESG'],['基金经理 首席投资官','香港','HK-基金'],
  ['投资总监 私募 PE','深圳','SZ-PE'],['ESG 碳中和','深圳','SZ-ESG'],
  ['投资总监 基金总经理','成都','CD-投资'],['董事会秘书','成都','CD-董秘'],
  ['AI 人工智能 战略 投资 董秘','深圳','SZ-AI'],['AI 人工智能 投资 董秘 财务','成都','CD-AI'],
];

console.log('🔍 LinkedIn 海外自动扫描...');
try {
  execSync('node "' + resolve(__dirname, 'scan-linkedin-auto.mjs') + '"',
    { encoding:'utf-8', timeout:180000, stdio:'pipe', windowsHide:true });
  console.log('  LinkedIn scan complete');
} catch(e) { console.log('  LinkedIn scan skipped (will use cached data)'); }

let all = [];
for (const [kw, city, label] of SEARCHES) {
  try {
    const r = execSync('set PYTHONIOENCODING=utf-8 && "' + LP + '" -m liepin_cli.main job search --job-name "' + kw + '" --address "' + city + '" --page 0 --output json',
      { encoding:'utf-8', timeout:30000, stdio:['pipe','pipe','pipe'], windowsHide:true });
    const d = JSON.parse(r);
    (d?.data?.list||[]).forEach(j => all.push({
      title:j.jobName,company:j.company,location:j.location||city,salary:j.salary,url:j.jobDetailUrl,source:'liepin',label
    }));
  } catch {}
}

for (const f of ['pipeline.md','pipeline-overseas.md']) {
  const p = resolve(__dirname, 'data', f);
  if (!existsSync(p)) continue;
  const re = /- \[[ x]\] (https?:\/\/[^\s|]+) \| (.+)/g;
  for (const m of readFileSync(p,'utf-8').matchAll(re)) {
    const parts = m[2].split('|').map(s=>s.trim()).filter(Boolean);
    all.push({url:m[1],company:parts[0]||'',title:parts[1]||parts[0]||'',location:parts[2]||'',source:f.replace('.md','')});
  }
}

const seen = new Set();
all = all.filter(j => { const k = j.url||j.company+'-'+j.title; if(!k||seen.has(k))return false; seen.add(k);return true; });
// 地理统计
const lpCount = all.filter(j=>j.source==='liepin').length;
const liCount = all.filter(j=>j.source!=='liepin').length;
const hkCount = all.filter(j=>(j.location||'').includes('香港')||(j.location||'').includes('Hong')).length;
const sgCount = all.filter(j=>(j.location||'').includes('Singapore')||(j.location||'').includes('新加')).length;
const szCount = all.filter(j=>(j.location||'').includes('深圳')).length;
const cdCount = all.filter(j=>(j.location||'').includes('成都')).length;
const uaeCount = all.filter(j=>(j.location||'').includes('Dubai')||(j.location||'').includes('Abu')).length;
const ukCount = all.filter(j=>(j.location||'').includes('London')||(j.location||'').includes('United')).length;

all.sort((a,b) => {
  const score = j => { const t=(j.title||'').toLowerCase();
    if(t.includes('董事')||t.includes('秘书')||t.includes('md')||t.includes('managing'))return 1;
    if(t.includes('director')||t.includes('vp')||t.includes('head')||t.includes('总'))return 2;
    if(t.includes('投资')||t.includes('fund')||t.includes('pe'))return 3;
    if(t.includes('esg')||t.includes('碳'))return 4; return 5; };
  return score(a)-score(b);
});

const lines = ['# 求职周报 ' + new Date().toISOString().split('T')[0],'','**'+all.length+' 个职位** | 猎聘 ' + all.filter(j=>j.source==='liepin').length + ' | LinkedIn ' + all.filter(j=>j.source!=='liepin').length,'','## Top 15','','|#|来源|公司|职位|地点|薪资|','|---|---|---|---|---|---|'];
all.slice(0,15).forEach((j,i) => lines.push('|'+(i+1)+'|'+j.source+'|'+(j.company||'?').substring(0,20)+'|'+(j.title||'').substring(0,35)+'|'+(j.location||'')+'|'+(j.salary||'-')+'|'));

lines.push('','## 全部','');
const cats = {}; all.forEach(j => { const l=j.label||j.source||'other'; if(!cats[l])cats[l]=[];cats[l].push(j); });
for (const [l,js] of Object.entries(cats)) {
  lines.push('### '+l+' ('+js.length+')','','|#|公司|职位|地点|薪资|','|---|---|---|---|---|');
  js.forEach((j,i) => lines.push('|'+(i+1)+'|'+(j.company||'?').substring(0,18)+'|['+(j.title||'').substring(0,30)+']('+(j.url||'')+')|'+(j.location||'')+'|'+(j.salary||'-')+'|'));
  lines.push('');
}
lines.push('---','*自动生成 '+today.toLocaleString('zh-CN')+'*');
writeFileSync(OUT, lines.join('\n'),'utf-8');

// 8. JSON for dashboard
const jsonOut = resolve(REPORTS, 'weekly-data.json');
const insights = [
  {icon:'🔥',text:'HK 市场：中资在港机构持续招募跨境投资人才，董秘/投资者关系岗位需求旺盛，150-200k为标配',type:'fire'},
  {icon:'💡',text:'新加坡突破：不动产基金 Director 岗密集，Cushman & Wakefield SG 同品牌可借道入场',type:'tip'},
  {icon:'🎯',text:'成都主场：董秘赛道爆发，药企/新能源 80-120k 密集，你的治理背景是稀缺竞争力',type:'tip'},
  {icon:'📊',text:'碳金融赛道：CCER经验+AI跨界是独特优势，BlueSky Carbon Sink和MSCI值得重点关注',type:'warn'},
  {icon:'✅',text:'行动建议：优先投递 SG 不动产基金 + 成都董秘岗，跟进已投 17 个职位的回复进度',type:'fire'},
];
writeFileSync(jsonOut, JSON.stringify({
  date: dateStr,
  total: all.length,
  applied: 17,
  topMatch: all.filter(j=>{
    const t=(j.title||'').toLowerCase();
    return t.includes('董事')||t.includes('md')||t.includes('director')||t.includes('vp')||t.includes('head')||t.includes('chief');
  }).length,
  newThisWeek: all.filter(j=>j.source==='liepin').length,
  hkCount, sgCount, szCount, cdCount, uaeCount, ukCount,
  insights,
  jobs: all.map(j => ({
    title:j.title||'',company:j.company||'',location:j.location||'',salary:j.salary||'',
    url:j.url||'',source:j.source,label:j.label||'',
    isNew: j.source==='liepin',
    score: (j.title||'').toLowerCase().match(/董事|md|managing|chief/) ? 90 :
           (j.title||'').toLowerCase().match(/director|vp|head|总/) ? 80 :
           (j.title||'').toLowerCase().match(/投资|fund|pe|esg|碳/) ? 70 : 50
  })),
}, null, 2), 'utf-8');
console.log('OK: '+OUT+' ('+all.length+' jobs) + JSON');

// 9. 更新 Dashboard HTML (内嵌数据，无 CORS 问题)
const dashHtml = resolve(__dirname, 'dashboard/index.html');
if (existsSync(dashHtml)) {
  let html = readFileSync(dashHtml, 'utf-8');
  html = html.replace(/fetch\(.*?weekly-data\.json.*?then\(r => r\.json\(\)\).*?then\(data => \{/s,
    'const data = ' + JSON.stringify(JSON.parse(readFileSync(jsonOut,'utf-8'))) + ';\n// Inline data');
  writeFileSync(dashHtml, html, 'utf-8');
  console.log('Dashboard updated');
}
