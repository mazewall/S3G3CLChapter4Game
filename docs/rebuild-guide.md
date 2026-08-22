# 重做一版：技术规格 ｜ Rebuild guide: making your own version

> **不想碰程序码？** 这份文件是给想理解内部结构的人看的。只想换课文的话，走[路径 3](../tasks/3-change-questions.html) 更快：在 Excel 题库里改题目，交给 AI 生成新版本。
>
> **Don't want to touch code?** This document is for people who want to understand the internals. If you only want to swap in your own text, [Path 3](../tasks/3-change-questions.html) is faster: edit the questions in the Excel workbook and let an AI rebuild the game.

改成自己课文最快的做法，是把 `game.html` 连同这份文件一起交给 Claude 或其他 AI，说清楚你要改什么。这份文件的用处，是让你能说得够准确。

The fastest way to adapt this to your own texts is to hand `game.html` to Claude or another AI assistant along with this document, and describe what you want changed. This guide gives you the vocabulary to describe it precisely.

## 架构一览 ｜ Architecture at a glance

- **单一档案，不需要建置工具。** HTML、CSS、JavaScript、xAPI 程式库、角色贴图全都在一个档案里。这是刻意的限制：SLS 的 sandbox 会挡掉所有外部请求，任何东西都不能从 CDN 或另一个档案载入。
- **HTML5 Canvas** 负责画平台游戏（角色、平台、？方块）。标准的游戏循环：`requestAnimationFrame` → 更新物理 → 绘制 → 重复。
- **题目资料集中在一个 JavaScript 数组**（本游戏叫 `QS`）—— 每一题就是一个普通对象：题干、选项、正确答案索引、解释。这是你最常改的部分。
- **xAPI wrapper**（见 [xapi-scoring-wrapper.md](xapi-scoring-wrapper.md)）负责把分数回报给 SLS，和游戏逻辑完全分离。

<br>

- **Single file, no build step.** HTML, CSS, JavaScript, the xAPI library and the sprite all live in one file. This is a deliberate constraint: the SLS sandbox blocks external requests, so nothing can load from a CDN or a separate file.
- **HTML5 Canvas** renders the platformer (player, platforms, question blocks). Standard game-loop pattern: `requestAnimationFrame` → update physics → render → repeat.
- **Question data lives in one JavaScript array** (`QS` here) — each entry is a plain object with the stem, options, correct-answer index and an explanation. This is the part you'll edit most.
- **The xAPI wrapper** (see [xapi-scoring-wrapper.md](xapi-scoring-wrapper.md)) handles score reporting to SLS, completely decoupled from the game logic.

## 题目资料格式 ｜ The question data format

```javascript
{
  type: 'mcq',                         // 配对题写 'match' ｜ or 'match' for a matching question
  logic: '📌 论点：...',                 // 可省略；显示在摘录上方 ｜ optional, shown above the extract
  ext: '「课文摘录……」',                  // 可省略；学生要读的课文 ｜ optional, the extract students read
  t: '这段文字用了哪种论证法？',            // 题干 ｜ the question stem
  o: ['选项A', '选项B', '选项C'],         // 刚好三个，长度要接近！｜ exactly 3, keep lengths similar!
  a: 0,                                 // 正确选项的索引 ｜ index of the correct option
  e: '✅ 正确！...'                       // 答后解释 ｜ explanation shown after answering
}
```

配对题的形状不一样 ｜ Matching questions use a different shape:

```javascript
{
  type: 'match',
  t: '将下面四段论据，配对到正确的论证法：',
  items: [
    { text: '论据内容……', c: 0 },        // c = cats[] 的索引 ｜ index into cats[]
    // ...
  ],
  cats: ['举例论证法', '引用论证法'],
  e: '✅ 解释文字'
}
```

## 值得保留的设计原则 ｜ Design principles worth keeping

完整理由见 [创作思路.md](创作思路.md)。｜ Full reasoning in [创作思路.md](创作思路.md).

1. **先给论点与课文摘录，再问技法。** 考的是推理，不是背诵。
   **Show the argument and the extract before asking students to name the technique.** Tests reasoning, not recall.
2. **选项长度要接近。** 别让学生光看长度就猜得到。
   **Keep option lengths roughly equal.** Students shouldn't be able to guess from length alone.
3. **生命值给得比你以为需要的多一点。** 对基础较弱的班级，放宽容错比调低难度有效。
   **More lives than you think you need** for lower-readiness classes — scaffolding beats reducing difficulty.
4. **同一个概念多给几个例子**，学生记住的是模式，而不是某一题的答案。
   **Multiple examples per concept**, so students learn the pattern rather than memorising one instance.

## 关卡结构 ｜ Level structure

两关、每关 10 题，由这两个数组决定：
Two levels of 10 questions each, defined by:

```javascript
const LVNAMES = ['第一关：远亲不如近邻', '第二关：沟通世界'];
const LV_Q = [[0, 9], [10, 19]];   // 每关的题目索引范围 ｜ question index ranges per level
```

要改关卡数或每关题数，就改这两个数组，并确认 `QS` 的题数与 `buildLv()` 里的平台／方块布局对得上（每关方块数 = 每关题数）。

To change the number of levels or questions per level, adjust these two arrays and make sure your `QS` array and the platform/block layout in `buildLv()` have matching lengths (blocks per level = questions per level).

## 计分 ｜ Scoring

分数记在游戏状态对象里（本游戏是 `G.sc`），答对加一分，再透过 `XAPIUtils.sendScore(G.sc, maxScore)` 回报给 SLS —— 机制见 [xapi-scoring-wrapper.md](xapi-scoring-wrapper.md)。**总分请控制在 99 以内**，那是 SLS 对 Interactive Response 元件的硬性上限。

Score is tracked in a simple game-state object (`G.sc` here), incremented per correct answer, and reported to SLS via `XAPIUtils.sendScore(G.sc, maxScore)` — see [xapi-scoring-wrapper.md](xapi-scoring-wrapper.md) for the full mechanism. **Keep total marks at or under 99** — that's SLS's hard cap for Interactive Response components.

## 打包给 SLS ｜ Packaging for SLS

```bash
zip -j your_game_SLS.zip index.html
unzip -l your_game_SLS.zip   # 确认 index.html 在最外层，没有子资料夹 ｜ confirm it's at the root
```

完整部署步骤 ｜ Full deployment steps: [sls-deployment.md](sls-deployment.md)。

## 从零开始的建议流程 ｜ Suggested workflow if you're starting from scratch

1. 先决定内容：哪几篇课文、哪些概念、几道题
   Decide your content: which text(s), which concept(s), how many questions
2. **先把题库写完**，用白话写，还不要碰程序码 —— 这一步才是真正的教学工作
   **Write your question bank first**, in plain language, before touching any code — this is the actual pedagogical work
3. 把这个 repo 的 `game.html` 和你的题库一起交给 AI，请它换掉内容
   Give an AI assistant this repo's `game.html` plus your question bank and ask it to swap in your content
4. 先在浏览器里本机测试（在 SLS 以外，xAPI 会安静地什么都不做，这是正常的，不是坏了）
   Test locally in a browser first — outside SLS the xAPI calls silently no-op, which is expected, not a bug
5. 照 [sls-deployment.md](sls-deployment.md) 打包上传
   Package and upload per [sls-deployment.md](sls-deployment.md)
6. 用测试学生账号确认分数真的有进 gradebook，再指派给全班
   Verify score reporting with a test student account before assigning it to the whole class
