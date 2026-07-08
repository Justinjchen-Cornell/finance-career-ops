# Roadmap

## 为什么选你，不选 career-ops / ai-job-search / LinkedIn Premium

| 你需要 | career-ops | ai-job-search | LinkedIn | **本系统** |
|--------|-----------|--------------|---------|-----------|
| 中文JD匹配 | ❌ | ❌ | ❌ | ✅ 猎聘+BOSS+智联 |
| 能用自己的LLM | 绑死Claude | 绑死Claude | ❌ | ✅ OpenAI/DeepSeek/Gemini/自定义 |
| 数据留本地 | ✅ | ✅ | ❌ | ✅ |
| 跨平台统一 | LinkedIn+ATS | 丹麦门户 | 仅LinkedIn | ✅ LinkedIn+猎聘+Indeed+CTgoodjobs |
| 根据CV自动搜 | ❌ 手动配 | ❌ 手动配 | ❌ | ✅ setup.mjs 读CV生成 |
| 可视化仪表盘 | TUI(需Go) | ❌ | ❌ | ✅ HTML零依赖 |
| 定时自动 | ❌ | ❌ | ❌ | ✅ Windows计划任务 |
| 投递追踪 | 手动 | ❌ | ❌ | 🚧 开发中 |
| LLM匹配评分 | ❌ | ❌ | ❌ | 🚧 开发中 |

## v2.0 (当前: v1.0)

- [x] 多平台自动扫描 (LinkedIn + 猎聘 + Indeed + CTgoodjobs)
- [x] CV自适应搜索 (setup.mjs)
- [x] Dashboard 可视化
- [x] 每周自动报告 + 市场分析
- [x] 猎聘自动投递
- [x] GitHub 仓库结构

## v2.1 — 下个版本

- [ ] LLM 智能匹配 (OpenAI/DeepSeek/Gemini 任意)
- [ ] 投递追踪系统 (投了多少/回复率/面试率)
- [ ] 薪酬对标 (自动查市场薪资)
- [ ] 技能差距分析 (你 vs JD 的差距热力图)

## v2.2

- [ ] BOSS直聘集成
- [ ] 微信/邮件通知推送
- [ ] 一键部署脚本 (npx / Docker)
- [ ] 公司背调自动汇总
