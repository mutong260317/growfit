"""
轻练 · GrowFit — 从 GitHub 公有领域库 yuhonas/free-exercise-db 拉取 91 个动作的真人始末双帧原图（零压缩）
并生成 data/media_map.js 供前端调用。
"""
import json
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
ASSETS_DIR = BASE_DIR / "assets" / "exercises"
MEDIA_MAP_JS = BASE_DIR / "data" / "media_map.js"
CDN_BASE = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/"

MAPPING = {
    # 胸部 (11)
    "哑铃支撑深幅俯卧撑": ("Close-Grip_Push-Up_off_of_a_Dumbbell", True),
    "地面哑铃卧推": ("Dumbbell_Floor_Press", False),
    "双杠臂屈伸": ("Parallel_Bar_Dip", False),
    "地面哑铃飞鸟": ("Dumbbell_Flyes", True),
    "站姿绳索夹胸": ("Cable_Crossover", False),
    "杠铃卧推": ("Barbell_Bench_Press_-_Medium_Grip", False),
    "器械上斜推胸": ("Leverage_Incline_Chest_Press", False),
    "上斜哑铃卧推": ("Incline_Dumbbell_Press", False),
    "器械下斜推胸": ("Leverage_Decline_Chest_Press", False),
    "器械坐姿推胸": ("Machine_Bench_Press", False),
    "坐姿绳索向上夹胸（低位滑轮）": ("Low_Cable_Crossover", False),
    # 背部 (12)
    "单臂哑铃俯身划船": ("One-Arm_Dumbbell_Row", False),
    "引体向上": ("Pullups", False),
    "双臂哑铃俯身划船": ("Bent_Over_Two-Dumbbell_Row", False),
    "绳索直臂下拉": ("Straight-Arm_Pulldown", False),
    "凳背支撑坐姿单臂绳索划船（中立握）": ("Leverage_Iso_Row", True),
    "凳背支撑坐姿单臂高位绳索划船（中立握）": ("Kneeling_Single-Arm_High_Pulley_Row", True),
    "坐姿单臂器械划船": ("Leverage_High_Row", True),
    "窄握坐姿绳索划船": ("Seated_Cable_Rows", False),
    "宽握坐姿绳索划船": ("Seated_Cable_Rows", True),
    "宽距中立握高位下拉": ("Wide-Grip_Lat_Pulldown", False),
    "V把中立握高位下拉": ("V-Bar_Pulldown", False),
    "罗马椅背部伸展": ("Hyperextensions_Back_Extensions", False),
    # 肩部 (10)
    "哑铃俯身反向飞鸟": ("Seated_Bent-Over_Rear_Delt_Raise", False),
    "坐姿哑铃肩上推举": ("Dumbbell_Shoulder_Press", False),
    "哑铃前平举": ("Front_Dumbbell_Raise", False),
    "哑铃侧平举": ("Side_Lateral_Raise", False),
    "站姿杠铃宽握推举": ("Standing_Military_Press", False),
    "器械反向飞鸟": ("Reverse_Machine_Flyes", False),
    "仰卧绳索面拉": ("Face_Pull", True),
    "单臂绳索Y字侧平举": ("Standing_Low-Pulley_Deltoid_Raise", False),
    "史密斯坐姿肩上推举": ("Smith_Machine_Overhead_Shoulder_Press", False),
    "绳索后束划船（绳把）": ("Cable_Rope_Rear-Delt_Rows", False),
    # 上臂 (13)
    "站姿哑铃过顶臂屈伸": ("Standing_Dumbbell_Triceps_Extension", False),
    "俯身单臂哑铃臂屈伸": ("Tricep_Dumbbell_Kickback", False),
    "哑铃交替弯举": ("Dumbbell_Alternate_Bicep_Curl", False),
    "哑铃锤式弯举": ("Hammer_Curls", False),
    "绳索过顶臂屈伸（绳把）": ("Triceps_Overhead_Extension_with_Rope", False),
    "杠铃弯举": ("Barbell_Curl", False),
    "地面坐姿绳索托臂弯举": ("Concentration_Curls", True),
    "仰卧杠铃臂屈伸": ("Lying_Triceps_Press", False),
    "坐姿哑铃过顶臂屈伸（靠背支撑）": ("Seated_Triceps_Press", False),
    "单臂绳索三头下压": ("Cable_One_Arm_Tricep_Extension", False),
    "仰卧哑铃臂屈伸": ("Lying_Dumbbell_Tricep_Extension", False),
    "绳索直杆三头下压": ("Triceps_Pushdown", False),
    "站姿绳索弯举": ("Standing_Biceps_Cable_Curl", False),
    # 腰腹 (1)
    "跪姿健腹轮前推": ("Ab_Roller", False),
    # 臀腿与小腿 (17)
    "哥本哈根侧平板髋内收": ("Side_Bridge", True),
    "单腿臀桥（对侧伸腿）": ("Single_Leg_Glute_Bridge", False),
    "哑铃后撤弓步（单侧示范）": ("Dumbbell_Rear_Lunge", False),
    "哑铃交替后撤弓步": ("Dumbbell_Rear_Lunge", False),
    "哑铃高脚杯深蹲": ("Goblet_Squat", False),
    "哑铃直腿硬拉": ("Stiff-Legged_Dumbbell_Deadlift", False),
    "站姿提踵（踏板）": ("Standing_Calf_Raises", False),
    "徒手站姿提踵（地面）": ("Rocking_Standing_Calf_Raise", False),
    "器械站姿提踵": ("Standing_Calf_Raises", False),
    "器械坐姿髋内收": ("Thigh_Adductor", False),
    "哑铃单腿硬拉": ("Kettlebell_One-Legged_Deadlift", True),
    "单腿旋转弓步蹲": ("Crossover_Reverse_Lunge", True),
    "哑铃保加利亚分腿蹲": ("Split_Squat_with_Dumbbells", False),
    "杠铃罗马尼亚硬拉": ("Romanian_Deadlift", False),
    "杠铃前蹲": ("Front_Barbell_Squat", False),
    "器械俯卧腿弯举": ("Lying_Leg_Curls", False),
    "原地分腿蹲": ("Split_Squats", False),
    # 热身激活 (16)
    "胸大肌滚动": ("Dynamic_Chest_Stretch", True),
    "肱三头肌滚动": ("Latissimus_Dorsi-SMR", True),
    "弹力带水平拉开": ("Band_Pull_Apart", False),
    "弹力带前后绕环": ("Round_The_World_Shoulder_Stretch", True),
    "俯卧Y字抬臂": ("Superman", True),
    "拉锯式平板支撑": ("Plank", True),
    "中上背滚动": ("Rhomboids-SMR", False),
    "肱二头肌滚动": ("Brachialis-SMR", False),
    "凳上跪姿肘屈伸": ("Childs_Pose", True),
    "臀部滚动": ("Piriformis-SMR", False),
    "小腿后侧滚动": ("Calves-SMR", False),
    "大腿后侧滚动": ("Hamstring-SMR", False),
    "大腿内侧滚动": ("Adductor", False),
    "弓步转体": ("Worlds_Greatest_Stretch", False),
    "弓步后移拉伸": ("Runners_Stretch", False),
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


def download_one(ex_id: str, frame: str) -> tuple[str, bool, str]:
    dst = ASSETS_DIR / ex_id / f"{frame}.jpg"
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.exists() and dst.stat().st_size > 1000:
        return f"{ex_id}/{frame}.jpg", True, "cached"

    url = f"{CDN_BASE}{ex_id}/{frame}.jpg"
    last_err = ""
    for _ in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "GrowFitMediaFetcher/1.0"})
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = resp.read()
            if len(data) > 1000:
                dst.write_bytes(data)
                return f"{ex_id}/{frame}.jpg", True, "downloaded"
            last_err = f"too small ({len(data)} bytes)"
        except Exception as exc:
            last_err = str(exc)
    return f"{ex_id}/{frame}.jpg", False, last_err


def main() -> int:
    unique_ids = sorted({v[0] for v in MAPPING.values()})
    tasks = [(ex_id, frame) for ex_id in unique_ids for frame in ("0", "1")]
    print(f"映射动作: {len(MAPPING)} 项 | 唯一图库 ID: {len(unique_ids)} | 目标图片: {len(tasks)} 张")

    ok_count = 0
    failed = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        futs = [pool.submit(download_one, ex_id, frame) for ex_id, frame in tasks]
        for fut in as_completed(futs):
            rel, ok, msg = fut.result()
            if ok:
                ok_count += 1
            else:
                failed.append((rel, msg))

    if failed:
        print(f"[ERROR] {len(failed)} 张下载失败:", file=sys.stderr)
        for rel, msg in failed[:15]:
            print(f"  - {rel}: {msg}", file=sys.stderr)
        return 1

    media_obj = {
        name: {"id": ex_id, "approx": approx}
        for name, (ex_id, approx) in MAPPING.items()
    }
    js_out = (
        "// 自动由 fetch_exercise_media.py 生成，图示源自 yuhonas/free-exercise-db (Unlicense Public Domain)\n"
        f'window.EXERCISE_MEDIA_CDN = "{CDN_BASE}";\n'
        f"window.EXERCISE_MEDIA = {json.dumps(media_obj, ensure_ascii=False, indent=2)};\n"
    )
    MEDIA_MAP_JS.write_text(js_out, encoding="utf-8")

    total_bytes = sum(p.stat().st_size for p in ASSETS_DIR.rglob("*.jpg"))
    print(f"[OK] 成功拉取 {ok_count}/{len(tasks)} 张原图，总大小: {total_bytes / (1024 * 1024):.2f} MB")
    print(f"[OK] 已生成: {MEDIA_MAP_JS}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
