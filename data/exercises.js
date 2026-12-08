/**
 * 轻练 · GrowFit 全量动作教学百科
 * 覆盖 64 个正式力量动作 + 16 个热身激活动作 + 11 个练后拉伸动作（共 91 项）
 * 肌群 ID 约定：
 *   chest, front-delt, side-delt, rear-delt, biceps, triceps,
 *   lats, upper-back, lower-back, abs, glutes, quads, hamstrings, adductors, calves
 */
window.EXERCISE_GUIDE = {
  // ==================== 胸部（正式训练） ====================
  "哑铃支撑深幅俯卧撑": {
    en: "Dumbbell Deficit Push-Up",
    category: "strength",
    part: "胸部",
    equipment: "哑铃",
    primary: ["chest"],
    secondary: ["front-delt", "triceps", "abs"],
    steps: [
      "双手紧握六角或稳固哑铃置于肩外侧下方，身体保持一条直线，核心与臀部收紧。",
      "屈肘下放至胸口低于哑铃手柄平面，感受胸大肌充分拉伸，肘部与躯干约呈 45 度夹角。",
      "胸肌发力推起至肘关节微曲锁定前停顿，避免耸肩或塌腰。"
    ],
    breath: "下放吸气，推起呼气",
    mistake: "手腕外翻或塌腰借力，导致肩前侧与下背部压力过大。"
  },
  "地面哑铃卧推": {
    en: "Dumbbell Floor Press",
    category: "strength",
    part: "胸部",
    equipment: "哑铃",
    primary: ["chest"],
    secondary: ["triceps", "front-delt"],
    steps: [
      "仰卧地面屈膝踩实，肩胛骨微微后缩下沉贴紧地面，双手持哑铃置于胸线正上方。",
      "控制离心下放至大臂上臂后侧轻触地面即可停顿半秒，卸掉惯性反弹。",
      "由胸肌主导向上推起至两只哑铃微微靠拢，全程保持小臂垂直地面。"
    ],
    breath: "下放吸气，推起呼气",
    mistake: "大臂外展到 90 度硬砸地面，容易造成肘部不适与肩峰撞击。"
  },
  "双杠臂屈伸": {
    en: "Parallel-Bar Dip",
    category: "strength",
    part: "胸部",
    equipment: "双杠/单杠",
    primary: ["chest", "triceps"],
    secondary: ["front-delt"],
    steps: [
      "双手握杠撑起身体，沉肩不要缩脖子，躯干微微前倾约 15-20 度、双腿向后微屈交叉。",
      "屈肘缓慢下放至大臂略低于水平面，感受下胸与胸大肌外沿牵拉。",
      "胸肌发力推起还原，顶端保留微屈不锁死肘关节。"
    ],
    breath: "下放吸气，撑起呼气",
    mistake: "全程身体完全竖直且耸肩下沉太深，导致肩关节前侧撕扯感。"
  },
  "地面哑铃飞鸟": {
    en: "Dumbbell Floor Fly",
    category: "strength",
    part: "胸部",
    equipment: "哑铃",
    primary: ["chest"],
    secondary: ["front-delt"],
    steps: [
      "仰卧瑜伽垫屈膝，掌心相对持哑铃举至胸前上方，肘关节保持约 15-20 度固定微屈。",
      "沿大圆弧向两侧缓慢打开，直到上臂后侧轻触地面并感受胸大肌被拉长。",
      "用双臂抱大树的发力感将哑铃向胸前中线夹拢，顶端保持张力不碰撞。"
    ],
    breath: "打开吸气，夹拢呼气",
    mistake: "做成卧推弯肘上下直上直下，或者手臂伸太直伤到肘关节。"
  },
  "站姿绳索夹胸": {
    en: "Standing Cable Chest Fly",
    category: "strength",
    part: "胸部",
    equipment: "绳索",
    primary: ["chest"],
    secondary: ["front-delt", "abs"],
    steps: [
      "滑轮调至与肩同高或略高于肩，前后脚弓箭步站稳，躯干微前倾并沉肩挺胸。",
      "手肘保持固定微屈，双臂向身前中下方呈弧线夹拢至双手交叉或轻触。",
      "顶峰挤压胸肌停顿 1 秒，随后有控制地放回至胸肌充分展开。"
    ],
    breath: "打开吸气，夹拢呼气",
    mistake: "重量过大导致身体前后晃动借力，用二头肌和小臂去硬拽把手。"
  },
  "杠铃卧推": {
    en: "Barbell Bench Press",
    category: "strength",
    part: "胸部",
    equipment: "杠铃",
    primary: ["chest"],
    secondary: ["front-delt", "triceps"],
    steps: [
      "双脚踩实地面，臀部与上背紧贴卧推凳，肩胛骨后缩下沉，握距约 1.5 倍肩宽。",
      "出杠稳定后缓慢下放杠铃至下胸线（乳头下方约 1-2 厘米），小臂全程垂直地面。",
      "双脚发力驱动躯干稳定，胸肌爆发推起沿微斜弧线回到肩关节正上方。"
    ],
    breath: "下放前深吸憋气稳住核心，推过粘滞点呼气",
    mistake: "手腕后仰折腕、臀部离凳借力，或杠铃下放到锁骨颈部位置。"
  },
  "器械上斜推胸": {
    en: "Incline Machine Chest Press",
    category: "strength",
    part: "胸部",
    equipment: "固定器械",
    primary: ["chest"],
    secondary: ["front-delt", "triceps"],
    steps: [
      "调整座椅高度使手柄位于上胸与锁骨下方齐平，肩胛贴紧靠背并沉肩。",
      "吸气准备后，由上胸发力向前上方推出手柄，肘关节保持微屈不要超伸锁死。",
      "慢放 2-3 秒回到起始拉伸位，在配重片未相撞前继续下一组推起。"
    ],
    breath: "下放吸气，推出呼气",
    mistake: "座椅调太高导致肩前束代偿过多，或顶起时肩胛骨前伸离开靠背。"
  },
  "上斜哑铃卧推": {
    en: "Incline Dumbbell Bench Press",
    category: "strength",
    part: "胸部",
    equipment: "哑铃",
    primary: ["chest"],
    secondary: ["front-delt", "triceps"],
    steps: [
      "将靠背调至 30-45 度上斜角度，肩胛收紧贴实凳面，大臂与躯干呈约 45 度角。",
      "控制哑铃下放至上胸外侧深处，保持小臂始终垂直于地面。",
      "上胸发力垂直向上推起并向内微微靠拢，顶端不相互碰撞。"
    ],
    breath: "下放吸气，推起呼气",
    mistake: "凳角调得过高超过 45 度，把上斜推胸练成三角肌前束推举。"
  },
  "器械下斜推胸": {
    en: "Decline Machine Chest Press",
    category: "strength",
    part: "胸部",
    equipment: "固定器械",
    primary: ["chest"],
    secondary: ["triceps", "front-delt"],
    steps: [
      "调整座位让手柄与中下胸平齐，双脚踩稳踏板，后背与臀部贴紧椅垫。",
      "保持胸腔挺起、沉肩，沿器械轨迹向前下方稳定推出。",
      "离心慢速回收至下胸外沿充分拉伸，保持节奏连贯。"
    ],
    breath: "收回吸气，推出呼气",
    mistake: "含胸圆肩向前顶，造成下胸没感觉而三角肌前束发酸。"
  },
  "器械坐姿推胸": {
    en: "Seated Machine Chest Press",
    category: "strength",
    part: "胸部",
    equipment: "固定器械",
    primary: ["chest"],
    secondary: ["triceps", "front-delt"],
    steps: [
      "调节座椅使握把对准胸部中段，收紧肩胛并贴紧靠垫。",
      "胸大肌发力平稳向前推，顶端短暂停顿挤压胸肌中缝。",
      "缓慢回放至起始位，确保配重不砸底且全程张力不断。"
    ],
    breath: "回放吸气，推出呼气",
    mistake: "推出时耸肩或脖子前伸，借用斜方肌上部和三头肌抢工。"
  },
  "坐姿绳索向上夹胸（低位滑轮）": {
    en: "Seated Low-Pulley Cable Crossover",
    category: "strength",
    part: "胸部",
    equipment: "绳索",
    primary: ["chest"],
    secondary: ["front-delt"],
    steps: [
      "龙门架两侧调至最低位滑轮，训练凳放中间靠背竖直或微后仰，坐稳贴背。",
      "双手正握把手置于身体斜下方，手肘微屈固定，由上胸发力斜向上夹向锁骨前方。",
      "顶端双手靠近并挤压上胸 1 秒，随后缓慢下放至大臂回到身体两侧。"
    ],
    breath: "下放吸气，上夹呼气",
    mistake: "屈肘用二头肌向上弯举拉起，手臂弯曲角度在运动中不断变化。"
  },

  // ==================== 背部（正式训练） ====================
  "单臂哑铃俯身划船": {
    en: "Single-Arm Dumbbell Row",
    category: "strength",
    part: "背部",
    equipment: "哑铃",
    primary: ["lats"],
    secondary: ["upper-back", "rear-delt", "biceps"],
    steps: [
      "单膝单手支撑在平凳上保持背部平直，另一只脚稳稳踩地，手持哑铃自然下垂。",
      "先启动肩胛微下沉，再想象用手肘去划向同侧髋部后方，哑铃沿弧线拉向腰侧。",
      "顶峰收缩背阔肌停顿 1 秒，随后充分下放让背阔肌拉长至底部。"
    ],
    breath: "下放吸气，拉起呼气",
    mistake: "垂直上下直拉变成练二头肌，或为了拉大重量猛烈转体甩腰。"
  },
  "引体向上": {
    en: "Pull-Up",
    category: "strength",
    part: "背部",
    equipment: "双杠/单杠",
    primary: ["lats"],
    secondary: ["upper-back", "biceps", "abs"],
    steps: [
      "宽于肩或略宽于肩正握单杠，自然悬垂后先做肩胛下沉（把胸口微微挺向天花板）。",
      "背阔肌发力将身体向上拉，引导胸口靠近横杠，手肘顺势向身体两侧下方收。",
      "下巴过杠或上胸接近杠面后，控制速度 2-3 秒匀速下放至手臂伸直。"
    ],
    breath: "拉起呼气，下放吸气",
    mistake: "借腿部摆动甩浪、含胸圆肩或每次只拉半程就往下掉。"
  },
  "双臂哑铃俯身划船": {
    en: "Bent-Over Dumbbell Row",
    category: "strength",
    part: "背部",
    equipment: "哑铃",
    primary: ["upper-back", "lats"],
    secondary: ["rear-delt", "biceps", "lower-back"],
    steps: [
      "双脚与肩同宽屈髋俯身约 45 度，膝盖微屈、核心绷紧保持脊柱中立平直。",
      "双臂持哑铃自然下垂，向斜后上方拉向髋部两侧，夹紧两侧肩胛骨。",
      "短暂停顿感受中上背与背阔肌收缩，再控制速度放回起始位。"
    ],
    breath: "下放吸气，拉起呼气",
    mistake: "腰背弓起（龟背）或俯身角度越练越直立，导致下背部酸痛代偿。"
  },
  "绳索直臂下拉": {
    en: "Straight-Arm Cable Pulldown",
    category: "strength",
    part: "背部",
    equipment: "绳索",
    primary: ["lats"],
    secondary: ["triceps", "abs"],
    steps: [
      "面对高位滑轮站立后退半步，俯身约 20-30 度，双手握直杆或绳把伸直举至斜上方。",
      "手肘保持微微弯曲锁死角度，沉肩由背阔肌发力将把手沿弧线压向大腿前侧。",
      "底部收缩背阔肌 1 秒，再缓慢控制放回至背阔肌充分牵拉的上方位置。"
    ],
    breath: "上放吸气，下压呼气",
    mistake: "肘关节主动屈伸变成三头下压，或者用核心前倾压体重代偿。"
  },
  "凳背支撑坐姿单臂绳索划船（中立握）": {
    en: "Chest-Supported Single-Arm Neutral Cable Row",
    category: "strength",
    part: "背部",
    equipment: "绳索",
    primary: ["lats"],
    secondary: ["upper-back", "biceps"],
    steps: [
      "调节斜凳靠背置于绳索机前方，胸部紧贴凳背支撑躯干，单手掌心向内握住 D 形把手。",
      "保持躯干稳定不晃动，手肘贴近体侧向髋部后上方拉动把手。",
      "拉至大臂与躯干平齐后停顿 1 秒，缓慢前送让单侧背阔肌充分拉长。"
    ],
    breath: "前送吸气，拉回呼气",
    mistake: "拉动时大幅度转体借力，或大臂拉过躯干太多引起肩前探。"
  },
  "凳背支撑坐姿单臂高位绳索划船（中立握）": {
    en: "Incline-Bench-Braced Single-Arm High Cable Row (Neutral Grip)",
    category: "strength",
    part: "背部",
    equipment: "绳索",
    primary: ["lats"],
    secondary: ["upper-back", "biceps"],
    steps: [
      "绳索滑轮调至高位，斜凳调约 60-75 度面向滑轮，胸口靠稳凳背消除下背借力。",
      "单手中立握把手沿 45 度斜下方朝同侧腰际拉动，肩胛同步后缩下压。",
      "末端挤压背阔肌下沿，然后缓慢匀速放回至肩胛前伸。"
    ],
    breath: "放回吸气，下拉呼气",
    mistake: "耸肩用上斜方肌硬拽，或肘部拉得过于靠后偏离背阔肌力线。"
  },
  "坐姿单臂器械划船": {
    en: "Single-Arm Seated Machine Row",
    category: "strength",
    part: "背部",
    equipment: "固定器械",
    primary: ["lats", "upper-back"],
    secondary: ["biceps", "rear-delt"],
    steps: [
      "调整胸垫位置并坐稳，胸部贴紧胸垫，空余手轻扶机身辅助稳定身体。",
      "单手拉动把手向腰侧回拉，保持肘部贴近身体且不要主动耸肩。",
      "两侧均完成规定次数（含休息暂停段）后再确认完成整组。"
    ],
    breath: "前伸吸气，拉回呼气",
    mistake: "胸部离开胸垫大幅拧转身体，导致孤立背阔肌刺激变弱。"
  },
  "窄握坐姿绳索划船": {
    en: "Close-Grip Seated Cable Row",
    category: "strength",
    part: "背部",
    equipment: "绳索",
    primary: ["lats", "upper-back"],
    secondary: ["biceps", "rear-delt"],
    steps: [
      "双脚踩稳踏板，膝盖保持微屈，腰背挺直坐稳，双手握紧 V 型窄距把手。",
      "保持躯干基本垂直（可微前倾放松但不弓腰），双肘贴近肋部向小腹方向后拉。",
      "把手接近腹部时夹紧肩胛停顿 1 秒，再缓慢前送伸展背部。"
    ],
    breath: "前送吸气，拉回呼气",
    mistake: "像摇橹一样整个人大幅度前后躺倒借力，下背酸胀感强过背部。"
  },
  "宽握坐姿绳索划船": {
    en: "Wide-Grip Seated Cable Row",
    category: "strength",
    part: "背部",
    equipment: "绳索",
    primary: ["upper-back", "rear-delt"],
    secondary: ["lats", "biceps"],
    steps: [
      "装上宽距长直杆（宽于肩正握或中立握），挺胸立背坐稳在划船凳上。",
      "手肘外展约 45-60 度向胸下沿方向拉动长杆，重点收缩菱形肌与中下斜方肌。",
      "在肩胛骨充分收拢的位置停顿半秒，再控制缓慢前送。"
    ],
    breath: "前送吸气，拉回呼气",
    mistake: "拉得过高靠近脖子并伴随耸肩，反而刺激了上斜方肌。"
  },
  "宽距中立握高位下拉": {
    en: "Wide Neutral-Grip Lat Pulldown",
    category: "strength",
    part: "背部",
    equipment: "绳索",
    primary: ["lats"],
    secondary: ["upper-back", "biceps"],
    steps: [
      "选择宽距中立握（对握）横杆，调整腿垫卡紧大腿，挺胸微仰约 10-15 度。",
      "先下压肩胛骨，随后双肘向下垂直内收拉动横杆至锁骨与上胸附近。",
      "控制离心 2 秒放回至手臂伸直、背阔肌充分拉长。"
    ],
    breath: "上放吸气，下拉呼气",
    mistake: "手臂拉得太低使手腕翻折，或者身体后仰过度把高位下拉变成划船。"
  },
  "V把中立握高位下拉": {
    en: "V-Bar Neutral-Grip Lat Pulldown",
    category: "strength",
    part: "背部",
    equipment: "绳索",
    primary: ["lats"],
    secondary: ["biceps", "upper-back"],
    steps: [
      "高位滑轮挂上窄距 V 把，大腿固定在海绵垫下，掌心相对握稳。",
      "胸部微微上挺迎接把手，将手肘垂直拉向身体两侧直至 V 把接近上胸。",
      "停顿挤压背阔肌下部与内侧，随后有控制地上放还原。"
    ],
    breath: "上放吸气，下拉呼气",
    mistake: "含胸低头缩着拉，手臂发力比例过高导致小臂率先力竭。"
  },
  "罗马椅背部伸展": {
    en: "Roman Chair Back Extension",
    category: "strength",
    part: "背部",
    equipment: "固定器械",
    primary: ["lower-back", "glutes"],
    secondary: ["hamstrings"],
    steps: [
      "调整罗马椅垫片至腹股沟下方（不影响髋关节屈曲），双脚踩实踏板。",
      "保持脊柱平直或微收下巴，以髋关节为轴缓慢俯身下放至大腿后侧有拉伸感。",
      "臀部与竖脊肌共同发力抬起躯干至与双腿呈一条直线即止，切勿过度反弓腰。"
    ],
    breath: "下放吸气，抬起呼气",
    mistake: "顶端拼命向后过伸顶腰，导致腰椎关节挤压疼痛。"
  },

  // ==================== 肩部（正式训练） ====================
  "哑铃俯身反向飞鸟": {
    en: "Bent-Over Dumbbell Reverse Fly",
    category: "strength",
    part: "肩部",
    equipment: "哑铃",
    primary: ["rear-delt"],
    secondary: ["upper-back"],
    steps: [
      "坐凳前倾或站姿屈髋俯身接近水平，双手持轻重量哑铃自然下垂于腿前。",
      "肩胛保持稳定不夹死，手肘微屈固定，用三角肌后束带动双臂向两侧上方弧线抬起。",
      "抬至与肩平齐后短暂控制，慢速下放不靠惯性甩动。"
    ],
    breath: "下放吸气，抬起呼气",
    mistake: "盲目选大重量导致大幅借力甩腰，或者用菱形肌拼命夹肩胛抢后束的功。"
  },
  "坐姿哑铃肩上推举": {
    en: "Seated Dumbbell Shoulder Press",
    category: "strength",
    part: "肩部",
    equipment: "哑铃",
    primary: ["front-delt", "side-delt"],
    secondary: ["triceps", "upper-back"],
    steps: [
      "将靠背调至 75-85 度微斜角度，腰背贴稳、核心收紧，大臂位于肩胛骨平面（向前微收约 30 度）。",
      "吸气准备，三角肌发力沿垂直向上微向内合的轨迹推起哑铃，顶端手肘微屈。",
      "缓慢离心下放至哑铃齐平耳朵或略低于耳朵位置，保持张力不断。"
    ],
    breath: "下放吸气，推起呼气",
    mistake: "大臂完全向正两侧打开（180 度）或下背离开靠垫反弓顶起。"
  },
  "哑铃前平举": {
    en: "Dumbbell Front Raise",
    category: "strength",
    part: "肩部",
    equipment: "哑铃",
    primary: ["front-delt"],
    secondary: ["side-delt", "chest"],
    steps: [
      "自然站立双脚与肩同宽，核心微绷紧防止晃动，双手持哑铃置于大腿前侧。",
      "沉肩不耸肩，手肘保持微屈固定，将哑铃沿弧线平稳向前抬高至略高于肩平位置。",
      "顶端停顿 0.5 秒后控制下放，不要让哑铃直接砸回腿前。"
    ],
    breath: "上抬呼气，下放吸气",
    mistake: "依靠挺腰后仰甩起重量，或者每次抬起时耸起斜方肌。"
  },
  "哑铃侧平举": {
    en: "Dumbbell Lateral Raise",
    category: "strength",
    part: "肩部",
    equipment: "哑铃",
    primary: ["side-delt"],
    secondary: ["upper-back"],
    steps: [
      "双脚站稳，躯干微微前倾约 10 度，双手持哑铃置于体侧前方，手肘微屈约 15 度。",
      "沉肩，想象把手腕向远处甩出去而非向上拎，沿着肩胛骨平面抬起至大臂略低于肩高。",
      "慢放 2 秒回落至体侧保留微张力，保持全程中束持续受力。"
    ],
    breath: "抬起呼气，下放吸气",
    mistake: "耸肩借斜方肌硬提，或大拇指过度朝下内旋导致肩峰夹挤。"
  },
  "站姿杠铃宽握推举": {
    en: "Standing Wide-Grip Barbell Overhead Press",
    category: "strength",
    part: "肩部",
    equipment: "杠铃",
    primary: ["front-delt", "side-delt"],
    secondary: ["triceps", "abs"],
    steps: [
      "站姿双脚与肩同宽，臀部与核心全程绷紧锁住骨盆，宽于肩正握杠铃置于锁骨上方。",
      "下巴微后收让出路线，向上垂直推起杠铃至头顶正上方，头顺势微向前探钻入杠下。",
      "控速下放回上胸位置，保持小臂尽量垂直地面。"
    ],
    breath: "下放吸气稳住腹压，推起过头后呼气",
    mistake: "推举过程中腰椎过度后弯变成 standing incline press（站姿上斜推）。"
  },
  "器械反向飞鸟": {
    en: "Reverse Pec-Deck Machine Fly",
    category: "strength",
    part: "肩部",
    equipment: "固定器械",
    primary: ["rear-delt"],
    secondary: ["upper-back"],
    steps: [
      "调节座椅使握把与肩同高，胸口贴紧胸垫，双手采用对握或正握伸直微屈。",
      "沉肩并尽量向外远处延展手臂，由三角肌后束主导将手柄向两侧后方打开。",
      "当大臂与躯干呈一条直线时停顿 1 秒，再缓慢合并回收。"
    ],
    breath: "收回吸气，打开呼气",
    mistake: "过度向后扯得超过躯干平面，变成上背肩胛骨拼命挤夹。"
  },
  "仰卧绳索面拉": {
    en: "Supine Cable Face Pull",
    category: "strength",
    part: "肩部",
    equipment: "绳索",
    primary: ["rear-delt", "upper-back"],
    secondary: ["biceps"],
    steps: [
      "在低位或中位滑轮前平躺于训练凳，双手对握绳索两端把手伸直对准滑轮。",
      "保持上背部稳定，向额头或眼眉两侧后方拉动绳索，同时小臂做外旋展肘动作。",
      "顶端感受三角肌后束与肩袖外旋肌酸胀，控速放回。"
    ],
    breath: "放回吸气，拉回呼气",
    mistake: "肘部下掉变成练二头弯举，或者把手拉向下巴导致内旋挤压。"
  },
  "单臂绳索Y字侧平举": {
    en: "Single-Arm Cable Y Raise",
    category: "strength",
    part: "肩部",
    equipment: "绳索",
    primary: ["side-delt"],
    secondary: ["upper-back"],
    steps: [
      "滑轮调至腕部或膝盖高度，侧对龙门架站稳，外侧手跨过身前握住无把手绳球或 D 环。",
      "固定手肘微屈，沿斜前上方呈 Y 字轨迹单臂向远处拉起至肩高。",
      "按计划完成前段次数后微歇 5 秒再做后段，左右两侧均完成后确认整组。"
    ],
    breath: "抬起呼气，下放吸气",
    mistake: "身体随绳索向内倾斜借力甩起，或手肘角度在运动中大起大落。"
  },
  "史密斯坐姿肩上推举": {
    en: "Seated Smith Machine Shoulder Press",
    category: "strength",
    part: "肩部",
    equipment: "固定器械",
    primary: ["front-delt", "side-delt"],
    secondary: ["triceps"],
    steps: [
      "将高背凳摆在史密斯架正下方，靠背约 80 度，横杆下放对齐下巴或锁骨上方。",
      "中宽距正握横杆，解锁后沉肩稳住核心，垂直向上推举至肘微屈。",
      "离心慢放 2 秒到下巴下沿停顿再推，避免借臀部前滑。"
    ],
    breath: "下放吸气，推起呼气",
    mistake: "凳子放太靠前或靠后导致推举轨迹别扭，手腕被迫反折。"
  },
  "绳索后束划船（绳把）": {
    en: "Rope Cable Rear-Delt Row",
    category: "strength",
    part: "肩部",
    equipment: "绳索",
    primary: ["rear-delt"],
    secondary: ["upper-back"],
    steps: [
      "高位或眼平高度挂双头绳把，双手对握后退两步弓步站稳。",
      "大臂保持高位水平外展（约与肩同高），将手肘向后拉开至大臂与肩平齐。",
      "注意手腕随动作微向两侧掰开绳把，集中挤压三角肌后束。"
    ],
    breath: "前伸吸气，拉回呼气",
    mistake: "大臂贴紧身体拉成背阔肌划船，或者耸起斜方肌上束硬拽。"
  },

  // ==================== 上臂（正式训练：二头 & 三头） ====================
  "站姿哑铃过顶臂屈伸": {
    en: "Standing Overhead Dumbbell Triceps Extension",
    category: "strength",
    part: "上臂",
    equipment: "哑铃",
    primary: ["triceps"],
    secondary: ["abs"],
    steps: [
      "站立核心与臀部收紧避免塌腰，双手虎口托住单只哑铃内片举至头顶正上方。",
      "保持大臂紧贴头部两侧不动，屈肘缓慢将哑铃下放至脑后最深拉伸位。",
      "肱三头肌长头发力伸肘推回顶峰，控制肘关节不要向外大幅张开。"
    ],
    breath: "下放吸气，伸肘呼气",
    mistake: "大臂随重量前后晃动，或者为了推起最后几次疯狂挺腰反弓。"
  },
  "俯身单臂哑铃臂屈伸": {
    en: "Single-Arm Dumbbell Triceps Kickback",
    category: "strength",
    part: "上臂",
    equipment: "哑铃",
    primary: ["triceps"],
    secondary: ["rear-delt"],
    steps: [
      "一手扶稳凳面或膝盖，上身俯身接近水平，持铃侧大臂抬平至与躯干平行并夹紧体侧。",
      "锁死大臂位置不动，只通过肘关节向后伸直小臂，在完全伸直处挤压三头肌 1 秒。",
      "慢放回屈肘 90 度位置即可，不要向前摆过垂直线卸力。"
    ],
    breath: "屈肘吸气，伸直呼气",
    mistake: "用肩部带动整个大臂像钟摆一样甩动，三头肌受力极差。"
  },
  "哑铃交替弯举": {
    en: "Alternating Dumbbell Curl",
    category: "strength",
    part: "上臂",
    equipment: "哑铃",
    primary: ["biceps"],
    secondary: ["upper-back"],
    steps: [
      "双脚站稳，大臂轻贴身体两侧，双手持哑铃掌心相对置于体侧。",
      "一侧发力弯举同时小臂顺势外旋成掌心向上（小拇指略高于大拇指），拉至肩前收缩。",
      "控制离心缓慢下放回到原位后再换另一侧，左右均完成后计 1 组。"
    ],
    breath: "下放吸气，弯举呼气",
    mistake: "借腰部甩动把哑铃抛起来，或弯举到顶部时手肘向前甩得太高。"
  },
  "哑铃锤式弯举": {
    en: "Dumbbell Hammer Curl",
    category: "strength",
    part: "上臂",
    equipment: "哑铃",
    primary: ["biceps"],
    secondary: ["upper-back"],
    steps: [
      "自然站立挺胸，双手掌心始终朝向身体内侧（对握/锤式握法）握住哑铃。",
      "锁死大臂贴紧体侧，向上弯举至小臂紧贴二头肌并短暂停顿挤压肱肌与肱桡肌。",
      "慢速下放至肘部微屈保留张力，切忌靠惯性反弹。"
    ],
    breath: "下放吸气，弯举呼气",
    mistake: "肩部前探耸起，或手腕向内过度弯曲导致小臂先酸。"
  },
  "绳索过顶臂屈伸（绳把）": {
    en: "Overhead Cable Rope Triceps Extension",
    category: "strength",
    part: "上臂",
    equipment: "绳索",
    primary: ["triceps"],
    secondary: ["abs"],
    steps: [
      "背对龙门架，绳索调至中低位或高位，弓步站稳前倾躯干，双手握绳把置于脑后。",
      "保持大臂固定在耳侧斜上方，由三头肌发力向前上方伸直双肘并在末端微微分开绳头。",
      "缓慢屈肘放回脑后最深处，充分拉长三头肌长头后再推。"
    ],
    breath: "回放吸气，伸肘呼气",
    mistake: "肘部外八太宽或大臂上下大幅摆动，变成靠肩膀推重量。"
  },
  "杠铃弯举": {
    en: "Barbell Biceps Curl",
    category: "strength",
    part: "上臂",
    equipment: "杠铃",
    primary: ["biceps"],
    secondary: ["abs"],
    steps: [
      "与肩同宽反握直杆或曲杆，双脚踩稳、臀部核心收紧，大臂夹住体侧。",
      "仅以肘关节为轴将杠铃弯举至肩前高度，顶峰收缩肱二头肌 1 秒。",
      "控制 2-3 秒匀速下放至手臂接近伸直，底端不要借晃动反弹。"
    ],
    breath: "下放吸气，弯举呼气",
    mistake: "身体大幅后仰甩腰借力，或弯举顶端向前顶肘靠三角肌前束撑着。"
  },
  "地面坐姿绳索托臂弯举": {
    en: "Floor-Seated Knee-Supported Cable Curl",
    category: "strength",
    part: "上臂",
    equipment: "绳索",
    primary: ["biceps"],
    secondary: [],
    steps: [
      "面对低位滑轮席地屈膝而坐，双脚踩稳地面，将上臂后侧稳定搭靠在双膝内上方。",
      "锁死大臂不动以消除肩部代偿，集中用二头肌将短杆向眉心方向弯举。",
      "慢放回起始伸展位，感受肌肉被绳索持续牵拉的张力。"
    ],
    breath: "下放吸气，弯举呼气",
    mistake: "手腕在发力时向内钩腕，导致小臂屈肌代偿过多。"
  },
  "仰卧杠铃臂屈伸": {
    en: "Lying Barbell Triceps Extension",
    category: "strength",
    part: "上臂",
    equipment: "杠铃",
    primary: ["triceps"],
    secondary: ["front-delt"],
    steps: [
      "仰卧平凳双手窄握曲杆或直杆举至肩正上方，并将大臂微微向头顶方向后倾约 15 度。",
      "固定大臂角度不动，屈肘缓慢将杠铃下放至额头上方或发际线后方。",
      "发力伸直肘关节回到斜上方张力位（非完全垂直于地面），保持三头肌持续紧张。"
    ],
    breath: "下放吸气，推起呼气",
    mistake: "下放时手肘向两侧外展过大，或者完全垂直锁定导致顶峰卸力。"
  },
  "坐姿哑铃过顶臂屈伸（靠背支撑）": {
    en: "Seated Supported Overhead Dumbbell Triceps Extension",
    category: "strength",
    part: "上臂",
    equipment: "哑铃",
    primary: ["triceps"],
    secondary: [],
    steps: [
      "坐在高背凳或短靠背凳上保持腰背贴稳，双手合托一只哑铃举过头顶。",
      "收紧手肘贴近耳侧，控速下放哑铃至颈后深处，充分拉伸三头肌长头。",
      "顺滑伸直肘关节推至顶部（微屈不锁死），避免后仰离开靠背。"
    ],
    breath: "下放吸气，伸起呼气",
    mistake: "肘关节外撇过大导致肘内侧肌腱牵拉不适。"
  },
  "单臂绳索三头下压": {
    en: "Single-Arm Cable Triceps Pushdown",
    category: "strength",
    part: "上臂",
    equipment: "绳索",
    primary: ["triceps"],
    secondary: [],
    steps: [
      "面对高位滑轮站立，单手正握或反握无把手绳头/D环，大臂紧贴身体侧面。",
      "保持肩部下沉与大臂静止，发力下压至手臂完全伸直，在底部挤压三头肌外侧头。",
      "控制速度回放到小臂略高于水平面（肘关节充分折叠）即可。"
    ],
    breath: "回放吸气，下压呼气",
    mistake: "肩部前扣借助身体体重下压，或者大臂随绳索向上翘起。"
  },
  "仰卧哑铃臂屈伸": {
    en: "Lying Dumbbell Triceps Extension",
    category: "strength",
    part: "上臂",
    equipment: "哑铃",
    primary: ["triceps"],
    secondary: [],
    steps: [
      "仰卧平凳，双手对握两只哑铃举至上方，大臂微微向头后侧倾斜以维持长头张力。",
      "保持掌心相对、大臂锁死，屈肘将哑铃下放至双耳两侧。",
      "发力伸肘推回起始斜上方位置，两臂轨迹保持平行对称。"
    ],
    breath: "下放吸气，伸肘呼气",
    mistake: "单手快慢不一或用肩关节上推代替肘关节屈伸。"
  },
  "绳索直杆三头下压": {
    en: "Straight-Bar Cable Triceps Pushdown",
    category: "strength",
    part: "上臂",
    equipment: "绳索",
    primary: ["triceps"],
    secondary: ["abs"],
    steps: [
      "面向高位滑轮，双脚略前后站立微前倾，双手与肩同宽正握直杆。",
      "把肘部夹紧固定在身体两侧肋骨旁，向下压直手臂至大腿前侧停顿挤压 1 秒。",
      "慢放回至小臂接近贴近大臂，注意腕关节保持中立平直。"
    ],
    breath: "回放吸气，下压呼气",
    mistake: "把重量压在身体上方靠耸肩和弯腰下压，失去三头肌孤立刺激。"
  },
  "站姿绳索弯举": {
    en: "Standing Cable Curl",
    category: "strength",
    part: "上臂",
    equipment: "绳索",
    primary: ["biceps"],
    secondary: [],
    steps: [
      "低位滑轮挂直杆或曲杆，双脚踩稳面对滑轮后退一小步形成初始张力。",
      "沉肩将大臂固定在身侧，二头肌发力向上弯举至顶峰停顿挤压。",
      "控制离心 2-3 秒缓缓下放，全程保持绳索不松弛、配重不撞击。"
    ],
    breath: "下放吸气，弯举呼气",
    mistake: "借脚步重心后移甩起把手，或弯举时大臂不断向前抬起。"
  },

  // ==================== 腰腹（正式训练） ====================
  "跪姿健腹轮前推": {
    en: "Kneeling Ab Wheel Rollout",
    category: "strength",
    part: "腰腹",
    equipment: "健腹轮/凳子",
    primary: ["abs"],
    secondary: ["lats", "front-delt"],
    steps: [
      "双膝跪在软垫上，双手抓紧健腹轮置于肩下方，先做骨盆后倾（微卷尾骨、收紧腹肌与臀部）。",
      "保持微含胸圆背的腹肌张力向前滚出，控制在不塌腰的最大安全延伸范围停顿半秒。",
      "想像用肋骨向骨盆折叠、腹肌带动手臂把轮子拉回起始膝前位置。"
    ],
    breath: "前推吸气稳腹压，拉回呼气",
    mistake: "前推时腰椎下塌顶腰，或者拉回时只靠屁股往后坐回脚跟偷懒。"
  },

  // ==================== 臀腿与小腿（正式训练） ====================
  "哥本哈根侧平板髋内收": {
    en: "Copenhagen Adductor Plank",
    category: "strength",
    part: "大腿",
    equipment: "徒手",
    primary: ["adductors"],
    secondary: ["abs", "glutes"],
    steps: [
      "侧卧支撑在单侧小臂上（肘位于肩正下方），上方腿内侧稳稳架在矮凳或沙发边缘（初学者可架在膝盖处）。",
      "核心与大腿内侧发力抬起骨盆，使身体从头到脚踝成一条直斜线，下方腿离地悬空微并拢。",
      "稳定保持 30 秒后立刻换另一侧支撑 30 秒，两侧都完成计为 1 组。"
    ],
    breath: "保持匀速浅深呼吸，切忌长时间憋气",
    mistake: "骨盆向后扭转掉下来或塌腰耸肩，引起支撑侧肩膀酸痛。"
  },
  "单腿臀桥（对侧伸腿）": {
    en: "Single-Leg Glute Bridge",
    category: "strength",
    part: "大腿",
    equipment: "徒手",
    primary: ["glutes", "hamstrings"],
    secondary: ["abs"],
    steps: [
      "仰卧屈膝，一只脚掌离肩略窄踩实地面，另一条腿伸直抬起与支撑大腿保持平行。",
      "核心微收避免顶腰，发力脚跟蹬地将臀部顶起至肩-髋-膝呈一条直线。",
      "顶端夹紧臀大肌停顿 1 秒，控速下放至臀部轻触地面即起。"
    ],
    breath: "下放吸气，顶起呼气",
    mistake: "支撑脚放得太远导致大腿后侧抽筋，或发力时骨盆歪斜向一侧倾斜。"
  },
  "哑铃后撤弓步（单侧示范）": {
    en: "Dumbbell Reverse Lunge (Single-Side)",
    category: "strength",
    part: "大腿",
    equipment: "哑铃",
    primary: ["glutes", "quads"],
    secondary: ["hamstrings", "abs"],
    steps: [
      "双手持哑铃自然下垂于体侧，保持核心绷紧、躯干微微前倾约 10-15 度。",
      "一侧脚向后迈出一大步，屈膝下蹲至前侧大腿接近水平、后侧膝盖轻悬于地面上方。",
      "前腿全脚掌踩实发力蹬地起身还原，单侧连做规定次数后再换另一侧。"
    ],
    breath: "后撤下蹲吸气，蹬起呼气",
    mistake: "迈步太窄像走钢丝站不稳，或前侧膝盖大幅内扣偏离脚尖方向。"
  },
  "哑铃交替后撤弓步": {
    en: "Alternating Dumbbell Reverse Lunge",
    category: "strength",
    part: "大腿",
    equipment: "哑铃",
    primary: ["glutes", "quads"],
    secondary: ["hamstrings", "abs"],
    steps: [
      "双脚与髋同宽站稳，双手持哑铃置体侧，左脚向后大步撤出并顺势垂直下蹲。",
      "重心落在前侧支撑腿的中后掌与臀部上，前腿发力站回起始站姿。",
      "随后换右脚向后撤出交替进行，全程保持骨盆水平不左右晃动。"
    ],
    breath: "下蹲吸气，站起呼气",
    mistake: "站起时靠后脚拼命向前蹬弹起，而不是前腿臀股发力。"
  },
  "哑铃高脚杯深蹲": {
    en: "Dumbbell Goblet Squat",
    category: "strength",
    part: "大腿",
    equipment: "哑铃",
    primary: ["quads", "glutes"],
    secondary: ["abs", "upper-back"],
    steps: [
      "双手托住单只哑铃上端贴近胸前，双脚略宽于肩、脚尖微外展约 15-30 度。",
      "吸气挺胸稳住核心，屈髋屈膝向两腿之间垂直坐下至大腿低于水平面，手肘可轻落膝内侧。",
      "全脚掌均匀踩地，臀腿同时发力垂直站起回到直立状态。"
    ],
    breath: "下蹲吸气，站起呼气",
    mistake: "哑铃离开胸口向前坠导致上背弓起，或者底部脚跟离地重心前扑。"
  },
  "哑铃直腿硬拉": {
    en: "Dumbbell Stiff-Leg Deadlift",
    category: "strength",
    part: "大腿",
    equipment: "哑铃",
    primary: ["hamstrings", "glutes"],
    secondary: ["lower-back"],
    steps: [
      "双脚与髋同宽，膝盖微屈锁住约 10 度（非完全僵直），双手持哑铃贴近大腿前侧。",
      "保持背部绝对平直，臀部向正后方推坐，顺着腿前侧缓慢下放哑铃至小腿中上段（感到腘绳肌强烈牵拉）。",
      "臀部向前顶出、腘绳肌发力带动躯干立直，顶部夹紧臀部但不反弓腰。"
    ],
    breath: "下放吸气，起身呼气",
    mistake: "为了把哑铃放到底去碰地面而强行弯腰（弓背），把压力全转到腰椎。"
  },
  "站姿提踵（踏板）": {
    en: "Standing Calf Raise (Step/Plate)",
    category: "strength",
    part: "小腿",
    equipment: "徒手",
    primary: ["calves"],
    secondary: [],
    steps: [
      "前脚掌踩在踏板或垫片边缘（悬空脚跟），一手扶稳立柱或墙面保持平衡。",
      "缓慢下放脚跟至低于踏板水平面的最低点，停顿 1 秒充分拉伸跟腱与腓肠肌。",
      "前脚掌发力踮起至最高点，顶峰收缩小腿肌群停顿 1 秒再慢放。"
    ],
    breath: "下放吸气，踮起呼气",
    mistake: "像装了弹簧一样上下快速弹震，完全跳过底部最关键的拉伸停顿。"
  },
  "徒手站姿提踵（地面）": {
    en: "Bodyweight Standing Calf Raise (Floor)",
    category: "strength",
    part: "小腿",
    equipment: "徒手",
    primary: ["calves"],
    secondary: [],
    steps: [
      "双手轻扶墙面或器械立柱站稳，双脚平行同髋宽踩实地面，膝盖微屈或伸直锁定。",
      "脚跟发力向上尽可能高地踮起，重心集中于第一、二脚趾球处。",
      "在最高点用力收紧小腿停顿 1-2 秒，再有控制地缓慢放回地面。"
    ],
    breath: "下放吸气，踮起呼气",
    mistake: "发力时脚踝向外翻撇，变成外侧小脚趾受力导致小腿偏外侧。"
  },
  "器械站姿提踵": {
    en: "Standing Calf Raise Machine",
    category: "strength",
    part: "小腿",
    equipment: "固定器械",
    primary: ["calves"],
    secondary: [],
    steps: [
      "双肩顶紧肩垫站直身体，前脚掌踩在踏板前沿，核心收紧保持躯干刚性。",
      "控制脚跟缓慢下沉到最深拉伸位，停顿 1 秒卸掉弹性势能。",
      "脚踝发力向上顶起配重至最高点停顿收缩 1 秒，全程膝盖保持稳定不屈伸。"
    ],
    breath: "下放吸气，顶起呼气",
    mistake: "为了上大重量靠屈膝弹跳蹭起来，或行程只做上半截。"
  },
  "器械坐姿髋内收": {
    en: "Seated Hip Adduction Machine",
    category: "strength",
    part: "大腿",
    equipment: "固定器械",
    primary: ["adductors"],
    secondary: [],
    steps: [
      "坐稳靠紧靠垫，双腿内侧贴紧护垫，调节张开幅度至大腿内侧有舒适拉伸感。",
      "收紧核心避免骨盆离开座椅，由大腿内收肌主导平稳将双腿向中间夹拢。",
      "内侧靠拢停顿 1 秒后，控速 2-3 秒放回张开位，避免配重哐当碰撞。"
    ],
    breath: "打开吸气，夹拢呼气",
    mistake: "速度过快靠反弹撞击，或为了省力把手撑着机身大幅后仰。"
  },
  "哑铃单腿硬拉": {
    en: "Single-Leg Dumbbell Deadlift",
    category: "strength",
    part: "大腿",
    equipment: "哑铃",
    primary: ["hamstrings", "glutes"],
    secondary: ["lower-back", "abs"],
    steps: [
      "单脚微屈膝站稳（对侧手或双手持哑铃），另一条腿悬空向后伸直保持与躯干呈直线。",
      "骨盆保持水平不翻转，俯身折叠髋部让哑铃沿支撑腿前侧下放至小腿中段。",
      "支撑侧臀部与腘绳肌发力把身体拉直站起，左右两侧均完成后计 1 组。"
    ],
    breath: "俯身吸气，拉起呼气",
    mistake: "后抬腿那一侧的髋部向外翻开（翻胯），或者腰背弯曲低头。"
  },
  "单腿旋转弓步蹲": {
    en: "Single-Leg Rotational Lunge",
    category: "strength",
    part: "大腿",
    equipment: "哑铃",
    primary: ["glutes", "quads"],
    secondary: ["adductors", "abs"],
    steps: [
      "保持弓步或单腿支撑站姿，下蹲时核心稳定，躯干顺势向支撑前腿侧微旋或保持髋部折叠吃住臀部张力。",
      "重心沉向前腿臀部外侧，控制膝盖方向与脚尖保持一致。",
      "前腿脚跟与全脚掌发力踩地复位，完成单侧后再换边。"
    ],
    breath: "下蹲吸气，起身呼气",
    mistake: "转动时带动前腿膝盖跟着剧烈内扣，导致膝关节扭转不适。"
  },
  "哑铃保加利亚分腿蹲": {
    en: "Dumbbell Bulgarian Split Squat",
    category: "strength",
    part: "大腿",
    equipment: "哑铃",
    primary: ["quads", "glutes"],
    secondary: ["hamstrings", "abs"],
    steps: [
      "站在平凳前约一大步，后脚脚背轻搭凳面（仅作辅助平衡），双手持哑铃于体侧。",
      "躯干微微前倾约 15 度（更偏臀部发力）或竖直（更偏股四头），重心向下垂直斜后坐蹲至前大腿平行地面。",
      "前腿发力踩地垂直站起，两侧均完成后确认这一组。"
    ],
    breath: "下蹲吸气，起身呼气",
    mistake: "后脚死命压着凳子发力蹬，或站距太近导致前膝过度前冲脚尖。"
  },
  "杠铃罗马尼亚硬拉": {
    en: "Barbell Romanian Deadlift",
    category: "strength",
    part: "大腿",
    equipment: "杠铃",
    primary: ["hamstrings", "glutes"],
    secondary: ["lower-back", "upper-back"],
    steps: [
      "双脚与髋同宽，双手略宽于大腿正握杠铃站直，沉肩收紧背阔肌让杠铃紧贴大腿。",
      "膝盖微屈锁死角度不变，以髋为轴推臀向后，杠铃紧贴腿面下放至膝下小腿中上段（腘绳肌紧绷为止）。",
      "臀部向前发力顶髋起身站直，保持脊椎全程笔直中立。"
    ],
    breath: "下放吸气，顶髋站起呼气",
    mistake: "杠铃离开腿面往前飘荡，或者膝盖越蹲越深变成传统硬拉。"
  },
  "杠铃前蹲": {
    en: "Barbell Front Squat",
    category: "strength",
    part: "大腿",
    equipment: "杠铃",
    primary: ["quads"],
    secondary: ["glutes", "abs", "upper-back"],
    steps: [
      "将杠铃稳稳架在三角肌前束与锁骨窝处，手肘尽量向上抬平（抱胸十字握或高翻握姿）。",
      "上背与核心绷紧保持躯干尽量竖直，屈膝顺着脚尖方向下蹲至大腿至少平行地面。",
      "脚掌抓地发力向上顶起，全程维持高肘姿态防止杠铃前滑。"
    ],
    breath: "深吸气憋住核心下蹲，站起过半程后呼气",
    mistake: "手肘下掉导致上背坍塌、杠铃滑脱，或臀部先猛抬起来（屁股眨眼/倒车）。"
  },
  "器械俯卧腿弯举": {
    en: "Lying Leg Curl Machine",
    category: "strength",
    part: "大腿",
    equipment: "固定器械",
    primary: ["hamstrings"],
    secondary: ["calves"],
    steps: [
      "俯卧在器械垫上使膝盖边缘对齐转轴中心，脚踝挡垫置于跟腱上方小腿下沿。",
      "双手紧握把手，核心微收把髋部与耻骨轻压贴紧凳垫（切忌翘屁股）。",
      "腘绳肌发力将滚垫勾向臀部至顶峰停顿 1 秒，再缓慢控制下放至微屈。"
    ],
    breath: "下放吸气，勾起呼气",
    mistake: "勾起时屁股高高翘起借力，把孤立腘绳肌练成腰部代偿。"
  },
  "原地分腿蹲": {
    en: "Static Split Squat",
    category: "strength",
    part: "大腿",
    equipment: "徒手",
    primary: ["quads", "glutes"],
    secondary: ["abs"],
    steps: [
      "一脚在前一脚在后迈开成前后弓步站稳（双脚横向保持与髋同宽避免走钢丝），后脚跟抬起。",
      "躯干直立或微前倾，控制重心垂直上下，双腿同时屈膝下蹲至前大腿平行地面、后膝轻触或接近地面。",
      "前腿全脚掌发力蹬起至双腿接近伸直，完成一侧后再换另一侧。"
    ],
    breath: "下蹲吸气，站起呼气",
    mistake: "重心前后晃动把下蹲变成向前扑撞，或前膝内扣。"
  },

  // ==================== 热身激活（16 项） ====================
  "胸大肌滚动": {
    en: "Pec Foam Rolling / Ball Release",
    category: "warmup",
    part: "胸部",
    equipment: "泡沫轴",
    primary: ["chest"],
    secondary: ["front-delt"],
    steps: [
      "俯卧于地面，将泡沫轴或筋膜球斜放在胸大肌上外侧靠近肩窝处，同侧手臂向斜上方伸展。",
      "用对侧手和脚尖支撑控制体重，小幅度缓慢滚动胸肌外沿 30-60 秒。",
      "遇到酸痛激痛点可停留静压深呼吸 10 秒后再换对侧。"
    ],
    breath: "保持缓慢深长鼻吸口呼，放松肌纤维",
    mistake: "直接死压在锁骨、胸骨骨头上或肩关节正面硬碾。"
  },
  "肱三头肌滚动": {
    en: "Triceps Foam Rolling",
    category: "warmup",
    part: "上臂",
    equipment: "泡沫轴",
    primary: ["triceps"],
    secondary: [],
    steps: [
      "侧卧或跪姿于地面旁，将泡沫轴垫在一侧大臂后侧（肱三头肌肌腹）下方。",
      "缓慢来回滚压从靠近腋窝到肘关节上方区域 30-60 秒，可微微转动小臂覆盖内外侧头。",
      "完成后换另一侧手臂。"
    ],
    breath: "匀速呼吸不憋气",
    mistake: "直接滚压肘关节骨突或过度用力压迫臂内侧神经血管束。"
  },
  "弹力带水平拉开": {
    en: "Resistance Band Pull-Apart",
    category: "warmup",
    part: "背部",
    equipment: "弹力带",
    primary: ["rear-delt", "upper-back"],
    secondary: [],
    steps: [
      "站立双手与肩同宽正握或反握轻阻力弹力带举在胸前，双臂伸直微屈并沉肩。",
      "肩胛骨先微后缩，双臂沿水平方向向两侧拉开弹力带至轻触胸口。",
      "停顿感受上背与后束发热激活，再缓慢控速合拢还原。"
    ],
    breath: "拉开呼气，合拢吸气",
    mistake: "仰腰挺肚子或猛耸肩膀去硬拽弹力带。"
  },
  "弹力带前后绕环": {
    en: "Band Shoulder Dislocates",
    category: "warmup",
    part: "肩部",
    equipment: "弹力带",
    primary: ["front-delt", "chest"],
    secondary: ["upper-back", "rear-delt"],
    steps: [
      "双手宽握弹力带置于大腿前侧（初练握宽些），保持双手臂始终伸直。",
      "利用弹力带微张力缓缓将带子向上越过头顶，再顺滑绕到后背臀部后方。",
      "停留感受胸肩前侧舒展后再按原路线绕回身前，全程不耸肩不弯曲手肘。"
    ],
    breath: "上绕吸气，绕过背面呼气",
    mistake: "握距过窄强行绕环，导致一侧手肘打弯或肩膀卡顿弹响。"
  },
  "俯卧Y字抬臂": {
    en: "Prone Y-Raise",
    category: "warmup",
    part: "背部",
    equipment: "徒手",
    primary: ["upper-back", "rear-delt"],
    secondary: ["lower-back"],
    steps: [
      "俯卧瑜伽垫，额头轻点垫面或微抬保持颈椎中立，双臂向斜前方伸直呈 Y 字、大拇指朝上。",
      "收紧下斜方肌与肩胛，轻轻将双臂抬离地面约 15-20 厘米，停顿 1 秒。",
      "缓慢下放回垫面，注意全程不要抬起胸口用腰椎后伸代偿。"
    ],
    breath: "抬臂呼气，下放吸气",
    mistake: "仰头憋气拼命抬高上身，把激活下斜方肌变成腰部酸痛。"
  },
  "拉锯式平板支撑": {
    en: "Body Saw Plank",
    category: "warmup",
    part: "腰腹",
    equipment: "徒手",
    primary: ["abs"],
    secondary: ["front-delt"],
    steps: [
      "进入标准前臂平板支撑姿态，核心收紧、骨盆微后倾，从头到脚踝呈一直线。",
      "保持腰部不下塌，脚踝和肩部协同发力推动身体缓慢向前滑行、再向后拉锯移动。",
      "往返缓慢完成 4-6 次完整锯动激活核心与前锯肌。"
    ],
    breath: "平稳浅呼吸，时刻锁紧腹压",
    mistake: "向后移动时屁股撅起来或向前滑时腰椎骤然塌陷。"
  },
  "中上背滚动": {
    en: "Thoracic Spine Foam Rolling",
    category: "warmup",
    part: "背部",
    equipment: "泡沫轴",
    primary: ["upper-back"],
    secondary: ["lats"],
    steps: [
      "仰卧将泡沫轴横放于肩胛骨下缘，双手抱胸或轻托后脑勺，抬起臀部离地。",
      "从肩胛骨上沿至中背部缓慢上下滚动 30-60 秒，可在胸椎僵硬处配合呼气微后仰伸展。",
      "结束后缓慢放落臀部起身。"
    ],
    breath: "滚动及胸椎后仰伸展时深长呼气",
    mistake: "把泡沫轴一路往下滚压到没有任何肋骨保护的腰椎段。"
  },
  "肱二头肌滚动": {
    en: "Biceps Foam Rolling",
    category: "warmup",
    part: "上臂",
    equipment: "泡沫轴",
    primary: ["biceps"],
    secondary: [],
    steps: [
      "俯卧于泡沫轴旁，一侧手臂向外侧伸展，掌心向下或微旋转，将大臂前侧压在泡沫轴上。",
      "借助身体重心缓慢来回滚动肱二头肌肌腹 30-60 秒，放松肘窝上方筋膜。",
      "完成后换另一侧手臂。"
    ],
    breath: "保持轻松均匀呼吸",
    mistake: "过度碾压肘窝敏感肌腱或腕部关节。"
  },
  "凳上跪姿肘屈伸": {
    en: "Bench Thoracic Extension",
    category: "warmup",
    part: "背部",
    equipment: "健腹轮/凳子",
    primary: ["lats", "upper-back"],
    secondary: ["triceps"],
    steps: [
      "面对平凳跪地，双肘搭在凳边缘双手合十或抓一根短棍，膝盖向后退留出俯身空间。",
      "保持腹部微收不塌腰，缓慢将胸口和腋窝向地面方向下压，同时小臂向脑后折叠屈肘。",
      "底部停留拉伸背阔肌与胸椎 2 秒后轻微起身还原，往返 6-10 次。"
    ],
    breath: "下压沉胸时缓慢呼气",
    mistake: "通过狂塌下腰制造胸椎打开的假象。"
  },
  "臀部滚动": {
    en: "Glutes Foam Rolling",
    category: "warmup",
    part: "臀部",
    equipment: "泡沫轴",
    primary: ["glutes"],
    secondary: [],
    steps: [
      "坐在泡沫轴上，将右脚脚踝搭在左膝上方（翘4字腿），重心略向右臀倾斜。",
      "手撑在身后支撑体重，缓慢上下滚压右侧臀大肌与梨状肌区域 30-60 秒。",
      "换左脚搭右膝，滚压左侧臀部。"
    ],
    breath: "遇到酸胀处深呼气保持 5 秒再滚",
    mistake: "双腿平放坐着毫无倾斜，几乎压不到深层臀肌。"
  },
  "小腿后侧滚动": {
    en: "Calf Foam Rolling",
    category: "warmup",
    part: "小腿",
    equipment: "泡沫轴",
    primary: ["calves"],
    secondary: [],
    steps: [
      "坐姿双手撑地，将一侧小腿肚子架在泡沫轴上，另一条腿可搭在其上方增加压力（或撑地减压）。",
      "从脚踝上方跟腱处缓慢滚动至膝窝下方，左右转动脚尖放松内外侧腓肠肌 30-60 秒。",
      "完成后切换另一侧小腿。"
    ],
    breath: "匀速呼吸，放松小腿",
    mistake: "直接滚压膝盖正后方软组织（腘窝）或骨头。"
  },
  "大腿后侧滚动": {
    en: "Hamstring Foam Rolling",
    category: "warmup",
    part: "大腿",
    equipment: "泡沫轴",
    primary: ["hamstrings"],
    secondary: [],
    steps: [
      "坐姿双手在体后撑地抬起臀部，将一侧大腿后侧压在泡沫轴上（可叠放另一腿加压）。",
      "从臀线下方缓慢滚动至膝盖后方以上区域 30-60 秒，配合脚尖内外旋覆盖全面。",
      "结束后换另一侧大腿后侧。"
    ],
    breath: "平稳呼吸",
    mistake: "滚得飞快像蹭表面，无法有效松解深层黏连。"
  },
  "大腿内侧滚动": {
    en: "Adductor Foam Rolling",
    category: "warmup",
    part: "大腿",
    equipment: "泡沫轴",
    primary: ["adductors"],
    secondary: [],
    steps: [
      "俯卧支撑，泡沫轴竖放在身体一侧平行躯干，屈膝外展一侧大腿将内侧肌群压在轴上。",
      "缓慢左右横向或微斜向滚动内收肌从膝内侧到大腿根部 30-60 秒。",
      "完成后换另一侧腿。"
    ],
    breath: "遇酸痛处放缓速度配合深呼气",
    mistake: "塌腰趴着压迫腹股沟淋巴或骨骼。"
  },
  "弓步转体": {
    en: "World's Greatest Stretch (Lunge Twist)",
    category: "warmup",
    part: "臀部",
    equipment: "徒手",
    primary: ["glutes", "upper-back"],
    secondary: ["adductors", "quads"],
    steps: [
      "俯卧撑准备姿势，左脚向前迈至左手外侧呈大弓步，后腿伸直脚尖踩地。",
      "先下沉髋部感受右侧髋屈肌与左臀拉伸，再将左手肘往地面沉靠近脚踝，随后顺势向左上方举手转体看指尖。",
      "每侧连贯做 3-5 次后换右腿弓步转体。"
    ],
    breath: "肘下沉吸气，向上转体打开胸腔呼气",
    mistake: "转体时前脚外翻离地，或者后腿膝盖完全弯塌下来。"
  },
  "弓步后移拉伸": {
    en: "Half-Kneeling Hamstring Rock-Back",
    category: "warmup",
    part: "大腿",
    equipment: "徒手",
    primary: ["hamstrings", "quads"],
    secondary: ["glutes"],
    steps: [
      "一侧脚迈前双手撑于脚两侧，呈低位弓步（后膝可悬空或轻点地），感受后腿前侧拉伸。",
      "保持双手不离地、背部尽量平直，缓慢将臀部向正后方推坐并顺势伸直前腿、翘起前脚尖。",
      "停留感受大腿后侧拉长 10-20 秒或动态前后往返切换，再换另一侧。"
    ],
    breath: "重心后移伸直腿时缓慢呼气",
    mistake: "强行弯腰弓背去凑前腿，反而减少腘绳肌真实牵拉。"
  },
  "青蛙趴前后移动": {
    en: "Frog Stretch Rock-Back",
    category: "warmup",
    part: "大腿",
    equipment: "徒手",
    primary: ["adductors", "glutes"],
    secondary: [],
    steps: [
      "跪在软垫上，双膝尽量向两侧打开至大臂撑地（小腿与大腿呈 90 度，脚内侧贴地）。",
      "保持腰背平直不塌腰，缓慢将臀部向脚后跟方向推送至内收肌与髋关节有明显拉伸，再缓缓前移回原位。",
      "前后往返控制移动 6-10 次，彻底打开髋关节灵活度。"
    ],
    breath: "臀部向后推时深长呼气放松",
    mistake: "腰椎塌成大弯弓或动作猛撞导致髋内侧刺痛。"
  },

  // ==================== 练后拉伸（11 项） ====================
  "屈肘扶墙胸部拉伸": {
    en: "Doorway / Wall Bent-Arm Pec Stretch",
    category: "stretch",
    part: "胸部",
    equipment: "徒手",
    primary: ["chest"],
    secondary: ["front-delt"],
    steps: [
      "侧对墙面或门框站立，单侧屈肘 90 度将小臂竖直贴紧墙面，大臂约与肩同高。",
      "同侧脚微向前迈呈弓箭步，身体缓慢向前下方沉并微微向对侧旋转胸腔，感受胸肌拉伸。",
      "每侧保持静态深呼吸拉伸 30 秒，切忌耸肩。"
    ],
    breath: "缓慢深吸气，呼气时微微加深前倾",
    mistake: "手肘放太低或身体猛然转体硬扯肩关节囊。"
  },
  "过顶肱三头肌拉伸": {
    en: "Overhead Triceps Stretch",
    category: "stretch",
    part: "上臂",
    equipment: "徒手",
    primary: ["triceps"],
    secondary: ["lats"],
    steps: [
      "站立或坐直，将一侧手臂高举过头并屈肘，让手掌贴向上背部肩胛骨之间。",
      "用另一只手轻轻扶住屈起的手肘上方，温和向内、向下轻压加深三头肌长头拉伸。",
      "保持核心微收不顶腰，每侧静态保持 30 秒后换边。"
    ],
    breath: "平稳深长呼吸",
    mistake: "为了把手压下去疯狂挺肚子反弓腰椎或低头压脖子。"
  },
  "双手扶竖杆侧向背阔肌拉伸": {
    en: "Pole-Assisted Lat Stretch",
    category: "stretch",
    part: "背部",
    equipment: "徒手",
    primary: ["lats"],
    secondary: ["upper-back"],
    steps: [
      "侧身站在龙门架立柱或门框旁，同侧脚交叉踩在另一脚外侧，双手上下握住立柱。",
      "放松肩膀与斜方肌，将臀部向立柱反方向侧方充分顶出，同时拉伸外侧臂充分拉长背阔肌。",
      "静态保持 30 秒感受腋下到腰侧牵拉，然后换另一侧。"
    ],
    breath: "呼气时让侧腰和腋窝向下沉放",
    mistake: "身体歪斜耸肩导致脖子发紧，没有真正拉长背阔肌。"
  },
  "扶固定物转体上背拉伸": {
    en: "Single-Arm Fixed Support Thoracic & Upper Back Stretch",
    category: "stretch",
    part: "背部",
    equipment: "徒手",
    primary: ["upper-back", "lats"],
    secondary: ["rear-delt"],
    steps: [
      "面对立柱或重器械，单手齐胸高度牢牢抓紧柱子，另一手自然放松。",
      "双脚站稳后重心缓缓向后坐沉，同时躯干微微向抓握臂的同侧下方转体下沉，拉长肩胛内侧缘。",
      "两侧各保持温和牵拉感 30 秒。"
    ],
    breath: "后坐转体时深呼气",
    mistake: "手臂猛地甩拉造成肩关节拉伤，或握持过低变成扯下背。"
  },
  "坐姿双手后握肩前侧拉伸": {
    en: "Seated Hands-Behind-Back Anterior Shoulder Stretch",
    category: "stretch",
    part: "肩部",
    equipment: "徒手",
    primary: ["front-delt", "chest"],
    secondary: ["biceps"],
    steps: [
      "端坐在平凳或站立，双手向体后伸展并十指交叉握拢（柔韧度不够可改为双手搭后方凳沿）。",
      "将肩胛骨向后下方沉夹，双臂缓慢向后上方轻轻抬离身体，感受三角肌前束与胸前舒展。",
      "在无刺痛的舒适范围内静态保持 30 秒。"
    ],
    breath: "胸腔扩张深吸气，沉肩呼气",
    mistake: "低头含胸往前探脖子硬往上掰手臂。"
  },
  "胸前交叉肩后侧拉伸": {
    en: "Cross-Body Posterior Deltoid Stretch",
    category: "stretch",
    part: "肩部",
    equipment: "徒手",
    primary: ["rear-delt"],
    secondary: ["upper-back"],
    steps: [
      "站立或坐直，将右侧手臂伸直水平横过胸前（切勿耸起右肩）。",
      "用左手小臂轻扣住右臂肘关节略上方位置，温和向胸口方向怀抱贴近，感受右肩后侧拉伸。",
      "每侧保持 30 秒均匀呼吸后换左手。"
    ],
    breath: "呼气时放松右侧肩膀下沉",
    mistake: "右手肩膀跟着高高耸起贴向耳朵，且直接压在肘关节正骨头上。"
  },
  "仰卧4字臀部拉伸": {
    en: "Supine Figure-4 Glute Stretch",
    category: "stretch",
    part: "臀部",
    equipment: "徒手",
    primary: ["glutes"],
    secondary: [],
    steps: [
      "仰卧瑜伽垫屈膝，将右脚外踝搭在左腿膝盖上方，形成数字 4 的形状，右膝轻轻外展。",
      "双手穿过腿缝抱住左大腿后侧（或左小腿前侧），轻轻拉向胸口直至右臀深层感到舒适牵拉。",
      "保持肩颈贴地放松 30 秒后换左侧。"
    ],
    breath: "每呼一次气轻微加深抱腿幅度",
    mistake: "为了拉腿把整个头颈和下背猛卷离地。"
  },
  "扶墙站姿股四头肌拉伸": {
    en: "Standing Quad Stretch",
    category: "stretch",
    part: "大腿",
    equipment: "徒手",
    primary: ["quads"],
    secondary: [],
    steps: [
      "一手轻扶墙面或立柱站稳，屈起一侧小腿并用同侧手从身后握住脚背。",
      "保持双膝尽量靠拢对齐（切忌外撇），微微收紧臀部后倾骨盆，将脚跟温和拉向臀部。",
      "每侧保持大腿前侧舒展拉伸 30 秒。"
    ],
    breath: "保持腹部微收匀速呼吸",
    mistake: "膝盖向外撇开很远且靠大幅塌腰来凑拉脚跟。"
  },
  "仰卧拉伸带腘绳肌拉伸": {
    en: "Supine Strap Hamstring Stretch",
    category: "stretch",
    part: "大腿",
    equipment: "弹力带",
    primary: ["hamstrings"],
    secondary: ["calves"],
    steps: [
      "仰卧平躺，用拉伸带或弹力带套住一只脚前脚掌，另一条腿可伸直踩垫或微屈保持稳定。",
      "保持伸举腿的膝盖微屈至接近伸直，双手拉带温和引导整条腿向上抬向胸口方向。",
      "感受大腿后侧均衡舒展保持 30 秒，两侧分别进行。"
    ],
    breath: "呼气时放松后侧肌肉微微拉近",
    mistake: "臀部与尾椎离开地面大幅卷起，导致牵拉重心转移到腰椎。"
  },
  "坐姿蝴蝶式内收肌拉伸": {
    en: "Seated Butterfly Adductor Stretch",
    category: "stretch",
    part: "大腿",
    equipment: "徒手",
    primary: ["adductors"],
    secondary: ["glutes"],
    steps: [
      "端坐在瑜伽垫上，双脚脚心相对并拢尽量收近骨盆，双手握住脚尖或脚踝。",
      "挺直脊柱向上延伸，用臀部与双膝自重轻轻向地面下沉打开大腿内侧（切勿猛抖弹振）。",
      "如柔韧度允许可保持平直腰背微前倾，保持 30-45 秒。"
    ],
    breath: "呼气时有意识放松大腿内侧下沉",
    mistake: "拼命弓着驼背往下猛压头，或者大幅度上下快速煽动膝盖。"
  },
  "扶墙直膝小腿拉伸": {
    en: "Standing Straight-Knee Wall Calf Stretch",
    category: "stretch",
    part: "小腿",
    equipment: "徒手",
    primary: ["calves"],
    secondary: ["hamstrings"],
    steps: [
      "面对墙面或立柱双手撑墙，一脚在前屈膝、另一脚在后大步伸直脚尖正朝前方。",
      "保持后侧伸直腿的脚跟全程紧贴地面不翘起，重心平稳前移贴墙感受小腿后侧牵拉。",
      "每侧静止拉伸 30 秒后前后换脚。"
    ],
    breath: "呼气时重心轻微前推",
    mistake: "后脚脚尖向外歪斜或脚跟偷偷抬离地面。"
  }
};
