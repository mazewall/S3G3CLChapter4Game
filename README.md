# 中三G3华文论证冒险：远亲不如近邻 × 沟通面面观

A Mario-style HTML5 platformer that teaches Secondary 3 (G3 / lower-readiness) students to identify argumentation techniques (论证法) in two Chinese Language texts.

Built by a Chinese Language teacher, mostly through conversation with Claude (Anthropic) — no prior coding background required. This repo exists so other teachers can see exactly how it was done and adapt it for their own texts.

**▶ Play it now:** https://mazewall.github.io/S3G3CLChapter4Game/

---

## Two versions — pick the one that fits your platform

| | `index.html` (root) | `sls/index.html` |
|---|---|---|
| **用在哪里** | 任何网站 / GitHub Pages | SLS Interactive Response |
| **学生怎么进入** | 点一个网址，免登录 | SLS 课业里点开 |
| **分数回报** | ❌ 不回报（学生自己看分数）| ✅ 自动进 SLS gradebook |
| **内含 xAPI wrapper** | 否（已完全移除，档案小 30%）| 是（内嵌 xAPIWrapper v1.11.0）|
| **怎么部署** | Settings → Pages（见下）| 压缩成 .zip 上传（见 [docs/sls-deployment.md](docs/sls-deployment.md)）|

**两版的游戏内容、题目、计分、生命值、结束评语完全相同** —— 差别只在于要不要把分数送回 SLS。

> 如果你的学校用 SLS 并且想看学生成绩 → 用 `sls/index.html`
> 如果你只想给一个网址，让学生（或其他学校老师、家长）随时能玩 → 用根目录的 `index.html`

---

## What this is

- **Single self-contained HTML file** — vanilla JavaScript + HTML5 Canvas, no build tools, no external dependencies, sprite 以 base64 内嵌，离线也能玩
- **20 questions** across 2 levels (10 each), 3-option MCQ + 1 matching question, covering:
  - Level 1 — 《远亲不如近邻》(Unit 3 revision): 举例论证法, 引用论证法
  - Level 2 — 《沟通面面观》(Unit 4 preview): 多方面论证
- **6 lives** instead of the usual 3 — a deliberate accommodation so lower-readiness students can complete the activity without frustration
- Custom character sprite (school PE uniform), so it feels made *for* these students specifically
- **校色介面**（蓝 · 绿 · 黄）+ **三层视差山峦背景** —— 角色往前跑，远山慢、近山快，画面有纵深
- **音效 + 背景音乐** —— 全部以 Web Audio **即时合成**，没有任何外部音档：档案不变大、SLS sandbox 也能响、
  也不牵涉任何音乐版权（旋律是这个 repo 自己写的，可自由改）。
  - 音效：跳跃 / 撞方块 / 答对（上行琶音）/ 答错 / 掉下去 / 过关 / 通关
  - BGM：8 小节 chiptune 循环，**答题时会自动压低音量**，方便学生读题
  - 控制列右下角两颗钮：**🔊 总开关**（音效＋音乐全静音）、**🎵 只关音乐**。选择会记住，
    课堂上不必担心二十台 iPad 一起吵
- 手机 / iPad / 电脑都能玩（画面下方有 ◀ ▶ 跳！三个触控按钮）

---

## A. 部署到你自己的 GitHub Pages（约 3 分钟，免费）

1. 右上角按 **Fork**，把这个 repo 复制到自己的 GitHub 账号。
2. 进入你 fork 的 repo → 上方 **Settings** → 左侧栏 **Pages**。
3. **Source** 选 `Deploy from a branch`；**Branch** 选 `main`、资料夹选 `/ (root)` → **Save**。
4. 等 1–2 分钟，重新整理该页，顶端会出现绿色框和网址：
   `https://<你的GitHub用户名>.github.io/<repo名>/`
5. 打开那个网址试玩，确认没问题后，把网址贴给学生（Google Classroom、SLS 公告、QR code 都行）。

> **只想先看看？** 把 `index.html` 下载到电脑，双击用浏览器打开就能玩，不必上传任何地方。

## B. 部署到 SLS（要自动记分）

用 `sls/index.html`。完整步骤（含 Maximum Marks 设定、如何确认分数有进 gradebook）见
[docs/sls-deployment.md](docs/sls-deployment.md)；原理说明见 [docs/xapi-scoring-wrapper.md](docs/xapi-scoring-wrapper.md)。

重点提醒：
- 必须选 **Question → Free Response → Interactive Response**（选 Text/Media 只会记「完成」，不记分）
- zip 里的档案必须叫 **index.html**、且在压缩档的**最外层**（不要多包一层资料夹）
- **Maximum Marks 设 20**

---

## 改成自己的课文（NLC hands-on 就做这一步）

所有题目都在 HTML 档案里的 **`QS` 数组**（约第 215 行，注释写着 `QUESTION DATA`）。
在 GitHub 网页上点开 `index.html` → 右上角铅笔图示 ✏️ → 改完按 **Commit changes**，
Pages 会在一两分钟内自动更新，**不必安装任何软件**。

### 选择题（`type:'mcq'`）

```javascript
{type:'mcq',
 logic:'📌 论点：邻居在紧急情况和日常生活中，都比远亲更能及时给予帮助。',   // 论点框，可整行省略
 ext:'「无情的大火把家中的一切全部烧光了……邻居立刻伸出援手……」',          // 引文框，可整行省略
 t:'这段文字用了哪种论证法来支持上面的论点？',                             // 题干
 o:['举例论证法——用真实发生的事例来证明',                                // 三个选项
    '引用论证法——引用名人说过的话来证明',
    '对比论证法——把两种不同情况加以比较'],
 a:0,                                                                    // 正确答案：0=第一个，1=第二个，2=第三个
 e:'✅ 正确！叙述林女士火患后邻居帮忙的真实故事 = 举例论证法。'},           // 答后解释
```

### 配对题（`type:'match'`，第 19 题）

```javascript
{type:'match',
 t:'将下面四段论据，配对到正确的论证法：',
 items:[
   {text:'林女士在火患后，邻居腾出房间，每日提供三餐。', c:0},   // c = 正确类别的编号
   {text:'俗话说"远亲不如近邻"，道出了邻居的重要性。',   c:1},
 ],
 cats:['举例论证法','引用论证法'],       // 类别按钮，2–3 个最好看
 e:'✅ 举例论证 = 讲真实的故事或事件。引用论证 = 用别人说过的话。'},
```
配对题**全部配对正确才得 1 分**。

### 其他常改的地方

| 想改什么 | 改哪里 | 大约行数 |
|----------|--------|----------|
| 浏览器分页标题 | `<title>…</title>` | 22 |
| 游戏标题（画面顶端那行）| `<div id="titleBar"><h1>…</h1></div>` | 167 |
| 题目内容 | `const QS=[…]` | 231 |
| 关卡名称 | `const LVNAMES=[…]` | 355 |
| 每关题目范围 | `const LV_Q=[[0,9],[10,19]]` | 356 |
| 音效（音高、长短）| `const SFX={…}` | 363 |
| 背景音乐（旋律、低音、速度 bpm）| `const BGM={…}`，`mel`／`bass` 每 8 个数字一小节 | 408 |
| 生命数（预设 6）| `const G={… lives:6 …}`，另见 `gameOver()` 与「再玩一次」里的 `G.lives=6` | 482 |
| 天空 / 地面 / 山峦配色 | `const TH=[…]`（`s1,s2`=天空，`g,p,pt`=地面平台，`m`=三层山，`cap`=山顶）| 536 |
| 角色 sprite | `sprite.src='data:image/png;base64,…'`（五帧：站立／走A／走B／跳跃／摔落）| 612 |
| 山峦高低 / 视差速度 | `function drawMountains()`（`camX*.09` 等数字越大跑越快）| 624 |
| 角色大小 | `const DRAW_H=62`（脚底到头顶的像素高度）| 712 |
| 过关说明、课本页码、分级评语 | `function lvDone()` | 896 |
| 开场说明、课本页码 | 档案最后的 `showScr('⚔️', …)` | 957 |
| 介面配色（HUD、按钮、题目框）| `<style>` 区块，第 17–158 行 | 17 |

> 换自己的角色 sprite：五帧横排一张图（站立／走A／走B／跳跃／摔落），转成 base64 贴进 `sprite.src` 即可；
> 帧数与顺序写在 `const NFR=5,FR={…}` 一行，改格数只要改它。
> 图档脚下有多少透明留白都没关系 —— 程式载入时会自动量出人物真正的范围，
> 让脚底刚好踩在平台上、走起来不左右抖（见 `measureSprite()`）。做法见 [docs/sprite-pipeline.md](docs/sprite-pipeline.md)。

> 行数以根目录 `index.html` 为准；`sls/index.html` 因为多了 xAPI 程序码，行数会往后挪。

### 改题时的注意事项

- **保持 20 题最省事**。题数一改，`LV_Q` 和 `buildLv()` 里的方块座标 `bd` 数组也要跟着改（方块数量 = 每关题数）。
- **选项长度尽量一致**，避免学生靠「哪个最长」猜答案。
- 中文引号用 `「」` 或 `"…"`；字串里要用单引号 `'` 请写成 `\'`。
- 每题的 `{...}` 之间别漏了逗号 `,`。
- **改完自己从头玩一遍**：20 题都能开、配对题能提交、分数与生命正常、三档结束评语合理、iPad 上三个按钮灵敏、🔊 与 🎵 两颗钮有反应。
- 画面卡在开场 = 多半是 `QS` 数组少了逗号或引号没关好。按 F12 → Console 看红字，通常会直接指出第几行。

Try to replicate the whole thing from scratch? Start with [docs/rebuild-guide.md](docs/rebuild-guide.md), or just paste the whole `index.html` to Claude/ChatGPT and ask it to explain the parts you want to change.

---

## Repo structure

```
├── index.html                         ← 网站版（无 xAPI）— GitHub Pages 就是跑这一个
├── sls/
│   └── index.html                     ← SLS 版（内嵌 xAPI，自动记分）— 下载这个去压缩成 zip
├── LICENSE                            ← MIT
├── README.md                          ← you are here
└── docs/
    ├── 创作思路.md                     ← the pedagogical "why" behind the design
    ├── xapi-scoring-wrapper.md         ← HOW THE AUTO-SCORING WORKS (the tricky part)
    ├── sls-deployment.md               ← step-by-step: zip → upload → verify scores
    ├── sprite-pipeline.md              ← how the character sprite was made
    └── rebuild-guide.md                ← technical spec to build your own version
```

---

## Credits & inspiration

游戏设计与内容：**郑凯欣老师** · 百德中学母语部主任
**Mdm Chun Kai Xin** · HOD/MTL · Bukit View Secondary School
本游戏模式可自由复制、改编，欢迎标注原创来源。

This project was directly inspired by **Kiren Gill** (Yishun Primary), whose post in the SgLDC community about using SLS Interactive for language games sparked the idea: *could this work for Chinese argumentation skills too?*

Built with:
- **Claude** (Anthropic) — game design, code generation, all project documentation
- **ChatGPT Image** — pixel-art sprite generation
- **[xAPIWrapper v1.11.0](https://github.com/adlnet/xAPIWrapper)** (ADL) — embedded inline in the SLS version for score reporting

Full transparency: this is an AI-assisted build from a non-programmer teacher. If you're a teacher reading this and thinking "I could never build something like this" — you're wrong, and this repo is the proof. Adapt it, break it, credit where it's due, and please share what you build.

---

## SLS Community Gallery

Published module (requires SLS login): https://vle.learning.moe.edu.sg/community-gallery/module/view/27dc152e-8807-4135-9d6f-e9325449c01e

## License

MIT — see [LICENSE](LICENSE). Use it, adapt it, teach with it.
