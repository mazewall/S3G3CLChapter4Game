# Rebuild guide: making your own version

The fastest way to adapt this for your own texts is to hand `index.html` (renamed from `index`) to Claude or another AI assistant along with this doc, and describe what you want to change. This guide gives you the vocabulary to do that precisely.

## Architecture at a glance

- **Single file, no build step.** Everything — HTML, CSS, JavaScript, the xAPI library, the sprite — lives in one `index.html`. This is a deliberate constraint: SLS's sandbox blocks external requests, so nothing can be loaded from a CDN or a separate file.
- **HTML5 Canvas** renders the platformer (player, platforms, question blocks). Standard game-loop pattern: `requestAnimationFrame` → update physics → render → repeat.
- **Question data lives in one JavaScript array** (`QS` in this game) — each entry is a plain object with the question text, options, correct answer index, and an explanation. This is the part you'll edit most.
- **xAPI wrapper** (see [xapi-scoring-wrapper.md](xapi-scoring-wrapper.md)) handles score reporting to SLS — completely decoupled from the game logic itself.

## The question data format

```javascript
{
  type: 'mcq',                         // or 'match' for a matching question
  logic: '📌 论点：...',                 // optional — shown as context above the extract
  ext: '「课文摘录……」',                  // optional — the text extract students read
  t: '这段文字用了哪种论证法？',            // the question stem
  o: ['选项A', '选项B', '选项C'],         // exactly 3 options — keep lengths similar!
  a: 0,                                 // index of the correct option
  e: '✅ 正确！...'                       // explanation shown after answering
}
```

Matching questions use a different shape:
```javascript
{
  type: 'match',
  t: '将下面四段论据，配对到正确的论证法：',
  items: [
    { text: '论据内容……', c: 0 },        // c = index into cats[]
    // ...
  ],
  cats: ['举例论证法', '引用论证法'],
  e: '✅ 解释文字'
}
```

## Design principles worth keeping (see 创作思路.md for the full reasoning)

1. **Show the argument and text extract before asking students to name the technique.** Tests reasoning, not recall.
2. **Keep option lengths roughly equal.** Students shouldn't be able to guess from length alone.
3. **More lives than you think you need** for lower-readiness classes — scaffolding beats difficulty reduction.
4. **Multiple examples per concept**, not just one — reinforces the pattern rather than memorising a single instance.

## Level structure

Two levels of 10 questions each, defined by:
```javascript
const LVNAMES = ['第一关：远亲不如近邻', '第二关：沟通世界'];
const LV_Q = [[0, 9], [10, 19]]; // question index ranges per level
```
To change the number of levels or questions per level, adjust these two arrays and make sure your `QS` array and platform/block layout (`buildLv()`) have matching lengths.

## Scoring

Score is tracked in a simple game-state object (`G.sc` in this game), incremented per correct answer, and reported to SLS via `XAPIUtils.sendScore(G.sc, maxScore)` — see [xapi-scoring-wrapper.md](xapi-scoring-wrapper.md) for the full mechanism. **Keep total marks at or under 99** — that's SLS's hard cap for Interactive Response components.

## Packaging for SLS

```bash
zip -j your_game_SLS.zip index.html
unzip -l your_game_SLS.zip   # confirm index.html is at the root, no subfolder
```

Full deployment steps: [sls-deployment.md](sls-deployment.md).

## Suggested workflow if you're starting from scratch

1. Decide your content: which text(s), which concept(s), how many questions
2. Write your question bank first, in plain language, before touching any code — this is the actual pedagogical work
3. Give an AI assistant this repo's `index.html` plus your question bank and ask it to swap in your content
4. Test locally in a browser first (xAPI will silently no-op outside SLS — this is expected, not a bug)
5. Package and upload per [sls-deployment.md](sls-deployment.md)
6. Verify score reporting with a test student account before assigning to the whole class
