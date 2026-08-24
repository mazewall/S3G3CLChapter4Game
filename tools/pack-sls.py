"""
sls/index.html  →  unit34sls.zip

把 SLS 版打成 SLS 要的那种压缩档：最外层就一个 index.html，没有资料夹层级。
Package the SLS build the way SLS wants it: a single index.html at the root of
the archive, with no folder nesting.

用法 ｜ Usage:  python3 tools/pack-sls.py

为什么 zip 要由脚本产生、而且要放进 repo：
老师要的是「下载、上传、下课」。叫他们自己压缩，等于在最容易放弃的那一步
多设一道关卡 —— 而且 Mac 的 Finder 压缩会顺手塞进 __MACOSX 资料夹，SLS 读不到。
Why the archive is generated and committed: teachers want download, upload,
done. Asking them to zip it themselves adds a step at exactly the point where
people give up — and Finder's own compress quietly adds a __MACOSX folder that
SLS cannot read.

改过 sls/index.html 之后一定要重跑，否则上传的是旧版，画面上看不出任何异样。
Re-run after every edit to sls/index.html, or an old game uploads with nothing
on screen to show for it.
"""
import os, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src  = os.path.join(ROOT, "sls", "index.html")
game = os.path.join(ROOT, "game.html")
dst  = os.path.join(ROOT, "unit34sls.zip")

html = open(src, encoding="utf-8").read()

# 两个版本是分开维护的，只差记分那一段。改了网页版忘了改 SLS 版，
# 学生玩到的和老师改的就是两回事 —— 这里先喊一声。
# The two builds are maintained side by side and differ only in the scoring
# code. Edit the web build, forget the SLS build, and students play something
# other than what the teacher wrote. Say so before packaging.
if os.path.getmtime(game) > os.path.getmtime(src):
    print("⚠️  game.html 比 sls/index.html 新 —— 两版可能已经对不上。")
    print("⚠️  game.html is newer than sls/index.html; the builds may have drifted.\n")

with zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    z.writestr("index.html", html)

print(f"sls/index.html  {len(html.encode('utf-8'))/1024:7.1f} KB")
print(f"= unit34sls.zip {os.path.getsize(dst)/1024:7.1f} KB  ← 上传这个 ｜ upload this one")
print("\n上传 SLS 时把 Maximum Marks 设成 20 ｜ set Maximum Marks to 20 on upload")
