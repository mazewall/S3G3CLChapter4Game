# How the auto-scoring works (xAPI wrapper)

This is the part most teachers get stuck on. SLS can auto-record a score in the gradebook **only if** your HTML5 activity talks to SLS using a standard called **xAPI** (Experience API / "Tin Can"). This doc explains exactly how that's wired up in this game, so you can copy the pattern into your own activity.

## The problem this solves

Without this, the only way to "grade" an SLS HTML5 game is to make students screenshot their result and manually upload it as proof — which is what most teacher-made games do, and it's a pain for everyone. With the xAPI wrapper embedded, **the score is sent automatically the moment the student finishes**, and it shows up in the teacher's **Learning Progress** view in SLS. No screenshots, no manual checking.

## Why it has to be embedded inline

SLS runs uploaded HTML5 content inside a sandboxed iframe that **blocks all external network requests** — no CDN scripts, no external `<script src="...">` tags, nothing fetched from outside the zip. So the entire xAPI library has to be pasted directly into your `<script>` tag in the HTML file. That's why `index.html` looks huge — most of it (roughly 130KB) is the [xAPIWrapper v1.11.0](https://www.npmjs.com/package/xapiwrapper) library, embedded as plain text inside `<head>`.

To get that library:
```bash
curl -sL "https://registry.npmjs.org/xapiwrapper/-/xapiwrapper-1.11.0.tgz" -o xapiwrapper.tgz
tar -xzf xapiwrapper.tgz
cat package/dist/xapiwrapper.min.js
# paste the contents into a <script> tag in your HTML <head>
```

## The wrapper code (paste this after the xAPIWrapper library, still inside `<head>`)

This is the actual utility layer used in this game. It does two things: reads the connection details SLS passes in via the URL when it launches your activity, and sends the score back when the student finishes.

```html
<script>
const XAPIUtils = {
  parameters: null,

  // Called once on page load. Reads SLS's launch parameters from the URL.
  // If they're missing (e.g. you're testing the file locally in a browser),
  // this quietly does nothing instead of crashing.
  init: function () {
    try {
      const p = new URLSearchParams(window.location.search);
      const ep       = p.get('endpoint');
      const auth     = p.get('auth');
      const agent    = JSON.parse(p.get('agent') || 'null');
      const stateId  = p.get('stateId');
      const activityId = p.get('activityId');

      if (!ep) return; // not launched from inside SLS — skip xAPI entirely

      ADL.XAPIWrapper.changeConfig({
        endpoint: ep + '/',
        auth: 'Basic ' + auth
      });
      this.parameters = { agent, stateId, activityId };
    } catch (e) {
      console.warn('xAPI init failed (not in SLS?)');
    }
  },

  // Call this whenever you want to report a score, e.g. at level checkpoints
  // and again at the very end of the game.
  sendScore: function (rawScore, maxScore) {
    try {
      if (!this.parameters) return; // init() never got valid SLS parameters
      const { agent, stateId, activityId } = this.parameters;
      ADL.XAPIWrapper.sendState(activityId, agent, stateId, null, {
        score: rawScore,
        maxScore: maxScore,
        completed: true
      });
      console.log('Score sent to SLS:', rawScore, '/' + maxScore);
    } catch (e) {
      console.warn('xAPI sendScore failed:', e);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => XAPIUtils.init());
</script>
```

## How to call it from your game logic

Two places, typically:

```javascript
// 1. Optional checkpoint — e.g. after level 1 finishes
XAPIUtils.sendScore(G.sc, 20); // (currentScore, maxPossibleScore)

// 2. Required — when the whole game/activity is completed
XAPIUtils.sendScore(G.sc, 20);
```

`G.sc` here is just whatever variable your game uses to track the running score — rename to match your own code.

## Gotchas that will bite you

| Issue | Fix |
|---|---|
| Score shows blank in gradebook | Component **must** be uploaded as **Interactive Response**, not Text/Media (see [sls-deployment.md](sls-deployment.md)) |
| Score caps at 99 and won't budge | SLS's **Maximum Marks** hard limit for Interactive Response is 99 — recalibrate your scoring (e.g. 1 mark/question × 20 questions = 20 total) rather than 10 marks/question |
| Nothing happens, no console errors | Check you're testing *inside* SLS — locally in a browser, `init()` will silently skip because there's no `endpoint` param, which is expected behaviour, not a bug |
| Score submitted but teacher can't see it | Confirm **Maximum Marks** was actually set in the SLS component (not left at 0) |

## Adapting this for your own game

You don't need to understand the internals of xAPI to reuse this. The whole pattern is:
1. Copy the `<script>` blocks above (library + XAPIUtils) into your own HTML file's `<head>`
2. Call `XAPIUtils.sendScore(yourScoreVariable, yourMaxScore)` at your game's end condition
3. Make sure your max score is ≤ 99, and set **Maximum Marks** to match when you upload to SLS

That's the entire integration. Everything else in this repo (the platformer mechanics, the question data, the sprite) is independent of this and can be swapped out freely.
