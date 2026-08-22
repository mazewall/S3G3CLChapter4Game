# Deploying to SLS (Student Learning Space)

Step-by-step from finished `index.html` to a live, auto-graded activity in your Module.

> **用哪一个档案：** 这个 repo 有两个版本 —— 请用 **`sls/index.html`**（内嵌 xAPI，会回报分数）。
> 根目录的 `index.html` 是给 GitHub Pages / 一般网站用的**无 xAPI 版**，上传到 SLS 也能玩，
> 但**不会记分**。两版的游戏内容与题目完全相同。

## 1. Rename and check the file

`sls/index.html` 下载下来就已经叫 `index.html` —— 别改名。SLS looks for this exact filename at the root of the zip (not `index`, not `game.html`).

## 2. Package it

```bash
# From the folder containing index.html — zip must have NO nested folders
# （Mac 上也可以：在 Finder 里选中 index.html → 右键 → 压缩）
zip -j 华文冒险学习游戏_SLS.zip index.html

# Verify — this should show index.html sitting at the ROOT of the zip,
# with no folder prefix in front of it
unzip -l 华文冒险学习游戏_SLS.zip
```

If the ZIP has a subfolder (e.g. `game/index.html`) SLS will fail to load it. Use `zip -j` (junk paths) specifically to avoid this.

## 3. Upload as the correct component type

This is the step most people get wrong on their first try:

1. In your **Module Editor**, hover over **Question** in the component bar
2. Select **Free-Response → Interactive Response** *(not Text/Media — that component can't report scores)*
3. Upload your ZIP file
4. Set **Maximum Marks** to match your game's max score — 本游戏是 **20**（SLS caps this at **99**）

> Official reference: [SLS Teacher User Guide — Creating HTML5 Content for Interactive Response](https://www.learning.moe.edu.sg/teacher-user-guide/author/html5-content-development/)

## 4. Verify score reporting works

After a student (or you, testing) completes the game:

1. Go to your Module in SLS
2. Click **Learning Progress** (gradebook icon)
3. The student's score should appear under the Interactive Response component

If the score is blank/null:
- Double-check the component type is Interactive Response, not Text/Media
- Confirm Maximum Marks isn't still at the default (0)
- Have the student refresh and retry — occasionally needed on first load

## 5. Submit to the Community Gallery (optional)

To share your activity with other teachers:

1. Open your Module Editor (pencil icon)
2. On the **Module Details** card, click the **Settings** icon (a small gear — *not* the three-dot menu, and *not* the main Module Settings gear elsewhere in the editor)
3. Add tags there to make it discoverable

Note: gallery links require an SLS login to view, even once approved and public.

## Known constraints

| Constraint | Detail |
|---|---|
| SLS sandbox | Blocks all external URLs — every asset (xAPI library, images, fonts) must be embedded inline or base64-encoded inside the HTML |
| Marks cap | 99 marks maximum for Interactive Response components |
| ZIP structure | `index.html` must sit at the root — no nested folder |
| Component type | Must be Interactive Response for xAPI score reporting to work at all |
| File size | SLS limit is 500MB, but aim to keep the file under ~200KB for fast loading on student devices (mostly iPads) |
| Mobile controls | Add on-screen touch buttons alongside keyboard controls — SLS activities are commonly used on iPads |
