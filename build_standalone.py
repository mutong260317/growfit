"""
轻练 · GrowFit — 数据同步校验与单文件离线 HTML 打包脚本
1. 读取 data/plans.json，校验 6 大板块完整性且无占位符；
2. 同步生成 data/plans.js（window.FITNESS_PLANS = ...）；
3. 校验所有去重动作（正式+热身+拉伸）100% 存在于 data/exercises.js；
4. 内联 styles.css、plans.js、exercises.js、app.js 生成单文件 fitness-standalone.html。
"""
import json
import re
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
PLANS_JSON = DATA_DIR / "plans.json"
PLANS_JS = DATA_DIR / "plans.js"
EXERCISES_JS = DATA_DIR / "exercises.js"
MEDIA_MAP_JS = DATA_DIR / "media_map.js"
ANATOMY_JS = DATA_DIR / "anatomy_paths.js"
INDEX_HTML = BASE_DIR / "index.html"
STYLES_CSS = BASE_DIR / "styles.css"
APP_JS = BASE_DIR / "app.js"
STANDALONE_HTML = BASE_DIR / "fitness-standalone.html"


def escape_script_tag(text: str) -> str:
    return text.replace("</script>", "<\\/script>").replace("</SCRIPT>", "<\\/SCRIPT>")


def main() -> int:
    raw_json = PLANS_JSON.read_text(encoding="utf-8")
    if "待补充" in raw_json or "TODO" in raw_json:
        print("[ERROR] plans.json 仍存在占位文本！", file=sys.stderr)
        return 1

    plans_obj = json.loads(raw_json)
    plans = plans_obj.get("plans", [])
    if len(plans) != 6:
        print(f"[ERROR] 板块数量应为 6，实际为 {len(plans)}", file=sys.stderr)
        return 1

    # 1. 写入 data/plans.js
    plans_js_content = (
        "// 自动由 build_standalone.py 从 data/plans.json 同步生成，请勿手动修改\n"
        f"window.FITNESS_PLANS = {json.dumps(plans_obj, ensure_ascii=False, indent=2)};\n"
    )
    PLANS_JS.write_text(plans_js_content, encoding="utf-8")

    # 2. 提取 plans.json 全部去重动作名并校验 exercises.js + media_map.js 覆盖率
    ex_text = EXERCISES_JS.read_text(encoding="utf-8")
    defined_names = set(re.findall(r'^\s*"([^"]+)":\s*\{', ex_text, flags=re.MULTILINE))

    if not MEDIA_MAP_JS.exists():
        print(f"[ERROR] 缺少媒体映射文件: {MEDIA_MAP_JS}，请先运行 fetch_v2_assets.py", file=sys.stderr)
        return 1
    if not ANATOMY_JS.exists():
        print(f"[ERROR] 缺少人体解剖路径文件: {ANATOMY_JS}，请先运行 fetch_v2_assets.py", file=sys.stderr)
        return 1

    media_text = MEDIA_MAP_JS.read_text(encoding="utf-8")
    anatomy_text = ANATOMY_JS.read_text(encoding="utf-8")
    m_json = re.search(r"window\.EXERCISE_MEDIA\s*=\s*(\{[\s\S]*\})\s*;", media_text)
    if not m_json:
        print("[ERROR] 无法解析 media_map.js 中的 EXERCISE_MEDIA", file=sys.stderr)
        return 1
    media_dict = json.loads(m_json.group(1))

    used_strength = set()
    used_warmups = set()
    used_stretches = set()

    for p in plans:
        days = p.get("days", [])
        if not days:
            print(f"[ERROR] 板块 {p.get('id')} 没有任何训练日！", file=sys.stderr)
            return 1
        for d in days:
            for item in d.get("exercises", []):
                used_strength.add(item["name"])
            for item in d.get("warmups", []):
                used_warmups.add(item["name"])
            for item in d.get("stretches", []):
                used_stretches.add(item["name"])

    all_used = used_strength | used_warmups | used_stretches
    missing = sorted(all_used - defined_names)
    if missing:
        print(f"[ERROR] 以下 {len(missing)} 个动作在 exercises.js 中缺失:", file=sys.stderr)
        for m in missing:
            print(f"  - {m}", file=sys.stderr)
        return 1

    missing_media = sorted(all_used - set(media_dict.keys()))
    if missing_media:
        print(f"[ERROR] 以下 {len(missing_media)} 个动作在 media_map.js 中缺失:", file=sys.stderr)
        for m in missing_media:
            print(f"  - {m}", file=sys.stderr)
        return 1

    gif_files = set()
    gif_covered = 0
    for name in sorted(all_used):
        frames = media_dict[name].get("frames", [])
        if len(frames) < 2:
            print(f"[ERROR] 动作 {name} 缺少双帧图片", file=sys.stderr)
            return 1
        for rel in frames:
            img_p = BASE_DIR / rel.lstrip("./")
            if not img_p.exists() or img_p.stat().st_size <= 1000:
                print(f"[ERROR] 缺少或损坏动作图: {img_p} ({name})", file=sys.stderr)
                return 1
        gif_rel = media_dict[name].get("gif")
        if gif_rel:
            gif_p = BASE_DIR / gif_rel.lstrip("./")
            if not gif_p.exists() or gif_p.stat().st_size <= 5000:
                print(f"[ERROR] 缺少或损坏动图 GIF: {gif_p} ({name})", file=sys.stderr)
                return 1
            gif_covered += 1
            gif_files.add(gif_p)
    gif_mb = sum(p.stat().st_size for p in gif_files) / (1024 * 1024)
    print(f"[OK] 连贯动图校验: {gif_covered}/{len(all_used)} 命中 | 去重GIF={len(gif_files)} ({gif_mb:.2f} MB)")

    # 3. 打包单文件 fitness-standalone.html
    html = INDEX_HTML.read_text(encoding="utf-8")
    css = STYLES_CSS.read_text(encoding="utf-8")
    js_plans = escape_script_tag(plans_js_content)
    js_ex = escape_script_tag(ex_text)
    js_media = escape_script_tag("window.__GROW_STANDALONE__ = true;\n" + media_text)
    js_anatomy = escape_script_tag(anatomy_text)
    js_app = escape_script_tag(APP_JS.read_text(encoding="utf-8"))

    # 移除 manifest link 和独立 SW 注册脚本，内联 CSS 与 JS（用 lambda 避免 replacement 反斜杠转义）
    html = re.sub(r'\s*<link rel="manifest"[^>]*>', "", html)
    html = re.sub(
        r'\s*<link rel="stylesheet" href="\./styles\.css">',
        lambda _: f"\n  <style>\n{css}\n  </style>",
        html,
    )
    html = re.sub(
        r'\s*<script src="\./data/plans\.js"></script>',
        lambda _: f"\n  <script>\n{js_plans}\n  </script>",
        html,
    )
    html = re.sub(
        r'\s*<script src="\./data/exercises\.js"></script>',
        lambda _: f"\n  <script>\n{js_ex}\n  </script>",
        html,
    )
    html = re.sub(
        r'\s*<script src="\./data/media_map\.js"></script>',
        lambda _: f"\n  <script>\n{js_media}\n  </script>",
        html,
    )
    html = re.sub(
        r'\s*<script src="\./data/anatomy_paths\.js"></script>',
        lambda _: f"\n  <script>\n{js_anatomy}\n  </script>",
        html,
    )
    html = re.sub(
        r'\s*<script src="\./app\.js"></script>',
        lambda _: f"\n  <script>\n{js_app}\n  </script>",
        html,
    )
    # 剔除仅用于 PWA HTTP 的 SW 注册块（精准匹配，避免跨标签吞掉业务脚本）
    html = re.sub(
        r"\s*<script>\s*if\s*\(\s*['\"]serviceWorker['\"][\s\S]*?</script>",
        "",
        html,
    )

    for marker in ("window.FITNESS_PLANS", "window.EXERCISE_GUIDE", "window.EXERCISE_MEDIA", "window.ANATOMY_PATHS", "STORAGE_PREFIX", "--accent-gradient"):
        if marker not in html:
            print(f"[ERROR] 单文件打包结果缺少关键内容: {marker}", file=sys.stderr)
            return 1

    STANDALONE_HTML.write_text(html, encoding="utf-8")

    print(
        f"[OK] 校验通过！板块={len(plans)} | 力量={len(used_strength)} | "
        f"热身={len(used_warmups)} | 拉伸={len(used_stretches)} | "
        f"总去重命中={len(all_used)}/{len(defined_names)} | 真实动作图=100%"
    )
    print(f"[OK] 已生成: {PLANS_JS}")
    print(f"[OK] 已生成单文件离线版: {STANDALONE_HTML} ({STANDALONE_HTML.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
