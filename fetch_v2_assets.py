"""
轻练 · GrowFit v2.0.0 资产构建脚本：
1. 从 RepDB/exercise-dataset 拉取 70 项力量+动态热身动作的扁平矢量双帧插画 (start.webp + peak.webp)
2. 保留其余 21 项（泡沫轴滚压+静态拉伸）在 assets/exercises/ 中的原图，清理不再引用的旧力量图目录
3. 生成统一结构的 data/media_map.js
4. 解析 MuscleMapJS (MIT) 的正背面解剖路径，生成 data/anatomy_paths.js
"""
import json
import re
import shutil
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
REPDB_DIR = BASE_DIR / "assets" / "repdb"
FREEDB_DIR = BASE_DIR / "assets" / "exercises"
MEDIA_MAP_JS = BASE_DIR / "data" / "media_map.js"
ANATOMY_JS = BASE_DIR / "data" / "anatomy_paths.js"
SCRATCH_DIR = Path(r"C:\Users\Mutong\.gemini\antigravity\brain\16e3a6c9-bed1-4789-b838-ed11537927bb\scratch")

REPDB_CDN = "https://raw.githubusercontent.com/RepDB/exercise-dataset/main/images/flat/"
FREEDB_CDN = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/"
MUSCLEMAP_CDN = "https://raw.githubusercontent.com/abdofallah/MuscleMapJS/main/src/data/"

REPDB_MAPPING = {
    # 胸部 (11)
    "哑铃支撑深幅俯卧撑": ("deficit-push-ups", True),
    "地面哑铃卧推": ("dumbbell-floor-press", False),
    "双杠臂屈伸": ("dips", False),
    "地面哑铃飞鸟": ("db-fly", True),
    "站姿绳索夹胸": ("cable-fly", False),
    "杠铃卧推": ("bench-press", False),
    "器械上斜推胸": ("chest-press-machine", True),
    "上斜哑铃卧推": ("incline-db-press", False),
    "器械下斜推胸": ("chest-press-machine", True),
    "器械坐姿推胸": ("chest-press-machine", False),
    "坐姿绳索向上夹胸（低位滑轮）": ("cable-fly", True),
    # 背部 (12)
    "单臂哑铃俯身划船": ("single-arm-db-row", False),
    "引体向上": ("pull-up", False),
    "双臂哑铃俯身划船": ("bent-over-db-row", False),
    "绳索直臂下拉": ("straight-arm-pulldown", False),
    "凳背支撑坐姿单臂绳索划船（中立握）": ("one-arm-seated-cable-row", False),
    "凳背支撑坐姿单臂高位绳索划船（中立握）": ("one-arm-lat-pulldown", True),
    "坐姿单臂器械划船": ("chest-supported-machine-row", True),
    "窄握坐姿绳索划船": ("seated-cable-row", False),
    "宽握坐姿绳索划船": ("wide-grip-seated-cable-row", False),
    "宽距中立握高位下拉": ("lat-pulldown", False),
    "V把中立握高位下拉": ("v-bar-lat-pulldown", False),
    "罗马椅背部伸展": ("back-extension", False),
    # 肩部 (10)
    "哑铃俯身反向飞鸟": ("dumbbell-reverse-fly", False),
    "坐姿哑铃肩上推举": ("seated-db-press", False),
    "哑铃前平举": ("dumbbell-front-raise", False),
    "哑铃侧平举": ("lateral-raise", False),
    "站姿杠铃宽握推举": ("ohp", False),
    "器械反向飞鸟": ("machine-reverse-fly", False),
    "仰卧绳索面拉": ("face-pull", True),
    "单臂绳索Y字侧平举": ("cable-lateral-raise", False),
    "史密斯坐姿肩上推举": ("seated-smith-machine-shoulder-press", False),
    "绳索后束划船（绳把）": ("face-pull", True),
    # 上臂 (13)
    "站姿哑铃过顶臂屈伸": ("overhead-tricep-extension", False),
    "俯身单臂哑铃臂屈伸": ("tricep-kickback", False),
    "哑铃交替弯举": ("bicep-curl", False),
    "哑铃锤式弯举": ("hammer-curl", False),
    "绳索过顶臂屈伸（绳把）": ("cable-overhead-tricep-extension", False),
    "杠铃弯举": ("barbell-curl", False),
    "地面坐姿绳索托臂弯举": ("concentration-curl", True),
    "仰卧杠铃臂屈伸": ("skull-crusher", False),
    "坐姿哑铃过顶臂屈伸（靠背支撑）": ("seated-dumbbell-tricep-extension", False),
    "单臂绳索三头下压": ("single-arm-tricep-pushdown", False),
    "仰卧哑铃臂屈伸": ("db-skull-crusher", False),
    "绳索直杆三头下压": ("tricep-pushdown", False),
    "站姿绳索弯举": ("cable-curl", False),
    # 腰腹 (1)
    "跪姿健腹轮前推": ("ab-wheel-rollout", False),
    # 臀腿与小腿 (17)
    "哥本哈根侧平板髋内收": ("copenhagen-plank-raises", False),
    "单腿臀桥（对侧伸腿）": ("single-leg-glute-bridge", False),
    "哑铃后撤弓步（单侧示范）": ("reverse-lunge", False),
    "哑铃交替后撤弓步": ("db-lunge", False),
    "哑铃高脚杯深蹲": ("db-goblet-squat", False),
    "哑铃直腿硬拉": ("stiff-leg-deadlift", False),
    "站姿提踵（踏板）": ("standing-calf-raise", False),
    "徒手站姿提踵（地面）": ("bodyweight-calf-raise", False),
    "器械站姿提踵": ("machine-calf-raise", False),
    "器械坐姿髋内收": ("hip-adduction", False),
    "哑铃单腿硬拉": ("one-arm-single-leg-dumbbell-romanian-deadlift", False),
    "单腿旋转弓步蹲": ("kettlebell-rotational-lunge", True),
    "哑铃保加利亚分腿蹲": ("bulgarian-split-squat", False),
    "杠铃罗马尼亚硬拉": ("romanian-deadlift", False),
    "杠铃前蹲": ("front-squat", False),
    "器械俯卧腿弯举": ("leg-curl", False),
    "原地分腿蹲": ("split-squat", False),
    # 动态热身 (6)
    "弹力带水平拉开": ("band-pull-apart", False),
    "弹力带前后绕环": ("band-shoulder-external-rotation", True),
    "俯卧Y字抬臂": ("superman", True),
    "拉锯式平板支撑": ("downward-dog-to-plank", True),
    "弓步转体": ("worlds-greatest-stretch", False),
    "弓步后移拉伸": ("half-kneeling-hip-flexor-rock", False),
}

FREEDB_MAPPING = {
    # 泡沫轴滚压 & 青蛙趴 (10)
    "胸大肌滚动": ("Dynamic_Chest_Stretch", True),
    "肱三头肌滚动": ("Latissimus_Dorsi-SMR", True),
    "中上背滚动": ("Rhomboids-SMR", False),
    "肱二头肌滚动": ("Brachialis-SMR", False),
    "凳上跪姿肘屈伸": ("Childs_Pose", True),
    "臀部滚动": ("Piriformis-SMR", False),
    "小腿后侧滚动": ("Calves-SMR", False),
    "大腿后侧滚动": ("Hamstring-SMR", False),
    "大腿内侧滚动": ("Adductor", False),
    "青蛙趴前后移动": ("Groiners", True),
    # 练后拉伸 (11)
    "屈肘扶墙胸部拉伸": ("One_Arm_Against_Wall", False),
    "过顶肱三头肌拉伸": ("Overhead_Triceps", False),
    "双手扶竖杆侧向背阔肌拉伸": ("Standing_Lateral_Stretch", False),
    "扶固定物转体上背拉伸": ("Upper_Back_Stretch", True),
    "坐姿双手后握肩前侧拉伸": ("Chest_And_Front_Of_Shoulder_Stretch", False),
    "胸前交叉肩后侧拉伸": ("Shoulder_Stretch", False),
    "仰卧4字臀部拉伸": ("Lying_Glute", False),
    "扶墙站姿股四头肌拉伸": ("Quad_Stretch", False),
    "仰卧拉伸带腘绳肌拉伸": ("Leg-Up_Hamstring_Stretch", False),
    "坐姿蝴蝶式内收肌拉伸": ("Intermediate_Groin_Stretch", False),
    "扶墙直膝小腿拉伸": ("Calf_Stretch_Hands_Against_Wall", False),
}


def fetch_bytes(url: str) -> bytes:
    last_err = None
    for i in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 GrowFit/2.0"})
            with urllib.request.urlopen(req, timeout=20) as resp:
                return resp.read()
        except Exception as exc:
            last_err = exc
            time.sleep(0.4 * (i + 1))
    raise RuntimeError(f"Fetch failed {url}: {last_err}")


def download_repdb_one(rid: str, phase: str) -> tuple[str, bool, str]:
    dst = REPDB_DIR / rid / f"{phase}.webp"
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.exists() and dst.stat().st_size > 1000:
        return f"{rid}/{phase}.webp", True, "cached"
    url = f"{REPDB_CDN}{rid}-{phase}.webp"
    try:
        data = fetch_bytes(url)
        if len(data) <= 1000:
            return f"{rid}/{phase}.webp", False, f"too small ({len(data)} bytes)"
        dst.write_bytes(data)
        return f"{rid}/{phase}.webp", True, "downloaded"
    except Exception as exc:
        return f"{rid}/{phase}.webp", False, str(exc)


def download_freedb_one(fid: str, frame: str) -> tuple[str, bool, str]:
    dst = FREEDB_DIR / fid / f"{frame}.jpg"
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.exists() and dst.stat().st_size > 1000:
        return f"{fid}/{frame}.jpg", True, "cached"
    url = f"{FREEDB_CDN}{fid}/{frame}.jpg"
    try:
        data = fetch_bytes(url)
        if len(data) <= 1000:
            return f"{fid}/{frame}.jpg", False, f"too small ({len(data)} bytes)"
        dst.write_bytes(data)
        return f"{fid}/{frame}.jpg", True, "downloaded"
    except Exception as exc:
        return f"{fid}/{frame}.jpg", False, str(exc)


def parse_musclemap_ts(ts_text: str) -> list[dict]:
    # 提取 export const xxx: BodyPartPathData[] = [ ... ];
    m = re.search(r"=\s*(\[[\s\S]*\])\s*;?\s*$", ts_text.strip())
    if not m:
        raise ValueError("Unable to locate array in MuscleMapJS TS file")
    arr_str = m.group(1)
    # 转换为合法 JSON：单引号转双引号、未加引号 key 加双引号、去除尾随逗号
    arr_str = re.sub(r"(\{|,|\s)(slug|common|left|right):", r'\1"\2":', arr_str)
    arr_str = arr_str.replace("'", '"')
    arr_str = re.sub(r",(\s*[\]}])", r"\1", arr_str)
    return json.loads(arr_str)


def build_anatomy_js() -> None:
    parts_data = {}
    for side, fname, vb in (
        ("front", "male-front-paths.ts", "0 95 727 1280"),
        ("back", "male-back-paths.ts", "718 95 727 1280"),
    ):
        local_ts = SCRATCH_DIR / fname
        if local_ts.exists():
            ts_text = local_ts.read_text(encoding="utf-8")
        else:
            ts_text = fetch_bytes(MUSCLEMAP_CDN + fname).decode("utf-8")
        parsed = parse_musclemap_ts(ts_text)
        parts_data[side] = {
            "viewBox": vb,
            "parts": parsed,
        }

    out = (
        "// 自动由 fetch_v2_assets.py 从 MuscleMapJS (MIT License) 提取生成\n"
        f"window.ANATOMY_PATHS = {json.dumps(parts_data, ensure_ascii=False, separators=(',', ':'))};\n"
    )
    ANATOMY_JS.write_text(out, encoding="utf-8")
    print(f"[OK] 已生成专业人体解剖路径: {ANATOMY_JS} ({ANATOMY_JS.stat().st_size} bytes)")


def main() -> int:
    # 1. 拉取 RepDB 扁平矢量双帧 WebP
    rep_ids = sorted({v[0] for v in REPDB_MAPPING.values()})
    rep_tasks = [(rid, ph) for rid in rep_ids for ph in ("start", "peak")]

    # 2. 校验 FreeDB 21 项保留图片
    free_ids = sorted({v[0] for v in FREEDB_MAPPING.values()})
    free_tasks = [(fid, fr) for fid in free_ids for fr in ("0", "1")]

    print(f"RepDB 唯一动作: {len(rep_ids)} ({len(rep_tasks)} WebP) | FreeDB 保留: {len(free_ids)} ({len(free_tasks)} JPG)")

    failed = []
    ok_rep = 0
    ok_free = 0
    with ThreadPoolExecutor(max_workers=8) as pool:
        futs_rep = {pool.submit(download_repdb_one, rid, ph): "rep" for rid, ph in rep_tasks}
        futs_free = {pool.submit(download_freedb_one, fid, fr): "free" for fid, fr in free_tasks}
        all_futs = {**futs_rep, **futs_free}
        for fut in as_completed(all_futs):
            rel, ok, msg = fut.result()
            kind = all_futs[fut]
            if ok:
                if kind == "rep":
                    ok_rep += 1
                else:
                    ok_free += 1
            else:
                failed.append((kind, rel, msg))

    if failed:
        print(f"[ERROR] {len(failed)} 张资源下载失败:", file=sys.stderr)
        for kind, rel, msg in failed[:15]:
            print(f"  - [{kind}] {rel}: {msg}", file=sys.stderr)
        return 1

    # 3. 清理 assets/exercises/ 中未引用的旧力量图目录
    keep_set = set(free_ids)
    removed = 0
    if FREEDB_DIR.exists():
        for sub in FREEDB_DIR.iterdir():
            if sub.is_dir() and sub.name not in keep_set:
                shutil.rmtree(sub)
                removed += 1

    # 4. 写出统一 data/media_map.js
    media_obj = {}
    for name, (rid, approx) in REPDB_MAPPING.items():
        media_obj[name] = {
            "source": "repdb",
            "frames": [f"./assets/repdb/{rid}/start.webp", f"./assets/repdb/{rid}/peak.webp"],
            "cdn": [f"{REPDB_CDN}{rid}-start.webp", f"{REPDB_CDN}{rid}-peak.webp"],
            "approx": approx,
        }
    for name, (fid, approx) in FREEDB_MAPPING.items():
        media_obj[name] = {
            "source": "freedb",
            "frames": [f"./assets/exercises/{fid}/0.jpg", f"./assets/exercises/{fid}/1.jpg"],
            "cdn": [f"{FREEDB_CDN}{fid}/0.jpg", f"{FREEDB_CDN}{fid}/1.jpg"],
            "approx": approx,
        }

    media_js = (
        "// 自动由 fetch_v2_assets.py 生成\n"
        "// 力量与动态热身插画源自 RepDB (https://repdb.co) | 滚压与拉伸图示源自 yuhonas/free-exercise-db\n"
        f"window.EXERCISE_MEDIA = {json.dumps(media_obj, ensure_ascii=False, indent=2)};\n"
    )
    MEDIA_MAP_JS.write_text(media_js, encoding="utf-8")

    # 5. 生成 MuscleMapJS 解剖路径
    build_anatomy_js()

    rep_bytes = sum(p.stat().st_size for p in REPDB_DIR.rglob("*.webp"))
    free_bytes = sum(p.stat().st_size for p in FREEDB_DIR.rglob("*.jpg"))
    print(
        f"[OK] RepDB={ok_rep}/{len(rep_tasks)} ({rep_bytes / (1024 * 1024):.2f} MB) | "
        f"FreeDB={ok_free}/{len(free_tasks)} ({free_bytes / (1024 * 1024):.2f} MB) | "
        f"清理旧目录={removed} 个 | 合计媒体={(rep_bytes + free_bytes) / (1024 * 1024):.2f} MB"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
