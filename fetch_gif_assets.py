# -*- coding: utf-8 -*-
r"""
fetch_gif_assets.py — 为轻练 GrowFit v2.5.0 拉取并精准映射 91 个动作的 12 帧连贯循环 GIF
数据源：hasaneyldrm/exercises-dataset（1,324 动作开源库，180x180 12 帧连续动图）
缓存目录：D:\AI-Caches\（严禁写入 C 盘）
"""

import concurrent.futures
import json
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
GIFS_DIR = BASE_DIR / "assets" / "gifs"
MEDIA_MAP_JS = DATA_DIR / "media_map.js"
EXERCISES_JS = DATA_DIR / "exercises.js"

CACHE_INDEX = Path(r"D:\AI-Caches\exercises_dataset_index.json")
CACHE_VIDEOS = Path(r"D:\AI-Caches\exercises_dataset_videos.json")

RAW_BASE = "https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main"

# (dataset_id, gifApprox) — 基于 hasaneyldrm/exercises-dataset 实查 ID 精准映射 91 个动作
EX_TO_GIF_ID = {
    # 胸部
    "哑铃支撑深幅俯卧撑": ("0279", True),            # decline push-up（深幅替代）
    "地面哑铃卧推": ("0340", True),                  # dumbbell lying hammer press / 0289 bench press
    "双杠臂屈伸": ("0251", False),                   # chest dip
    "地面哑铃飞鸟": ("0308", True),                  # dumbbell fly
    "站姿绳索夹胸": ("0188", False),                 # cable middle fly
    "杠铃卧推": ("0025", False),                     # barbell bench press
    "器械上斜推胸": ("1299", False),                 # lever incline chest press
    "上斜哑铃卧推": ("0314", False),                 # dumbbell incline bench press
    "器械下斜推胸": ("1300", False),                 # lever decline chest press
    "器械坐姿推胸": ("0577", False),                 # lever chest press
    "坐姿绳索向上夹胸（低位滑轮）": ("0179", False),  # cable low fly

    # 背部
    "单臂哑铃俯身划船": ("0292", False),             # dumbbell one arm bent-over row
    "引体向上": ("0652", False),                     # pull-up
    "双臂哑铃俯身划船": ("0293", False),             # dumbbell bent over row
    "绳索直臂下拉": ("0199", False),                 # cable pushdown (straight arm) v. 2
    "凳背支撑坐姿单臂绳索划船（中立握）": ("0189", True), # cable one arm bent over row
    "凳背支撑坐姿单臂高位绳索划船（中立握）": ("0193", False), # cable one arm straight back high row (kneeling)
    "坐姿单臂器械划船": ("1313", False),             # lever unilateral row
    "窄握坐姿绳索划船": ("0861", False),             # cable seated row
    "宽握坐姿绳索划船": ("0159", False),             # cable decline seated wide-grip row
    "宽距中立握高位下拉": ("0198", False),           # cable pulldown
    "V把中立握高位下拉": ("2616", False),            # cable lateral pulldown with v-bar
    "罗马椅背部伸展": ("0489", False),               # hyperextension

    # 肩部
    "哑铃俯身反向飞鸟": ("0383", False),             # dumbbell reverse fly
    "坐姿哑铃肩上推举": ("0405", False),             # dumbbell seated shoulder press
    "哑铃前平举": ("0310", False),                   # dumbbell front raise
    "哑铃侧平举": ("0334", False),                   # dumbbell lateral raise
    "站姿杠铃宽握推举": ("1457", False),             # barbell standing wide military press
    "器械反向飞鸟": ("0602", False),                 # lever seated reverse fly
    "仰卧绳索面拉": ("0203", True),                  # cable rear delt row (with rope)
    "单臂绳索Y字侧平举": ("0192", True),             # cable one arm lateral raise
    "史密斯坐姿肩上推举": ("0765", False),           # smith seated shoulder press
    "绳索后束划船（绳把）": ("0203", False),         # cable rear delt row (with rope)

    # 上臂
    "站姿哑铃过顶臂屈伸": ("0426", True),            # dumbbell standing overhead press / triceps ext
    "俯身单臂哑铃臂屈伸": ("0354", False),           # dumbbell one arm kickback
    "哑铃交替弯举": ("0285", False),                 # dumbbell alternate biceps curl
    "哑铃锤式弯举": ("0313", False),                 # dumbbell hammer curl
    "绳索过顶臂屈伸（绳把）": ("0194", False),       # cable overhead triceps extension (rope attachment)
    "杠铃弯举": ("0031", False),                     # barbell curl
    "地面坐姿绳索托臂弯举": ("0195", True),          # cable preacher curl
    "仰卧杠铃臂屈伸": ("0061", False),               # barbell lying triceps extension
    "坐姿哑铃过顶臂屈伸（靠背支撑）": ("0330", True), # dumbbell incline triceps extension
    "单臂绳索三头下压": ("1723", False),             # cable one arm tricep pushdown
    "仰卧哑铃臂屈伸": ("0351", False),               # dumbbell lying triceps extension
    "绳索直杆三头下压": ("0201", False),             # cable pushdown
    "站姿绳索弯举": ("0868", False),                 # cable curl

    # 腰腹 & 腿臀
    "跪姿健腹轮前推": ("0857", False),               # wheel rollerout
    "哥本哈根侧平板髋内收": ("1775", False),         # side plank hip adduction
    "单腿臀桥（对侧伸腿）": ("3645", False),         # single leg bridge with outstretched leg
    "哑铃后撤弓步（单侧示范）": ("0381", False),     # dumbbell rear lunge
    "哑铃交替后撤弓步": ("0381", False),             # dumbbell rear lunge
    "哑铃高脚杯深蹲": ("1760", False),               # dumbbell goblet squat
    "哑铃直腿硬拉": ("0432", False),                 # dumbbell stiff leg deadlift
    "站姿提踵（踏板）": ("1490", False),             # standing calf raise (on a staircase)
    "徒手站姿提踵（地面）": ("1373", False),         # bodyweight standing calf raise
    "器械站姿提踵": ("0605", False),                 # lever standing calf raise
    "器械坐姿髋内收": ("0598", False),               # lever seated hip adduction
    "哑铃单腿硬拉": ("1756", True),                  # barbell single leg deadlift
    "单腿旋转弓步蹲": ("3635", True),                # dumbbell contralateral forward lunge
    "哑铃保加利亚分腿蹲": ("0410", False),           # dumbbell single leg split squat
    "杠铃罗马尼亚硬拉": ("0085", False),             # barbell romanian deadlift
    "杠铃前蹲": ("0042", False),                     # barbell front squat
    "器械俯卧腿弯举": ("0586", False),               # lever lying leg curl
    "原地分腿蹲": ("2368", False),                   # split squats

    # 热身激活 (16 项)
    "胸大肌滚动": ("1167", True),                    # dynamic chest stretch (male)
    "肱三头肌滚动": ("0817", True),                  # triceps stretch
    "弹力带水平拉开": ("0993", False),               # band reverse fly
    "弹力带前后绕环": ("1012", True),                # band twisting overhead press
    "俯卧Y字抬臂": ("3541", True),                   # dumbbell incline y-raise
    "拉锯式平板支撑": ("2204", False),               # roller body saw
    "中上背滚动": ("2208", False),                   # roller back stretch
    "肱二头肌滚动": ("2203", True),                  # roller seated shoulder flexor depresor retractor
    "凳上跪姿肘屈伸": ("1346", True),                # kneeling lat stretch
    "臀部滚动": ("2202", False),                     # roller hip stretch
    "小腿后侧滚动": ("1708", True),                  # assisted lying calves stretch
    "大腿后侧滚动": ("1511", True),                  # hamstring stretch
    "大腿内侧滚动": ("1712", True),                  # assisted side lying adductor stretch
    "弓步转体": ("1604", False),                     # world greatest stretch
    "弓步后移拉伸": ("1585", False),                 # runners stretch
    "青蛙趴前后移动": ("2571", False),               # rocking frog stretch

    # 练后拉伸 (11 项)
    "屈肘扶墙胸部拉伸": ("1405", False),             # back pec stretch
    "过顶肱三头肌拉伸": ("0643", False),             # overhead triceps stretch
    "双手扶竖杆侧向背阔肌拉伸": ("1346", True),      # kneeling lat stretch
    "扶固定物转体上背拉伸": ("1365", False),         # upper back stretch
    "坐姿双手后握肩前侧拉伸": ("1271", False),       # chest and front of shoulder stretch
    "胸前交叉肩后侧拉伸": ("0669", False),           # rear deltoid stretch
    "仰卧4字臀部拉伸": ("2567", True),               # seated piriformis stretch
    "扶墙站姿股四头肌拉伸": ("1512", True),          # all fours squad stretch
    "仰卧拉伸带腘绳肌拉伸": ("1599", False),         # standing hamstring and calf stretch with strap
    "坐姿蝴蝶式内收肌拉伸": ("1494", False),         # butterfly yoga pose
    "扶墙直膝小腿拉伸": ("1407", False),             # calf push stretch with hands against wall
}


def ensure_caches() -> tuple[list[dict], dict[str, str]]:
    CACHE_INDEX.parent.mkdir(parents=True, exist_ok=True)
    if not CACHE_INDEX.exists() or CACHE_INDEX.stat().st_size < 10000:
        req = urllib.request.Request(f"{RAW_BASE}/data/exercises.json", headers={"User-Agent": "Mozilla/5.0"})
        CACHE_INDEX.write_bytes(urllib.request.urlopen(req, timeout=45).read())
    if not CACHE_VIDEOS.exists():
        p = subprocess.run(
            ["gh", "api", "repos/hasaneyldrm/exercises-dataset/git/trees/main?recursive=1"],
            capture_output=True, text=True, encoding="utf-8", check=True,
        )
        tree = json.loads(p.stdout).get("tree", [])
        vids = [t["path"].split("/")[-1] for t in tree if t["path"].startswith("videos/") and t["path"].endswith(".gif")]
        CACHE_VIDEOS.write_text(json.dumps(vids, ensure_ascii=False), encoding="utf-8")

    items = json.loads(CACHE_INDEX.read_text(encoding="utf-8"))
    vids = json.loads(CACHE_VIDEOS.read_text(encoding="utf-8"))
    vid_by_id = {v.split("-")[0]: v for v in vids}
    return items, vid_by_id


def download_one(filename: str) -> tuple[str, int, str]:
    dst = GIFS_DIR / filename
    if dst.exists() and dst.stat().st_size > 5000 and dst.read_bytes()[:4] == b"GIF8":
        return filename, dst.stat().st_size, "cached"
    url = f"{RAW_BASE}/videos/{filename}"
    for _ in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            data = urllib.request.urlopen(req, timeout=25).read()
            if len(data) > 5000 and data[:4] == b"GIF8":
                dst.write_bytes(data)
                return filename, len(data), "downloaded"
        except Exception:
            pass
    raise RuntimeError(f"下载失败或无效 GIF: {url}")


def main() -> int:
    GIFS_DIR.mkdir(parents=True, exist_ok=True)
    _, vid_by_id = ensure_caches()

    ex_text = EXERCISES_JS.read_text(encoding="utf-8")
    all_names = re.findall(r'^\s*"([^"]+)":\s*\{', ex_text, flags=re.MULTILINE)
    missing_map = [n for n in all_names if n not in EX_TO_GIF_ID]
    if missing_map:
        print(f"[ERROR] 以下动作未在 EX_TO_GIF_ID 中配置: {missing_map}", file=sys.stderr)
        return 1

    missing_vid = [(n, gid) for n, (gid, _) in EX_TO_GIF_ID.items() if gid not in vid_by_id]
    if missing_vid:
        print(f"[ERROR] 以下 ID 在开源库 videos/ 中不存在: {missing_vid}", file=sys.stderr)
        return 1

    unique_files = sorted({vid_by_id[gid] for gid, _ in EX_TO_GIF_ID.values()})
    print(f"[开始下载] 共 {len(all_names)} 个动作 -> 去重后 {len(unique_files)} 个独立 GIF 文件...")

    results = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        futs = [pool.submit(download_one, fn) for fn in unique_files]
        for f in concurrent.futures.as_completed(futs):
            results.append(f.result())

    total_bytes = sum(sz for _, sz, _ in results)
    new_cnt = sum(1 for _, _, st in results if st == "downloaded")

    mm_text = MEDIA_MAP_JS.read_text(encoding="utf-8")
    m_json = re.search(r"window\.EXERCISE_MEDIA\s*=\s*(\{[\s\S]*\})\s*;", mm_text)
    if not m_json:
        print("[ERROR] 无法解析 media_map.js", file=sys.stderr)
        return 1
    media_dict = json.loads(m_json.group(1))

    exact_cnt = 0
    approx_cnt = 0
    for name in all_names:
        gid, is_approx = EX_TO_GIF_ID[name]
        fn = vid_by_id[gid]
        if is_approx:
            approx_cnt += 1
        else:
            exact_cnt += 1
        entry = media_dict.get(name, {})
        entry["gif"] = f"./assets/gifs/{fn}"
        entry["gifCdn"] = f"{RAW_BASE}/videos/{fn}"
        entry["gifApprox"] = bool(is_approx)
        media_dict[name] = entry

    out_js = (
        "// 自动由 fetch_v2_assets.py + fetch_gif_assets.py 生成\n"
        "// 力量与动态热身静图源自 RepDB | 拉伸滚压静图源自 free-exercise-db | 12 帧连贯动图源自 hasaneyldrm/exercises-dataset\n"
        f"window.EXERCISE_MEDIA = {json.dumps(media_dict, ensure_ascii=False, indent=2)};\n"
    )
    MEDIA_MAP_JS.write_text(out_js, encoding="utf-8")

    print(
        f"[OK] 完成！总动作={len(all_names)} | 精准命中={exact_cnt} | 近似替代={approx_cnt} | "
        f"去重GIF={len(unique_files)} (新下 {new_cnt}) | 总大小={total_bytes / (1024 * 1024):.2f} MB"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
