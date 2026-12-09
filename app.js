/**
 * 轻练 · GrowFit v2.0.0 — 旗舰交互引擎
 * 特性：
 * - RepDB 扁平矢量双帧插画 + FreeDB 滚压拉伸双帧 + MuscleMapJS 专业医学级正/背面人体解剖图
 * - 智能重量继承、单手 -/+ 步进微调、实际次数可改、单侧动作「左→右」两步防忘打卡
 * - 屏幕常亮防息屏 (Wake Lock)、倒计时下一组预告 + 网页标题实时同步
 * - 杠铃配片可视化计算器 + Epley 1RM 估算 + NEW PR 个人纪录追踪
 * - 近 7 天专业人体肌群热力图 + 近 12 周打卡热力图 + 本地战报与 JSON 备份
 */
(function () {
  'use strict';

  var BASE_TITLE = '轻练 · GrowFit 私人训练计划';
  var STORAGE_PREFIX = 'growfit_v1_';
  var PLANS_DATA = (window.FITNESS_PLANS && window.FITNESS_PLANS.plans) || [];
  var GUIDE = window.EXERCISE_GUIDE || {};
  var MEDIA_MAP = window.EXERCISE_MEDIA || {};
  var ANATOMY = window.ANATOMY_PATHS || {};

  var MUSCLE_LABELS = {
    'chest': '胸大肌',
    'front-delt': '三角肌前束',
    'side-delt': '三角肌中束',
    'rear-delt': '三角肌后束',
    'biceps': '肱二头肌',
    'triceps': '肱三头肌',
    'lats': '背阔肌',
    'upper-back': '中上背肌群',
    'lower-back': '下背竖脊肌',
    'abs': '核心腹肌',
    'glutes': '臀大肌',
    'quads': '股四头肌',
    'hamstrings': '腘绳肌',
    'adductors': '大腿内收肌',
    'calves': '小腿肌群'
  };

  var MUSCLE_TO_ANATOMY = {
    'chest': ['chest', 'upper-chest', 'lower-chest'],
    'front-delt': ['front-deltoid', 'deltoids'],
    'side-delt': ['deltoids'],
    'rear-delt': ['deltoids'],
    'biceps': ['biceps'],
    'triceps': ['triceps'],
    'lats': ['upper-back'],
    'upper-back': ['trapezius', 'upper-back'],
    'lower-back': ['lower-back'],
    'abs': ['abs', 'upper-abs', 'lower-abs', 'obliques'],
    'glutes': ['gluteal'],
    'quads': ['quadriceps', 'inner-quad', 'outer-quad'],
    'hamstrings': ['hamstring'],
    'adductors': ['adductors'],
    'calves': ['calves', 'tibialis']
  };

  var BACK_MUSCLES = ['lats', 'upper-back', 'lower-back', 'rear-delt', 'triceps', 'glutes', 'hamstrings', 'calves'];

  // ==================== 基础工具 ====================
  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function storeGet(key, fallback) {
    try {
      var raw = localStorage.getItem(STORAGE_PREFIX + key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function storeSet(key, val) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(val));
    } catch (e) {}
  }

  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function formatSec(sec) {
    var s = Math.max(0, Math.floor(sec || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function cloneDeep(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function parseTargetReps(str) {
    var m = String(str || '12').match(/\d+/);
    return m ? parseInt(m[0], 10) : 12;
  }

  function isUnilateralEx(ex) {
    return !!((ex.note && ex.note.indexOf('单侧') !== -1) || (ex.reps && ex.reps.indexOf('/侧') !== -1));
  }

  function calc1RM(weight, reps) {
    var w = parseFloat(weight);
    var r = parseInt(reps, 10);
    if (isNaN(w) || w <= 0 || isNaN(r) || r <= 0) return 0;
    if (r === 1) return w;
    return Math.round(w * (1 + r / 30) * 10) / 10;
  }

  function getMediaInfo(name) {
    var m = MEDIA_MAP[name];
    if (!m || !m.frames || m.frames.length < 2) return null;
    var useCdnPrimary = !!(window.__GROW_STANDALONE__ && location.protocol === 'file:');
    return {
      source: m.source || 'repdb',
      approx: !!m.approx,
      frames: useCdnPrimary ? m.cdn : m.frames,
      cdn: m.cdn || m.frames,
      gif: (useCdnPrimary ? m.gifCdn : m.gif) || '',
      gifCdn: m.gifCdn || m.gif || '',
      gifApprox: !!m.gifApprox
    };
  }

  // ==================== 音频提示与震动 ====================
  var audioCtx = null;

  function ensureAudio() {
    if (state.muted) return null;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (e) {
      return null;
    }
  }

  function beep(freq, durationMs, count) {
    if (state.muted) return;
    var ctx = ensureAudio();
    if (!ctx) return;
    var times = count || 1;
    for (var i = 0; i < times; i++) {
      (function (idx) {
        setTimeout(function () {
          try {
            var osc = ctx.createOscillator();
            var gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.14, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + durationMs / 1000);
          } catch (e) {}
        }, idx * (durationMs + 90));
      })(i);
    }
  }

  function vibrate(pattern) {
    try {
      if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
    } catch (e) {}
  }

  // ==================== MuscleMapJS 医学级人体解剖图渲染 ====================
  function collectSlugs(muscleIds) {
    var map = {};
    (muscleIds || []).forEach(function (id) {
      var targets = MUSCLE_TO_ANATOMY[id] || [id];
      targets.forEach(function (slug) { map[slug] = true; });
    });
    return map;
  }

  function renderAnatomySvg(side, primary, secondary, widthPx, heatMuscleCounts) {
    var data = ANATOMY[side];
    if (!data || !data.parts) return '';
    var w = widthPx || 88;
    var h = Math.round(w * (1280 / 727));

    var heatSlugMap = {};
    if (heatMuscleCounts) {
      Object.keys(heatMuscleCounts).forEach(function (mId) {
        var val = heatMuscleCounts[mId];
        if (!val || val <= 0) return;
        var targets = MUSCLE_TO_ANATOMY[mId] || [mId];
        targets.forEach(function (slug) {
          if (!heatSlugMap[slug] || val > heatSlugMap[slug]) heatSlugMap[slug] = val;
        });
      });
    }

    var primMap = collectSlugs(primary);
    var secMap = collectSlugs(secondary);

    var basePaths = [];
    var hiPaths = [];

    data.parts.forEach(function (part) {
      var slug = part.slug;
      var allD = [].concat(part.common || [], part.left || [], part.right || []);
      if (!allD.length) return;

      var baseFill = slug === 'hair' ? 'var(--svg-body-stroke)' : 'var(--svg-body-fill)';
      var baseStroke = 'var(--svg-body-stroke)';

      allD.forEach(function (d) {
        basePaths.push('<path d="' + d + '" fill="' + baseFill + '" stroke="' + baseStroke + '" stroke-width="2.2"/>');
      });

      if (slug === 'hair' || slug === 'head' || slug === 'hands' || slug === 'feet') return;

      var hiColor = '';
      if (heatMuscleCounts) {
        var hv = heatSlugMap[slug] || 0;
        if (hv >= 12) hiColor = 'var(--svg-heat-3)';
        else if (hv >= 6) hiColor = 'var(--svg-heat-2)';
        else if (hv > 0) hiColor = 'var(--svg-heat-1)';
      } else {
        if (primMap[slug]) hiColor = 'var(--svg-muscle-primary)';
        else if (secMap[slug]) hiColor = 'var(--svg-muscle-secondary)';
      }

      if (hiColor) {
        allD.forEach(function (d) {
          hiPaths.push('<path d="' + d + '" fill="' + hiColor + '" stroke="' + baseStroke + '" stroke-width="1.6"/>');
        });
      }
    });

    return (
      '<svg viewBox="' + data.viewBox + '" width="' + w + '" height="' + h + '" aria-hidden="true">' +
        '<g>' + basePaths.join('') + '</g>' +
        '<g>' + hiPaths.join('') + '</g>' +
      '</svg>'
    );
  }

  function chooseThumbSide(guide) {
    if (!guide || !guide.primary || !guide.primary.length) return 'front';
    return BACK_MUSCLES.indexOf(guide.primary[0]) !== -1 ? 'back' : 'front';
  }

  function renderThumbHtml(name, guide, sizePx) {
    var info = getMediaInfo(name);
    var side = chooseThumbSide(guide || {});
    var svgHtml = renderAnatomySvg(side, guide && guide.primary, guide && guide.secondary, sizePx || 44);
    if (!info) return svgHtml;
    return (
      '<img class="ex-thumb-img" src="' + esc(info.frames[0]) + '" data-cdn-src="' + esc(info.cdn[0]) + '" alt="' + esc(name) + ' 动作图示" loading="lazy" decoding="async">' +
      '<span class="thumb-svg-fallback hidden">' + svgHtml + '</span>'
    );
  }

  // ==================== 全局状态 ====================
  var state = {
    theme: storeGet('theme', 'light'),
    unit: storeGet('unit', 'kg'),
    muted: storeGet('muted', false),
    tab: 'plans',
    activePlanId: null,
    activeDayNum: 1,
    editMode: false,
    warmupOpen: true,
    stretchOpen: false,
    drafts: storeGet('drafts', {}),
    customDays: storeGet('customDays', {}),
    lastWeights: storeGet('lastWeights', {}),
    lastSetLogs: storeGet('lastSetLogs', {}),
    exNotes: storeGet('exNotes', {}),
    prs: storeGet('prs', {}),
    history: storeGet('history', []),
    lastSession: storeGet('lastSession', null),
    expandedLogs: {},

    // 计时器与屏幕常亮
    workoutRunning: false,
    workoutInterval: null,
    restTimer: null,
    restInterval: null,
    wakeSentinel: null,
    wakeEnabled: false,

    // 动作库筛选
    libQuery: '',
    libCategory: 'all',
    libPart: '全部',

    // 弹窗状态
    sheetExercise: null,
    demoMode: 'gif',       // 'gif' | 'frames' | 'sbs'
    demoPlaying: true,
    demoFrame: 0,
    demoSpeedMs: 900,
    demoSideBySide: false,
    demoInterval: null,
    pickerMode: null,
    batchModalOpen: false,
    finishModalData: null,
    noteModalEx: null,

    // 配片与 1RM 计算器
    plateModalOpen: false,
    calcTab: 'plates',     // 'plates' | 'rm'
    calcBarWeight: 20,
    calcTargetWeight: 80,
    calcRmWeight: 60,
    calcRmReps: 10
  };

  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    storeSet('theme', state.theme);
    var labelEl = document.getElementById('themeBtnText');
    if (labelEl) labelEl.textContent = state.theme === 'dark' ? '暗夜' : '光感';
  }

  function showToast(msg) {
    var existing = document.getElementById('appToast');
    if (existing) existing.remove();
    var el = document.createElement('div');
    el.id = 'appToast';
    el.className = 'toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 2400);
  }

  // ==================== 屏幕常亮 (Wake Lock API) ====================
  function acquireWakeLock() {
    if (!('wakeLock' in navigator) || !navigator.wakeLock.request) {
      showToast('当前浏览器不支持自动防息屏，可在系统设置中调长亮屏');
      return;
    }
    navigator.wakeLock.request('screen').then(function (sentinel) {
      state.wakeSentinel = sentinel;
      state.wakeEnabled = true;
      sentinel.addEventListener('release', function () {
        state.wakeSentinel = null;
        if (!state.wakeEnabled) renderWakeChip();
      });
      renderWakeChip();
      showToast('已开启训练防息屏');
    }).catch(function () {
      state.wakeEnabled = false;
      renderWakeChip();
      showToast('防息屏请求被系统限制');
    });
  }

  function releaseWakeLock() {
    state.wakeEnabled = false;
    if (state.wakeSentinel) {
      try { state.wakeSentinel.release(); } catch (e) {}
      state.wakeSentinel = null;
    }
    renderWakeChip();
  }

  function renderWakeChip() {
    var btn = document.getElementById('wakeChipBtn');
    if (!btn) return;
    btn.classList.toggle('active', !!state.wakeEnabled);
    var txt = btn.querySelector('span');
    if (txt) txt.textContent = state.wakeEnabled ? '常亮中' : '防息屏';
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && state.wakeEnabled && !state.wakeSentinel) {
      acquireWakeLock();
    }
  });

  // ==================== 数据与草稿管理 ====================
  function getPlanById(id) {
    for (var i = 0; i < PLANS_DATA.length; i++) {
      if (PLANS_DATA[i].id === id) return PLANS_DATA[i];
    }
    return null;
  }

  function getDayData(plan, dayNum) {
    if (!plan || !plan.days) return null;
    for (var i = 0; i < plan.days.length; i++) {
      if (plan.days[i].day === dayNum) return plan.days[i];
    }
    return plan.days[0] || null;
  }

  function sessionKey(planId, dayNum) {
    return planId + ':' + dayNum;
  }

  function getEffectiveExercises(planId, dayObj) {
    var key = sessionKey(planId, dayObj.day);
    if (state.customDays[key]) return state.customDays[key];
    return dayObj.exercises || [];
  }

  function getDraft(planId, dayNum) {
    var key = sessionKey(planId, dayNum);
    if (!state.drafts[key]) {
      state.drafts[key] = { warmups: {}, stretches: {}, sets: {}, elapsedSec: 0, updatedAt: Date.now() };
    }
    return state.drafts[key];
  }

  function saveDrafts() {
    storeSet('drafts', state.drafts);
  }

  function getSetRecord(draft, exIdx, setIdx, ex) {
    if (!draft.sets[exIdx]) draft.sets[exIdx] = [];
    if (!draft.sets[exIdx][setIdx]) {
      var prev = state.lastWeights[ex.name];
      var label = (ex.setLabels && ex.setLabels[setIdx]) ? ex.setLabels[setIdx] : (ex.reps || '12 次');
      draft.sets[exIdx][setIdx] = {
        done: false,
        sideStep: 0,
        weight: prev ? prev.weight : '',
        actualReps: parseTargetReps(label),
        manualWeight: false,
        type: 'normal',
        hitPr: false
      };
    } else {
      var existRec = draft.sets[exIdx][setIdx];
      if (typeof existRec.sideStep !== 'number') existRec.sideStep = existRec.done ? 2 : 0;
      if (typeof existRec.actualReps === 'undefined' || existRec.actualReps === '') {
        var lbl = (ex.setLabels && ex.setLabels[setIdx]) ? ex.setLabels[setIdx] : (ex.reps || '12 次');
        existRec.actualReps = parseTargetReps(lbl);
      }
      if (typeof existRec.manualWeight !== 'boolean') existRec.manualWeight = false;
      if (!existRec.type) existRec.type = 'normal';
      if (typeof existRec.hitPr !== 'boolean') existRec.hitPr = false;
    }
    return draft.sets[exIdx][setIdx];
  }

  function setTypeMeta(type, setIdx) {
    if (type === 'warmup') return { code: 'W', cls: 'set-type-warmup', toast: '已切为热身组（W · 不计入容量与PR）' };
    if (type === 'drop') return { code: 'D', cls: 'set-type-drop', toast: '已切为递减组（D）' };
    if (type === 'failure') return { code: 'F', cls: 'set-type-failure', toast: '已切为力竭组（F）' };
    return { code: String(setIdx + 1), cls: '', toast: '已切回正式组' };
  }

  function calcDraftVolume(exercises, draft) {
    var vol = 0;
    (exercises || []).forEach(function (ex, ei) {
      var cnt = Number(ex.sets) || 1;
      for (var si = 0; si < cnt; si++) {
        var r = draft.sets[ei] && draft.sets[ei][si];
        if (r && r.done && r.type !== 'warmup') {
          var w = parseFloat(r.weight);
          var repsVal = parseInt(r.actualReps, 10) || parseTargetReps(ex.reps);
          if (!isNaN(w) && w > 0) vol += w * repsVal;
        }
      }
    });
    return Math.round(vol);
  }

  function getPrevSetHint(exName, setIdx) {
    var logs = state.lastSetLogs[exName];
    if (Array.isArray(logs) && logs.length) {
      var rec = logs[setIdx] || logs[logs.length - 1];
      if (rec && rec.weight) {
        return rec.weight + state.unit + '×' + (rec.reps || '');
      }
    }
    var prev = state.lastWeights[exName];
    if (prev && prev.weight) return prev.weight + state.unit;
    return '';
  }

  function propagateWeight(draft, exIdx, fromSetIdx, ex, newWeight) {
    var totalSets = Number(ex.sets) || 1;
    for (var i = fromSetIdx + 1; i < totalSets; i++) {
      var r = getSetRecord(draft, exIdx, i, ex);
      if (!r.done && !r.manualWeight) {
        r.weight = newWeight;
      }
    }
  }

  function calcDayProgress(plan, dayObj) {
    var draft = getDraft(plan.id, dayObj.day);
    var exercises = getEffectiveExercises(plan.id, dayObj);

    if (plan.isMobilityPlan) {
      var wu = dayObj.warmups || [];
      var st = dayObj.stretches || [];
      var totalMob = wu.length + st.length;
      var doneMob = 0;
      wu.forEach(function (w, i) { if (draft.warmups[i]) doneMob++; });
      st.forEach(function (s, i) { if (draft.stretches[i]) doneMob++; });
      return { done: doneMob, total: totalMob, pct: totalMob ? Math.round((doneMob / totalMob) * 100) : 0 };
    }

    var totalSets = 0;
    var doneSets = 0;
    exercises.forEach(function (ex, exIdx) {
      var cnt = Number(ex.sets) || 1;
      totalSets += cnt;
      for (var s = 0; s < cnt; s++) {
        var rec = draft.sets[exIdx] && draft.sets[exIdx][s];
        if (rec && rec.done) doneSets++;
      }
    });
    return { done: doneSets, total: totalSets, pct: totalSets ? Math.round((doneSets / totalSets) * 100) : 0 };
  }

  function getNextSetHint() {
    if (!state.activePlanId) return '';
    var plan = getPlanById(state.activePlanId);
    if (!plan || plan.isMobilityPlan) return '';
    var dayObj = getDayData(plan, state.activeDayNum);
    if (!dayObj) return '';
    var draft = getDraft(plan.id, dayObj.day);
    var exercises = getEffectiveExercises(plan.id, dayObj);
    for (var i = 0; i < exercises.length; i++) {
      var ex = exercises[i];
      var cnt = Number(ex.sets) || 1;
      for (var s = 0; s < cnt; s++) {
        var rec = getSetRecord(draft, i, s, ex);
        if (!rec.done) {
          var lbl = (ex.setLabels && ex.setLabels[s]) ? ex.setLabels[s] : (ex.reps || '12 次');
          return '下一组：' + ex.name + ' · 第 ' + (s + 1) + ' 组（' + lbl + '）';
        }
      }
    }
    return '今日正式组已全部完成，记得练后拉伸！';
  }

  // ==================== 计时器控制 ====================
  function startWorkoutTimer() {
    if (state.workoutRunning || !state.activePlanId) return;
    state.workoutRunning = true;
    clearInterval(state.workoutInterval);
    state.workoutInterval = setInterval(function () {
      if (!state.activePlanId) return;
      var draft = getDraft(state.activePlanId, state.activeDayNum);
      draft.elapsedSec = (draft.elapsedSec || 0) + 1;
      draft.updatedAt = Date.now();
      if (draft.elapsedSec % 5 === 0) saveDrafts();
      var el = document.getElementById('workoutClockReadout');
      if (el) el.textContent = formatSec(draft.elapsedSec);
    }, 1000);
    renderWorkoutTimerBtn();
  }

  function pauseWorkoutTimer() {
    state.workoutRunning = false;
    clearInterval(state.workoutInterval);
    state.workoutInterval = null;
    saveDrafts();
    renderWorkoutTimerBtn();
  }

  function toggleWorkoutTimer() {
    ensureAudio();
    if (state.workoutRunning) pauseWorkoutTimer();
    else startWorkoutTimer();
  }

  function renderWorkoutTimerBtn() {
    var btn = document.getElementById('workoutTimerPlayBtn');
    if (!btn) return;
    btn.setAttribute('aria-label', state.workoutRunning ? '暂停计时' : '开始计时');
    btn.innerHTML = state.workoutRunning
      ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
      : '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>';
  }

  function startRestTimer(seconds, label, opts) {
    ensureAudio();
    clearInterval(state.restInterval);
    var options = opts || {};
    state.restTimer = {
      remaining: seconds,
      total: seconds,
      label: label || '组间休息',
      nextHint: options.nextHint || getNextSetHint(),
      isHalfSwitch: !!options.isHalfSwitch,
      isMicro: !!options.isMicro,
      halfNotified: false
    };
    document.title = formatSec(seconds) + ' 休息 · 轻练';
    renderRestDock();
    state.restInterval = setInterval(function () {
      if (!state.restTimer) return;
      state.restTimer.remaining -= 1;
      var rem = state.restTimer.remaining;

      if (state.restTimer.isHalfSwitch && !state.restTimer.halfNotified && rem <= Math.floor(state.restTimer.total / 2)) {
        state.restTimer.halfNotified = true;
        beep(880, 140, 2);
        vibrate([120, 80, 120]);
        showToast('过半啦，立刻换另一侧！');
      } else if (rem > 0 && rem <= 3) {
        beep(660, 70, 1);
      }

      if (rem <= 0) {
        clearInterval(state.restInterval);
        state.restInterval = null;
        var finishedMsg = state.restTimer.isMicro
          ? '5 秒微歇结束，继续后半程！'
          : (state.restTimer.label + ' 休息结束，开练！');
        state.restTimer = null;
        document.title = BASE_TITLE;
        beep(980, 150, 2);
        vibrate([180, 90, 180]);
        showToast(finishedMsg);
      } else {
        document.title = formatSec(rem) + ' 休息 · 轻练';
      }
      renderRestDock();
    }, 1000);
  }

  function adjustRestTimer(delta) {
    if (!state.restTimer) return;
    state.restTimer.remaining = Math.max(5, state.restTimer.remaining + delta);
    if (state.restTimer.remaining > state.restTimer.total) {
      state.restTimer.total = state.restTimer.remaining;
    }
    document.title = formatSec(state.restTimer.remaining) + ' 休息 · 轻练';
    renderRestDock();
  }

  function skipRestTimer() {
    clearInterval(state.restInterval);
    state.restInterval = null;
    state.restTimer = null;
    document.title = BASE_TITLE;
    renderRestDock();
  }

  function renderRestDock() {
    var dock = document.getElementById('restDock');
    if (!dock) return;
    if (!state.restTimer) {
      dock.classList.add('hidden');
      dock.innerHTML = '';
      return;
    }
    dock.classList.remove('hidden');
    var r = state.restTimer;
    var circumference = 2 * Math.PI * 17;
    var ratio = r.total > 0 ? Math.max(0, r.remaining / r.total) : 0;
    var offset = circumference * (1 - ratio);
    var subText = r.nextHint || r.label;

    dock.innerHTML =
      '<div class="rest-left">' +
        '<div class="rest-ring-wrap">' +
          '<svg class="rest-ring-svg" width="42" height="42" viewBox="0 0 42 42">' +
            '<circle class="rest-ring-bg" cx="21" cy="21" r="17"/>' +
            '<circle class="rest-ring-fg" cx="21" cy="21" r="17" stroke-dasharray="' + circumference.toFixed(1) + '" stroke-dashoffset="' + offset.toFixed(1) + '"/>' +
          '</svg>' +
        '</div>' +
        '<div style="min-width:0">' +
          '<div class="rest-time-label tabular">' + formatSec(r.remaining) + '</div>' +
          '<div class="rest-title-sub" title="' + esc(subText) + '">' + esc(subText) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="rest-controls">' +
        '<button type="button" class="rest-btn" data-act="rest-adj" data-delta="-15">-15s</button>' +
        '<button type="button" class="rest-btn" data-act="rest-adj" data-delta="15">+15s</button>' +
        '<button type="button" class="rest-btn" data-act="toggle-mute">' + (state.muted ? '静音' : '声音') + '</button>' +
        '<button type="button" class="rest-btn skip" data-act="rest-skip">跳过</button>' +
      '</div>';
  }

  // ==================== 导航与主渲染 ====================
  function setTab(tab) {
    closeAllModals();
    state.tab = tab;
    if (tab !== 'plans') {
      state.activePlanId = null;
      pauseWorkoutTimer();
    }
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openPlan(planId, dayNum) {
    var plan = getPlanById(planId);
    if (!plan) return;
    state.tab = 'plans';
    state.activePlanId = plan.id;
    state.activeDayNum = dayNum || (plan.days[0] ? plan.days[0].day : 1);
    state.editMode = false;
    state.warmupOpen = true;
    state.stretchOpen = !!plan.isMobilityPlan;
    state.lastSession = { planId: plan.id, day: state.activeDayNum };
    storeSet('lastSession', state.lastSession);
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderNavState() {
    document.querySelectorAll('[data-nav-tab]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-nav-tab') === state.tab);
    });
    var unitBtn = document.getElementById('unitBtnText');
    if (unitBtn) unitBtn.textContent = state.unit.toUpperCase();
  }

  function render() {
    renderNavState();
    var app = document.getElementById('appRoot');
    if (!app) return;

    var inWorkout = state.tab === 'plans' && !!state.activePlanId;
    app.className = 'main-wrap' + (inWorkout ? ' workout-mode' : '');

    if (inWorkout) renderWorkoutView(app);
    else if (state.tab === 'library') renderLibraryView(app);
    else if (state.tab === 'history') renderHistoryView(app);
    else renderHomeView(app);

    renderRestDock();
  }

  // ==================== 1. 首页：6 大板块 ====================
  function planIconSvg(planId) {
    switch (planId) {
      case 'home-4-split':
        return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>';
      case 'gym-4-split':
        return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12"/></svg>';
      case 'gym-3-split':
        return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
      case 'fenjue-3-split':
        return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9z"/></svg>';
      case 'pt-5-split':
        return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>';
      default:
        return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.35-7-10a4 4 0 0 1 7-2.65A4 4 0 0 1 19 11c0 5.65-7 10-7 10z"/></svg>';
    }
  }

  function renderHomeView(root) {
    var html = '';
    html +=
      '<section class="home-hero">' +
        '<h1 class="hero-title">你的固定训练计划，点开即练</h1>' +
        '<p class="hero-sub">6 大分化与热身拉伸、91 项扁平矢量双帧演示、医学级肌群解剖图与单手跟练工具。零广告，数据全存本机。</p>' +
      '</section>';

    if (state.lastSession) {
      var lp = getPlanById(state.lastSession.planId);
      var ld = lp ? getDayData(lp, state.lastSession.day) : null;
      if (lp && ld) {
        var prog = calcDayProgress(lp, ld);
        html +=
          '<div class="resume-banner">' +
            '<div class="resume-info">' +
              '<div class="resume-title">继续上次：' + esc(lp.name) + ' · DAY ' + ld.day + ' ' + esc(ld.title) + '</div>' +
              '<div class="resume-meta tabular">当前进度 ' + prog.done + ' / ' + prog.total + (lp.isMobilityPlan ? ' 项' : ' 组') + '（' + prog.pct + '%）</div>' +
            '</div>' +
            '<button type="button" class="btn-primary" data-act="open-plan" data-plan="' + esc(lp.id) + '" data-day="' + ld.day + '">继续训练</button>' +
          '</div>';
      }
    }

    html += '<section class="plans-grid">';
    PLANS_DATA.forEach(function (plan) {
      var dayCnt = (plan.days || []).length;
      var exTotal = 0;
      (plan.days || []).forEach(function (d) {
        exTotal += plan.isMobilityPlan
          ? ((d.warmups || []).length + (d.stretches || []).length)
          : getEffectiveExercises(plan.id, d).length;
      });
      var isHot = plan.id === 'fenjue-3-split' || plan.id === 'warmup-stretch';

      html +=
        '<button type="button" class="plan-card" data-act="open-plan" data-plan="' + esc(plan.id) + '">' +
          '<div>' +
            '<div class="plan-card-top">' +
              '<div class="plan-icon-box">' + planIconSvg(plan.id) + '</div>' +
              '<span class="plan-badge' + (isHot ? ' accent' : '') + '">' + esc(plan.badge) + '</span>' +
            '</div>' +
            '<h2 class="plan-name" style="margin-top:14px">' + esc(plan.name) + '</h2>' +
            '<p class="plan-subtitle">' + esc(plan.subtitle) + '</p>' +
          '</div>' +
          '<div class="plan-card-bottom">' +
            '<span class="plan-stats tabular">' + dayCnt + ' 个训练日 · ' + exTotal + ' 个动作</span>' +
            '<span class="plan-enter">进入开练</span>' +
          '</div>' +
        '</button>';
    });
    html += '</section>';

    root.innerHTML = html;
  }

  // ==================== 2. 训练执行页 ====================
  function renderMobilityListHtml(items, checkedMap, kind) {
    if (!items || !items.length) return '';
    return items.map(function (item, idx) {
      var isDone = !!checkedMap[idx];
      var secMatch = String(item.spec || '').match(/(\d+)\s*[-–]\s*(\d+)\s*秒|(\d+)\s*秒/);
      var timerVal = secMatch ? Number(secMatch[2] || secMatch[3] || 30) : 30;
      var guide = GUIDE[item.name] || {};
      var mInfo = getMediaInfo(item.name);
      var repClass = (mInfo && mInfo.source === 'repdb') ? ' repdb-bg' : '';
      return (
        '<div class="mobility-item' + (isDone ? ' done' : '') + '">' +
          '<button type="button" class="check-circle" aria-label="标记完成 ' + esc(item.name) + '" data-act="toggle-mobility" data-kind="' + kind + '" data-idx="' + idx + '">' +
            (isDone ? '✓' : '') +
          '</button>' +
          '<div class="mobility-thumb' + repClass + '" data-act="open-guide" data-name="' + esc(item.name) + '" title="看动作演示">' +
            renderThumbHtml(item.name, guide, 30) +
          '</div>' +
          '<div class="mobility-info">' +
            '<div class="mobility-name">' + String(idx + 1).padStart(2, '0') + ' · ' + esc(item.name) + '</div>' +
            '<div class="mobility-spec">' + esc(item.spec) + '</div>' +
          '</div>' +
          '<div class="mobility-actions">' +
            '<button type="button" class="mini-pill-btn" data-act="start-rest" data-sec="' + timerVal + '" data-label="' + esc(item.name) + '">' + timerVal + 's</button>' +
            '<button type="button" class="mini-pill-btn" data-act="open-guide" data-name="' + esc(item.name) + '">示范</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  function renderWorkoutView(root) {
    var plan = getPlanById(state.activePlanId);
    if (!plan) {
      state.activePlanId = null;
      renderHomeView(root);
      return;
    }
    var dayObj = getDayData(plan, state.activeDayNum);
    if (!dayObj) {
      root.innerHTML = '<p>暂无训练日数据</p>';
      return;
    }

    var draft = getDraft(plan.id, dayObj.day);
    var exercises = getEffectiveExercises(plan.id, dayObj);
    var prog = calcDayProgress(plan, dayObj);
    var dayVolume = plan.isMobilityPlan ? 0 : calcDraftVolume(exercises, draft);
    var hasCustom = !!state.customDays[sessionKey(plan.id, dayObj.day)];

    var html = '';
    html +=
      '<div class="workout-header">' +
        '<button type="button" class="back-btn" data-act="go-home">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>' +
          '<span>全部计划</span>' +
        '</button>' +
        '<div style="display:flex;align-items:center;gap:8px">' +
          '<button type="button" id="wakeChipBtn" class="wake-chip' + (state.wakeEnabled ? ' active' : '') + '" data-act="toggle-wake" title="保持屏幕常亮">' +
            '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>' +
            '<span>' + (state.wakeEnabled ? '常亮中' : '防息屏') + '</span>' +
          '</button>' +
          '<div class="timer-capsule">' +
            '<span id="workoutClockReadout" class="timer-readout tabular">' + formatSec(draft.elapsedSec || 0) + '</span>' +
            '<button type="button" id="workoutTimerPlayBtn" class="timer-play-btn" data-act="toggle-clock"></button>' +
          '</div>' +
        '</div>' +
      '</div>';

    html +=
      '<div class="workout-title-block">' +
        '<div class="workout-plan-name">' + esc(plan.name) + ' · ' + esc(plan.badge) + '</div>' +
        '<h1 class="workout-day-heading">DAY ' + dayObj.day + ' · ' + esc(dayObj.title) + '</h1>' +
      '</div>';

    html += '<div class="days-grid">';
    plan.days.forEach(function (d) {
      var isAct = d.day === dayObj.day;
      var cnt = plan.isMobilityPlan
        ? ((d.warmups || []).length + (d.stretches || []).length)
        : getEffectiveExercises(plan.id, d).length;
      html +=
        '<button type="button" class="day-pill-card' + (isAct ? ' active' : '') + '" data-act="select-day" data-day="' + d.day + '">' +
          '<div class="day-pill-top"><span>DAY ' + d.day + '</span><span>' + (isAct ? '当前' : '切换') + '</span></div>' +
          '<div class="day-pill-title">' + esc(d.title) + '</div>' +
          '<div class="day-pill-sub tabular">' + cnt + (plan.isMobilityPlan ? ' 项跟练' : ' 个动作') + '</div>' +
        '</button>';
    });
    html += '</div>';

    html +=
      '<div class="progress-card">' +
        '<div class="progress-row">' +
          '<span class="progress-label">今日完成进度</span>' +
          '<div class="progress-nums">' +
            (!plan.isMobilityPlan ? '<span class="progress-vol-pill tabular">已举 ' + dayVolume + ' ' + state.unit + '</span>' : '') +
            '<span class="progress-count tabular">' + prog.done + ' / ' + prog.total + (plan.isMobilityPlan ? ' 项' : ' 组') + '</span>' +
            '<span class="progress-pct tabular">' + prog.pct + '%</span>' +
          '</div>' +
        '</div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + prog.pct + '%"></div></div>' +
      '</div>';

    var warmups = dayObj.warmups || [];
    if (warmups.length) {
      html +=
        '<section class="mobility-panel">' +
          '<div class="mobility-head">' +
            '<div>' +
              '<h2 class="mobility-title">热身激活 · ' + warmups.length + ' 项</h2>' +
              '<p class="mobility-sub">每项先做 1 组，按顺序激活关节与目标肌群</p>' +
            '</div>' +
            '<button type="button" class="mobility-toggle" data-act="toggle-panel" data-panel="warmup">' +
              (state.warmupOpen ? '收起' : '展开') +
            '</button>' +
          '</div>' +
          (state.warmupOpen
            ? '<div class="mobility-list">' + renderMobilityListHtml(warmups, draft.warmups, 'warmups') + '</div>' +
              (dayObj.warmupNote ? '<div class="mobility-note">' + esc(dayObj.warmupNote) + '</div>' : '')
            : '') +
        '</section>';
    }

    if (!plan.isMobilityPlan) {
      html +=
        '<div class="section-toolbar">' +
          '<h2 class="section-heading">动作清单（' + exercises.length + '）</h2>' +
          '<div class="toolbar-btns">' +
            '<button type="button" class="pill-action" data-act="open-batch">批量设置</button>' +
            '<button type="button" class="pill-action' + (state.editMode ? ' active' : '') + '" data-act="toggle-edit">' +
              (state.editMode ? '完成调整' : '调整顺序') +
            '</button>' +
            '<button type="button" class="pill-action" data-act="open-add">+ 添加</button>' +
            (hasCustom ? '<button type="button" class="pill-action" data-act="restore-day">恢复默认</button>' : '') +
          '</div>' +
        '</div>';

      html += '<div class="exercise-list">';
      exercises.forEach(function (ex, exIdx) {
        var guide = GUIDE[ex.name] || {};
        var totalSets = Number(ex.sets) || 1;
        var doneSets = 0;
        for (var s = 0; s < totalSets; s++) {
          if (draft.sets[exIdx] && draft.sets[exIdx][s] && draft.sets[exIdx][s].done) doneSets++;
        }
        var isAllDone = doneSets === totalSets;
        var prevRec = state.lastWeights[ex.name];
        var prRec = state.prs[ex.name];
        var restSec = Number(ex.restSec) || 90;
        var mInfo = getMediaInfo(ex.name);
        var repClass = (mInfo && mInfo.source === 'repdb') ? ' repdb-bg' : '';
        var unilateral = isUnilateralEx(ex);
        var userNote = state.exNotes[ex.name] || '';

        html +=
          '<article class="exercise-card' + (isAllDone ? ' all-done' : '') + '">' +
            '<div class="ex-card-top">' +
              '<div class="ex-index-group">' +
                '<span class="ex-index-tag tabular">动作 ' + (exIdx + 1) + '</span>' +
                '<span class="ex-set-progress tabular">' + doneSets + '/' + totalSets + ' 组</span>' +
              '</div>' +
              '<div class="ex-card-ops">' +
                '<button type="button" class="mini-pill-btn" data-act="open-guide" data-name="' + esc(ex.name) + '">看示范</button>' +
                '<button type="button" class="mini-pill-btn" data-act="edit-ex-note" data-name="' + esc(ex.name) + '">' + (userNote ? '改备注' : '备注') + '</button>' +
                '<button type="button" class="mini-pill-btn" data-act="open-replace" data-idx="' + exIdx + '">更换</button>' +
                (state.editMode
                  ? '<button type="button" class="mini-pill-btn" data-act="move-ex" data-idx="' + exIdx + '" data-dir="-1">上移</button>' +
                    '<button type="button" class="mini-pill-btn" data-act="move-ex" data-idx="' + exIdx + '" data-dir="1">下移</button>' +
                    '<button type="button" class="mini-pill-btn" style="color:var(--danger)" data-act="remove-ex" data-idx="' + exIdx + '">移除</button>'
                  : '') +
              '</div>' +
            '</div>' +
            '<div class="ex-main-row">' +
              '<div class="ex-thumb' + repClass + '" data-act="open-guide" data-name="' + esc(ex.name) + '" title="查看动作动图与解剖要领">' +
                renderThumbHtml(ex.name, guide, 44) +
              '</div>' +
              '<div class="ex-meta">' +
                '<h3 class="ex-name" data-act="open-guide" data-name="' + esc(ex.name) + '">' + esc(ex.name) + '</h3>' +
                (ex.enName || guide.en ? '<div class="ex-en">' + esc(ex.enName || guide.en) + '</div>' : '') +
                '<div class="ex-tags">' +
                  '<span class="tag-chip">' + esc(ex.part || guide.part || '综合') + '</span>' +
                  (guide.equipment ? '<span class="tag-chip">' + esc(guide.equipment) + '</span>' : '') +
                  (ex.rpe ? '<span class="tag-chip accent">' + esc(ex.rpe) + '</span>' : '') +
                  '<button type="button" class="tag-chip tag-btn tabular" data-act="cycle-ex-rest" data-idx="' + exIdx + '" title="点击切换本动作组间休息时长">休 ' + restSec + 's</button>' +
                  (prevRec && prevRec.weight ? '<span class="tag-chip prev tabular">上次 ' + esc(prevRec.weight) + ' ' + state.unit + '</span>' : '') +
                  (prRec && prRec.e1rm ? '<span class="tag-chip tabular">1RM ' + prRec.e1rm + state.unit + '</span>' : '') +
                '</div>' +
                (ex.note ? '<div class="ex-note">' + esc(ex.note) + '</div>' : '') +
                (userNote ? '<button type="button" class="ex-user-note" data-act="edit-ex-note" data-name="' + esc(ex.name) + '">📝 ' + esc(userNote) + '</button>' : '') +
              '</div>' +
            '</div>' +
            '<div class="sets-grid">';

        for (var setIdx = 0; setIdx < totalSets; setIdx++) {
          var rec = getSetRecord(draft, exIdx, setIdx, ex);
          var label = (ex.setLabels && ex.setLabels[setIdx]) ? ex.setLabels[setIdx] : (ex.reps || '12 次');
          var boxCls = rec.done ? ' done' : (unilateral && rec.sideStep === 1 ? ' half-done' : '');
          var btnText = rec.done ? '✓' : (unilateral ? (rec.sideStep === 1 ? '右待做' : '左/右') : '打卡');
          var tMeta = setTypeMeta(rec.type, setIdx);
          var prevHint = getPrevSetHint(ex.name, setIdx);

          html +=
            '<div class="set-box' + boxCls + '">' +
              '<div class="set-row-top">' +
                '<button type="button" class="set-num-pill ' + tMeta.cls + ' tabular" data-act="cycle-set-type" data-ex="' + exIdx + '" data-set="' + setIdx + '" title="点击切换：正式/热身W/递减D/力竭F">' + tMeta.code + '</button>' +
                '<span class="set-target-text" title="' + esc(label) + '">' + esc(label) + '</span>' +
                (rec.hitPr ? '<span class="set-pr-tag">PR</span>' : '') +
                '<button type="button" class="set-check-btn" data-act="toggle-set" data-ex="' + exIdx + '" data-set="' + setIdx + '">' + btnText + '</button>' +
              '</div>' +
              (prevHint ? '<div class="set-prev-hint tabular">上次 ' + esc(prevHint) + '</div>' : '') +
              '<div class="stepper-group">' +
                '<button type="button" class="step-btn" aria-label="减重" data-act="step-weight" data-ex="' + exIdx + '" data-set="' + setIdx + '" data-dir="-1">−</button>' +
                '<label class="weight-input-wrap">' +
                  '<input class="weight-input tabular" type="number" step="0.5" min="0" inputmode="decimal" placeholder="重量" value="' + esc(rec.weight) + '" data-act="set-weight" data-ex="' + exIdx + '" data-set="' + setIdx + '">' +
                  '<span class="weight-unit">' + state.unit + '</span>' +
                '</label>' +
                '<button type="button" class="step-btn" aria-label="加重" data-act="step-weight" data-ex="' + exIdx + '" data-set="' + setIdx + '" data-dir="1">+</button>' +
              '</div>' +
              '<div class="set-row-sub">' +
                '<label class="reps-inline-wrap">' +
                  '<span>实做</span>' +
                  '<input class="reps-inline-input tabular" type="number" min="1" max="99" inputmode="numeric" value="' + esc(rec.actualReps) + '" data-act="set-reps" data-ex="' + exIdx + '" data-set="' + setIdx + '">' +
                  '<span>次</span>' +
                '</label>' +
                (ex.timerSec
                  ? '<button type="button" class="aux-timer-btn" data-act="start-half-timer" data-sec="' + ex.timerSec + '" data-label="' + esc(ex.name) + '">60s换侧</button>'
                  : '') +
                (ex.restPauseSec
                  ? '<button type="button" class="aux-timer-btn" data-act="start-micro-timer" data-sec="' + ex.restPauseSec + '" data-label="' + esc(ex.name) + '">5s微歇</button>'
                  : '') +
              '</div>' +
            '</div>';
        }

        html +=
            '</div>' +
            '<div class="ex-foot-bar">' +
              '<button type="button" class="ex-foot-btn" data-act="add-set" data-idx="' + exIdx + '">+ 加1组</button>' +
              '<button type="button" class="ex-foot-btn" data-act="del-set" data-idx="' + exIdx + '">− 减1组</button>' +
              '<button type="button" class="ex-foot-btn" data-act="sync-weight" data-idx="' + exIdx + '">同步全组</button>' +
              '<button type="button" class="ex-foot-btn" data-act="open-plate-for" data-idx="' + exIdx + '">配片</button>' +
            '</div>' +
          '</article>';
      });
      html += '</div>';
    }

    var stretches = dayObj.stretches || [];
    if (stretches.length) {
      html +=
        '<section class="mobility-panel" style="margin-top:14px">' +
          '<div class="mobility-head">' +
            '<div>' +
              '<h2 class="mobility-title">练后拉伸 · ' + stretches.length + ' 项</h2>' +
              '<p class="mobility-sub">训练后按需舒展目标肌群，帮助缓解紧绷</p>' +
            '</div>' +
            '<button type="button" class="mobility-toggle" data-act="toggle-panel" data-panel="stretch">' +
              (state.stretchOpen ? '收起' : '展开全部') +
            '</button>' +
          '</div>' +
          (state.stretchOpen
            ? '<div class="mobility-list">' + renderMobilityListHtml(stretches, draft.stretches, 'stretches') + '</div>'
            : '') +
        '</section>';
    }

    html +=
      '<div class="workout-footer-bar">' +
        '<button type="button" class="btn-reset-day" data-act="reset-day">重置今天</button>' +
        '<button type="button" class="btn-finish-day" data-act="finish-day">完成并保存训练记录</button>' +
      '</div>';

    root.innerHTML = html;
    renderWorkoutTimerBtn();
  }

  // ==================== 3. 动作库页 ====================
  function renderLibraryView(root) {
    var names = Object.keys(GUIDE);
    var parts = ['全部', '胸部', '背部', '肩部', '上臂', '大腿', '小腿', '腰腹', '臀部'];
    var cats = [
      { id: 'all', label: '全部 (' + names.length + ')' },
      { id: 'strength', label: '力量动作' },
      { id: 'warmup', label: '热身激活' },
      { id: 'stretch', label: '练后拉伸' }
    ];

    var q = state.libQuery.trim().toLowerCase();
    var filtered = names.filter(function (name) {
      var g = GUIDE[name];
      if (state.libCategory !== 'all' && g.category !== state.libCategory) return false;
      if (state.libPart !== '全部' && g.part !== state.libPart) return false;
      if (q) {
        var hay = (name + ' ' + (g.en || '') + ' ' + (g.part || '') + ' ' + (g.equipment || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var html = '';
    html +=
      '<section class="home-hero">' +
        '<h1 class="hero-title">全套动作教学库（' + names.length + '）</h1>' +
        '<p class="hero-sub">支持按中英文名、肌群或器械秒搜，点击卡片直接观看双帧矢量动画、医学级解剖发力与呼吸要点。</p>' +
      '</section>';

    html +=
      '<div class="library-toolbar">' +
        '<div class="search-box">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
          '<input id="libSearchInput" type="search" placeholder="搜索动作名 / 英文名 / 器械（如：卧推、哑铃、拉伸）" value="' + esc(state.libQuery) + '">' +
        '</div>' +
        '<div class="filter-row">' +
          cats.map(function (c) {
            return '<button type="button" class="filter-chip' + (state.libCategory === c.id ? ' active' : '') + '" data-act="lib-cat" data-cat="' + c.id + '">' + esc(c.label) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="filter-row">' +
          parts.map(function (pt) {
            return '<button type="button" class="filter-chip' + (state.libPart === pt ? ' active' : '') + '" data-act="lib-part" data-part="' + esc(pt) + '">' + esc(pt) + '</button>';
          }).join('') +
        '</div>' +
      '</div>';

    if (!filtered.length) {
      html += '<div class="mobility-panel" style="text-align:center;padding:36px 16px"><p style="margin:0;color:var(--ink-muted)">没有匹配的动作，换个关键词或清空筛选试试</p></div>';
    } else {
      html += '<div class="library-grid">';
      filtered.forEach(function (name) {
        var g = GUIDE[name];
        var mInfo = getMediaInfo(name);
        var repClass = (mInfo && mInfo.source === 'repdb') ? ' repdb-bg' : '';
        var catText = g.category === 'warmup' ? '热身' : (g.category === 'stretch' ? '拉伸' : '力量');
        html +=
          '<button type="button" class="lib-card" data-act="open-guide" data-name="' + esc(name) + '">' +
            '<div class="ex-thumb' + repClass + '">' + renderThumbHtml(name, g, 42) + '</div>' +
            '<div class="ex-meta">' +
              '<div class="ex-name" style="font-size:15px">' + esc(name) + '</div>' +
              '<div class="ex-en">' + esc(g.en || '') + '</div>' +
              '<div class="ex-tags">' +
                '<span class="tag-chip accent">' + catText + '</span>' +
                '<span class="tag-chip">' + esc(g.part) + '</span>' +
                '<span class="tag-chip">' + esc(g.equipment) + '</span>' +
              '</div>' +
            '</div>' +
          '</button>';
      });
      html += '</div>';
    }

    root.innerHTML = html;
  }

  // ==================== 4. 训练记录页（7天肌群热力图 + 12周打卡热力图） ====================
  function calc7DayMuscleHeat(list) {
    var cutoff = new Date();
    cutoff.setHours(0, 0, 0, 0);
    cutoff.setDate(cutoff.getDate() - 6);
    var cutoffStr = cutoff.getFullYear() + '-' + String(cutoff.getMonth() + 1).padStart(2, '0') + '-' + String(cutoff.getDate()).padStart(2, '0');

    var counts = {};
    list.forEach(function (log) {
      if (!log.date || log.date < cutoffStr) return;
      (log.exercisesSnapshot || []).forEach(function (ex) {
        var g = GUIDE[ex.name];
        if (!g) return;
        var sets = Number(ex.doneSets) || 0;
        if (!sets) return;
        (g.primary || []).forEach(function (mId) {
          counts[mId] = (counts[mId] || 0) + sets;
        });
        (g.secondary || []).forEach(function (mId) {
          counts[mId] = (counts[mId] || 0) + sets * 0.5;
        });
      });
    });
    return counts;
  }

  function renderHistoryView(root) {
    var list = state.history || [];
    var totalSessions = list.length;
    var totalSets = 0;
    var totalSec = 0;
    var totalVolume = 0;
    var dateMap = {};

    list.forEach(function (h) {
      totalSets += Number(h.completedSets) || 0;
      totalSec += Number(h.durationSec) || 0;
      totalVolume += Number(h.volume) || 0;
      dateMap[h.date] = (dateMap[h.date] || 0) + (Number(h.completedSets) || 1);
    });

    // 近 7 天肌群热力图数据
    var muscleHeat = calc7DayMuscleHeat(list);
    var topMuscles = Object.keys(muscleHeat)
      .sort(function (a, b) { return muscleHeat[b] - muscleHeat[a]; })
      .slice(0, 4)
      .map(function (mId) { return (MUSCLE_LABELS[mId] || mId) + ' ' + Math.round(muscleHeat[mId]) + '组'; });

    // 近 12 周打卡热力图
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var dayOfWeek = (today.getDay() + 6) % 7;
    var endSunday = new Date(today);
    endSunday.setDate(today.getDate() + (6 - dayOfWeek));
    var colsHtml = '';
    for (var w = 11; w >= 0; w--) {
      colsHtml += '<div class="heat-col">';
      for (var d = 0; d < 7; d++) {
        var cellDate = new Date(endSunday);
        cellDate.setDate(endSunday.getDate() - w * 7 - (6 - d));
        var ds = cellDate.getFullYear() + '-' + String(cellDate.getMonth() + 1).padStart(2, '0') + '-' + String(cellDate.getDate()).padStart(2, '0');
        var cnt = dateMap[ds] || 0;
        var lvl = cnt === 0 ? '' : (cnt <= 10 ? ' lvl-1' : (cnt <= 20 ? ' lvl-2' : ' lvl-3'));
        colsHtml += '<div class="heat-cell' + lvl + '" title="' + ds + '：完成 ' + cnt + ' 组"></div>';
      }
      colsHtml += '</div>';
    }

    var html = '';
    html +=
      '<section class="home-hero">' +
        '<h1 class="hero-title">训练记录与肌群热力图</h1>' +
        '<p class="hero-sub">所有训练数据保存在当前浏览器本机，支持导出 JSON 备份与复盘每周肌群分布。</p>' +
      '</section>';

    html +=
      '<div class="stats-grid">' +
        '<div class="stat-card"><div class="stat-val tabular">' + totalSessions + '</div><div class="stat-label">累计打卡次数</div></div>' +
        '<div class="stat-card"><div class="stat-val tabular">' + totalSets + '</div><div class="stat-label">累计完成组数</div></div>' +
        '<div class="stat-card"><div class="stat-val tabular">' + Math.round(totalSec / 60) + 'm</div><div class="stat-label">累计训练时长</div></div>' +
        '<div class="stat-card"><div class="stat-val tabular">' + Math.round(totalVolume) + '</div><div class="stat-label">总训练量 (' + state.unit + ')</div></div>' +
      '</div>';

    // 近 7 天专业人体肌群热力图卡片
    html +=
      '<div class="heatmap-card">' +
        '<div class="mobility-head" style="margin-bottom:10px">' +
          '<div>' +
            '<h2 class="mobility-title">近 7 天肌群训练热力图</h2>' +
            '<p class="mobility-sub">' + (topMuscles.length ? ('本周重点部位：' + esc(topMuscles.join(' · '))) : '完成任意正式训练并保存后，将在此自动点亮本周练过的肌群') + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="anatomy-pair" style="margin-bottom:0">' +
          '<div class="anatomy-side">' + renderAnatomySvg('front', null, null, 96, muscleHeat) + '<span>正面肌群</span></div>' +
          '<div class="anatomy-side">' + renderAnatomySvg('back', null, null, 96, muscleHeat) + '<span>背面肌群</span></div>' +
        '</div>' +
        '<div class="heat-legend">' +
          '<span><i class="heat-dot" style="background:var(--svg-body-fill);border:1px solid var(--svg-body-stroke)"></i>未练</span>' +
          '<span><i class="heat-dot" style="background:var(--svg-heat-1)"></i>1-5组</span>' +
          '<span><i class="heat-dot" style="background:var(--svg-heat-2)"></i>6-11组</span>' +
          '<span><i class="heat-dot" style="background:var(--svg-heat-3)"></i>12+组</span>' +
        '</div>' +
      '</div>';

    html +=
      '<div class="heatmap-card">' +
        '<div class="mobility-head">' +
          '<h2 class="mobility-title">近 12 周打卡日历</h2>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" class="btn-soft" data-act="export-json">导出备份</button>' +
            '<label class="btn-soft" style="cursor:pointer">导入恢复<input type="file" accept="application/json" class="hidden" id="importJsonInput"></label>' +
          '</div>' +
        '</div>' +
        '<div class="heatmap-grid">' + colsHtml + '</div>' +
      '</div>';

    if (!list.length) {
      html += '<div class="mobility-panel" style="text-align:center;padding:34px 16px"><p style="margin:0;color:var(--ink-muted)">还没有保存过的训练记录，选一套计划练完点底部「完成并保存训练记录」即可看到统计。</p></div>';
    } else {
      html += '<div class="history-list">';
      list.slice().reverse().forEach(function (h) {
        var expanded = !!state.expandedLogs[h.id];
        var detailHtml = '';
        if (expanded && h.exercisesSnapshot && h.exercisesSnapshot.length) {
          detailHtml = '<div class="history-detail">' + h.exercisesSnapshot.map(function (ex, idx) {
            return '<div class="tabular">' + (idx + 1) + '. ' + esc(ex.name) + ' · ' + ex.doneSets + '/' + ex.totalSets + ' 组' + (ex.maxWeight ? ' · 最高 ' + ex.maxWeight + ' ' + state.unit : '') + (ex.isPr ? ' <span class="pr-badge">NEW PR</span>' : '') + '</div>';
          }).join('') + '</div>';
        }
        html +=
          '<div class="history-item" style="flex-direction:column;align-items:stretch">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">' +
              '<button type="button" style="text-align:left;flex:1;min-width:180px" data-act="toggle-log-detail" data-id="' + esc(h.id) + '">' +
                '<div style="font-weight:800;font-size:15px">' + esc(h.planName) + ' · DAY ' + h.day + ' ' + esc(h.title) + (h.hasNewPr ? ' <span class="pr-badge">PR</span>' : '') + '</div>' +
                '<div style="font-size:12px;color:var(--ink-muted);margin-top:4px" class="tabular">' +
                  esc(h.date) + ' · 时长 ' + formatSec(h.durationSec) + ' · ' + h.completedSets + '/' + h.totalSets + ' 组' +
                  (h.volume ? ' · 总容量 ' + Math.round(h.volume) + ' ' + state.unit : '') +
                  ' · ' + (expanded ? '收起明细' : '点看明细') +
                '</div>' +
              '</button>' +
              '<div style="display:flex;gap:6px">' +
                '<button type="button" class="btn-soft" data-act="copy-report" data-id="' + esc(h.id) + '">复制战报</button>' +
                '<button type="button" class="btn-danger-soft" data-act="del-history" data-id="' + esc(h.id) + '">删除</button>' +
              '</div>' +
            '</div>' +
            detailHtml +
          '</div>';
      });
      html += '</div>';
    }

    root.innerHTML = html;
  }

  // ==================== 5. 配片与 1RM 计算器 ====================
  function computeBarbellPlates(targetTotal, barWeight) {
    var diff = (targetTotal - barWeight) / 2;
    if (diff <= 0) return { plates: [], remainder: 0, actualTotal: barWeight };
    var denoms = [25, 20, 15, 10, 5, 2.5, 1.25];
    var list = [];
    var rem = diff;
    denoms.forEach(function (d) {
      while (rem + 1e-6 >= d) {
        list.push(d);
        rem = Math.round((rem - d) * 100) / 100;
      }
    });
    var sideSum = list.reduce(function (acc, v) { return acc + v; }, 0);
    return {
      plates: list,
      remainder: rem,
      actualTotal: Math.round((barWeight + sideSum * 2) * 100) / 100
    };
  }

  function plateCssClass(val) {
    return 'plate-' + String(val).replace('.', '-');
  }

  function renderPlateCalcBody() {
    if (state.calcTab === 'rm') {
      var est1RM = calc1RM(state.calcRmWeight, state.calcRmReps);
      var pcts = [
        { p: 90, reps: '3-4次' },
        { p: 85, reps: '5-6次' },
        { p: 80, reps: '7-8次' },
        { p: 75, reps: '10次' },
        { p: 70, reps: '12次' },
        { p: 65, reps: '15次' }
      ];
      return (
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">' +
          '<label style="display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700">' +
            '训练重量 (' + state.unit + ')' +
            '<input id="calcRmWeightInput" type="number" step="0.5" min="1" value="' + state.calcRmWeight + '" style="padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:var(--surface-soft)">' +
          '</label>' +
          '<label style="display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700">' +
            '完成次数 (次)' +
            '<input id="calcRmRepsInput" type="number" min="1" max="30" value="' + state.calcRmReps + '" style="padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:var(--surface-soft)">' +
          '</label>' +
        '</div>' +
        '<div class="stat-card" style="text-align:center">' +
          '<div class="stat-val tabular" id="calcRmResult">' + est1RM + ' ' + state.unit + '</div>' +
          '<div class="stat-label">Epley 公式估算 1RM（最大单次极限）</div>' +
        '</div>' +
        '<div class="rm-table" id="calcRmTable">' +
          pcts.map(function (it) {
            var w = Math.round(est1RM * it.p / 100 * 2) / 2;
            return '<div class="rm-cell"><div style="font-size:16px;font-weight:900;color:var(--accent-1)" class="tabular">' + w + state.unit + '</div><div style="font-size:11px;color:var(--ink-muted);margin-top:2px">' + it.p + '% · ' + it.reps + '</div></div>';
          }).join('') +
        '</div>'
      );
    }

    var res = computeBarbellPlates(state.calcTargetWeight, state.calcBarWeight);
    var summary = {};
    res.plates.forEach(function (p) { summary[p] = (summary[p] || 0) + 1; });
    var summaryText = Object.keys(summary).length
      ? Object.keys(summary).sort(function (a, b) { return Number(b) - Number(a); }).map(function (k) { return k + 'kg × ' + summary[k]; }).join(' + ')
      : '仅空杆，无需装片';

    return (
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap">' +
        '<span style="font-size:13px;font-weight:700">空杆重量</span>' +
        '<div style="display:flex;gap:6px">' +
          [20, 15, 10].map(function (bw) {
            return '<button type="button" class="filter-chip' + (state.calcBarWeight === bw ? ' active' : '') + '" data-act="calc-bar" data-val="' + bw + '">' + bw + 'kg</button>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">' +
        '<button type="button" class="btn-soft" data-act="calc-target-adj" data-delta="-5">-5</button>' +
        '<button type="button" class="btn-soft" data-act="calc-target-adj" data-delta="-2.5">-2.5</button>' +
        '<input id="calcTargetInput" class="tabular" type="number" step="2.5" min="10" value="' + state.calcTargetWeight + '" style="flex:1;min-width:0;text-align:center;padding:10px;border-radius:12px;border:1px solid var(--border);background:var(--surface-soft);font-size:18px;font-weight:900">' +
        '<button type="button" class="btn-soft" data-act="calc-target-adj" data-delta="2.5">+2.5</button>' +
        '<button type="button" class="btn-soft" data-act="calc-target-adj" data-delta="5">+5</button>' +
      '</div>' +
      '<div class="barbell-visual" id="barbellVisual">' +
        '<div class="bar-shaft"></div><div class="bar-collar"></div>' +
        (res.plates.length
          ? res.plates.map(function (p) { return '<div class="plate-block ' + plateCssClass(p) + ' tabular">' + p + '</div>'; }).join('')
          : '<span style="font-size:12px;color:var(--ink-muted);padding:0 12px">空杆</span>') +
      '</div>' +
      '<div style="text-align:center;font-size:13px;line-height:1.6">' +
        '<div><strong>单边配片：</strong><span class="tabular" style="color:var(--accent-1);font-weight:800">' + esc(summaryText) + '</span></div>' +
        '<div style="color:var(--ink-muted)" class="tabular">实际总重 ' + res.actualTotal + ' kg' + (res.remainder ? '（剩余单边 ' + res.remainder + ' kg 无更小片）' : '') + '</div>' +
      '</div>'
    );
  }

  // ==================== 6. 抽屉与模态框 ====================
  function renderModals() {
    var root = document.getElementById('modalRoot');
    if (!root) return;

    if (state.sheetExercise) {
      var name = state.sheetExercise;
      var g = GUIDE[name] || {
        en: '', part: '综合', equipment: '常规', primary: [], secondary: [],
        steps: ['保持核心稳定与控制节奏，按计划组数完成。'],
        breath: '发力呼气，还原吸气', mistake: '避免盲目追求大重量而破坏动作标准。'
      };
      var prev = state.lastWeights[name];
      var prRec = state.prs[name];
      var primLabels = (g.primary || []).map(function (m) { return MUSCLE_LABELS[m] || m; }).join('、') || '综合肌群';
      var secLabels = (g.secondary || []).map(function (m) { return MUSCLE_LABELS[m] || m; }).join('、') || '无';
      var biliUrl = 'https://search.bilibili.com/all?keyword=' + encodeURIComponent(name + ' 标准动作 教学');
      var dyUrl = 'https://www.douyin.com/search/' + encodeURIComponent(name + ' 教学');
      var media = getMediaInfo(name);
      var repCls = (media && media.source === 'repdb') ? ' repdb-bg' : '';

      var demoBlockHtml = '';
      if (media) {
        var hasGif = !!media.gif;
        var mode = state.demoMode;
        if (mode === 'gif' && !hasGif) mode = 'frames';
        var stageHtml = '';
        if (mode === 'gif') {
          stageHtml =
            '<div id="demoStage" class="demo-stage demo-gif-stage">' +
              '<div class="demo-gif-card">' +
                '<img class="demo-gif-img" src="' + esc(media.gif) + '" data-cdn-src="' + esc(media.gifCdn) + '" alt="' + esc(name) + ' 连贯动图">' +
              '</div>' +
              '<span id="demoFrameLabel" class="demo-badge">12帧连贯动图</span>' +
              (media.gifApprox ? '<span class="demo-badge right">相近动作参考</span>' : '') +
            '</div>';
        } else {
          var isSbs = (mode === 'sbs');
          stageHtml =
            '<div id="demoStage" class="demo-stage' + (isSbs ? ' side-by-side' : '') + '">' +
              '<div class="demo-frame-wrap' + repCls + (state.demoFrame === 0 ? ' active' : '') + '" data-frame-idx="0">' +
                '<img class="demo-frame-img" src="' + esc(media.frames[0]) + '" data-cdn-src="' + esc(media.cdn[0]) + '" alt="' + esc(name) + ' 起始姿态">' +
              '</div>' +
              '<div class="demo-frame-wrap' + repCls + (state.demoFrame === 1 ? ' active' : '') + '" data-frame-idx="1">' +
                '<img class="demo-frame-img" src="' + esc(media.frames[1]) + '" data-cdn-src="' + esc(media.cdn[1]) + '" alt="' + esc(name) + ' 顶峰姿态">' +
              '</div>' +
              '<span id="demoFrameLabel" class="demo-badge">' +
                (isSbs ? '起始姿态 vs 发力顶峰' : (state.demoFrame === 0 ? '1/2 起始姿态' : '2/2 发力顶峰')) +
              '</span>' +
              (media.approx ? '<span class="demo-badge right">近似姿态参考</span>' : '') +
            '</div>';
        }

        demoBlockHtml =
          '<div class="demo-player">' +
            stageHtml +
            '<div class="demo-controls">' +
              '<div class="demo-ctrl-group">' +
                (hasGif ? '<button type="button" class="demo-ctrl-btn' + (mode === 'gif' ? ' active' : '') + '" data-act="demo-mode" data-mode="gif">连贯动图</button>' : '') +
                '<button type="button" class="demo-ctrl-btn' + (mode === 'frames' ? ' active' : '') + '" data-act="demo-mode" data-mode="frames">高清起止图</button>' +
                '<button type="button" class="demo-ctrl-btn' + (mode === 'sbs' ? ' active' : '') + '" data-act="demo-mode" data-mode="sbs">双图并排</button>' +
              '</div>' +
              (mode === 'frames'
                ? '<div class="demo-ctrl-group">' +
                    '<button type="button" id="demoPlayBtn" class="demo-ctrl-btn' + (state.demoPlaying ? ' active' : '') + '" data-act="demo-toggle">' + (state.demoPlaying ? '暂停' : '播放') + '</button>' +
                    '<button type="button" class="demo-ctrl-btn" data-act="demo-jump" data-frame="0">起始</button>' +
                    '<button type="button" class="demo-ctrl-btn" data-act="demo-jump" data-frame="1">顶峰</button>' +
                    '<button type="button" class="demo-ctrl-btn' + (state.demoSpeedMs === 1400 ? ' active' : '') + '" data-act="demo-speed" data-ms="1400">慢</button>' +
                    '<button type="button" class="demo-ctrl-btn' + (state.demoSpeedMs === 900 ? ' active' : '') + '" data-act="demo-speed" data-ms="900">中</button>' +
                    '<button type="button" class="demo-ctrl-btn' + (state.demoSpeedMs === 550 ? ' active' : '') + '" data-act="demo-speed" data-ms="550">快</button>' +
                  '</div>'
                : '') +
            '</div>' +
          '</div>';
      }

      var savedNote = state.exNotes[name] || '';

      root.innerHTML =
        '<div class="modal-backdrop" data-act="close-backdrop">' +
          '<div class="sheet-panel">' +
            '<div class="sheet-head">' +
              '<div>' +
                '<h2 style="margin:0;font-size:20px;font-weight:900">' + esc(name) + '</h2>' +
                (g.en ? '<div style="font-size:12px;color:var(--ink-muted);margin-top:2px">' + esc(g.en) + '</div>' : '') +
                '<div class="ex-tags" style="margin-top:8px">' +
                  '<span class="tag-chip accent">主发力：' + esc(primLabels) + '</span>' +
                  '<span class="tag-chip">协同：' + esc(secLabels) + '</span>' +
                  '<span class="tag-chip">' + esc(g.equipment || '') + '</span>' +
                  (prev && prev.weight ? '<span class="tag-chip prev tabular">最近：' + esc(prev.weight) + ' ' + state.unit + '</span>' : '') +
                  (prRec && prRec.e1rm ? '<span class="tag-chip tabular">最佳1RM：' + prRec.e1rm + state.unit + '</span>' : '') +
                '</div>' +
              '</div>' +
              '<button type="button" class="sheet-close" aria-label="关闭" data-act="close-modal">×</button>' +
            '</div>' +
            demoBlockHtml +
            '<div class="anatomy-pair">' +
              '<div class="anatomy-side">' + renderAnatomySvg('front', g.primary, g.secondary, 84) + '<span>正面肌群</span></div>' +
              '<div class="anatomy-side">' + renderAnatomySvg('back', g.primary, g.secondary, 84) + '<span>背面肌群</span></div>' +
            '</div>' +
            '<div class="guide-block">' +
              '<h4>标准动作要领</h4>' +
              '<ol class="guide-steps">' + (g.steps || []).map(function (st) { return '<li>' + esc(st) + '</li>'; }).join('') + '</ol>' +
            '</div>' +
            '<div class="guide-callout breath"><strong>呼吸配合：</strong>' + esc(g.breath) + '</div>' +
            '<div class="guide-callout mistake"><strong>常见误区：</strong>' + esc(g.mistake) + '</div>' +
            (savedNote ? '<div class="guide-callout" style="margin-top:8px"><strong>我的器械备注：</strong>' + esc(savedNote) + '</div>' : '') +
            '<div class="video-hint-row">' +
              '<span>想看真人长视频讲解？</span>' +
              '<a class="video-hint-link" href="' + biliUrl + '" target="_blank" rel="noopener noreferrer">B站搜索</a>' +
              '<a class="video-hint-link" href="' + dyUrl + '" target="_blank" rel="noopener noreferrer">抖音搜索</a>' +
            '</div>' +
          '</div>' +
        '</div>';
      startDemoLoopIfNeeded();
      return;
    }

    if (state.plateModalOpen) {
      root.innerHTML =
        '<div class="modal-backdrop" data-act="close-backdrop">' +
          '<div class="sheet-panel">' +
            '<div class="sheet-head">' +
              '<h2 style="margin:0;font-size:18px;font-weight:900">杠铃配片 & 1RM 估算</h2>' +
              '<button type="button" class="sheet-close" aria-label="关闭" data-act="close-modal">×</button>' +
            '</div>' +
            '<div class="calc-tabs">' +
              '<button type="button" class="calc-tab-btn' + (state.calcTab === 'plates' ? ' active' : '') + '" data-act="calc-tab" data-tab="plates">杠铃单边配片</button>' +
              '<button type="button" class="calc-tab-btn' + (state.calcTab === 'rm' ? ' active' : '') + '" data-act="calc-tab" data-tab="rm">1RM 极限估算</button>' +
            '</div>' +
            '<div id="plateCalcBody">' + renderPlateCalcBody() + '</div>' +
          '</div>' +
        '</div>';
      return;
    }

    if (state.pickerMode) {
      var strengthNames = Object.keys(GUIDE).filter(function (k) { return GUIDE[k].category === 'strength'; });
      var title = state.pickerMode.type === 'replace' ? '更换当前动作' : '添加动作到今天清单';
      root.innerHTML =
        '<div class="modal-backdrop" data-act="close-backdrop">' +
          '<div class="sheet-panel">' +
            '<div class="sheet-head">' +
              '<h2 style="margin:0;font-size:18px;font-weight:900">' + title + '</h2>' +
              '<button type="button" class="sheet-close" aria-label="关闭" data-act="close-modal">×</button>' +
            '</div>' +
            '<div class="search-box" style="margin-bottom:12px">' +
              '<input id="pickerSearchInput" type="search" placeholder="输入关键词过滤动作（如：卧推、下拉、深蹲）">' +
            '</div>' +
            '<div id="pickerListWrap" style="display:flex;flex-direction:column;gap:8px;max-height:54vh;overflow-y:auto">' +
              renderPickerItems(strengthNames) +
            '</div>' +
          '</div>' +
        '</div>';
      return;
    }

    if (state.batchModalOpen) {
      root.innerHTML =
        '<div class="modal-backdrop" data-act="close-backdrop">' +
          '<div class="sheet-panel">' +
            '<div class="sheet-head">' +
              '<h2 style="margin:0;font-size:18px;font-weight:900">批量设置今日动作参数</h2>' +
              '<button type="button" class="sheet-close" aria-label="关闭" data-act="close-modal">×</button>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:12px">' +
              '<label style="display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700">' +
                '统一组间休息时间（秒）' +
                '<input id="batchRestInput" type="number" min="15" max="300" step="15" value="90" style="padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:var(--surface-soft)">' +
              '</label>' +
              '<label style="display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:700">' +
                '统一组数（留空则保持各动作原组数）' +
                '<input id="batchSetsInput" type="number" min="1" max="10" placeholder="例如 4" style="padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:var(--surface-soft)">' +
              '</label>' +
              '<button type="button" class="btn-primary" data-act="apply-batch">应用到今天所有动作</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      return;
    }

    if (state.noteModalEx) {
      var noteExName = state.noteModalEx;
      var curNote = state.exNotes[noteExName] || '';
      root.innerHTML =
        '<div class="modal-backdrop" data-act="close-backdrop">' +
          '<div class="sheet-panel">' +
            '<div class="sheet-head">' +
              '<div>' +
                '<h2 style="margin:0;font-size:18px;font-weight:900">动作器材与档位备注</h2>' +
                '<div style="font-size:12px;color:var(--ink-muted);margin-top:3px">' + esc(noteExName) + '（全计划通用）</div>' +
              '</div>' +
              '<button type="button" class="sheet-close" aria-label="关闭" data-act="close-modal">×</button>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:10px">' +
              '<textarea id="exNoteTextarea" rows="3" placeholder="例如：座椅调 3 档 / 把手选第 4 格 / 肘微内收 45 度" style="width:100%;padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:var(--surface-soft);color:var(--ink);font-size:14px;resize:vertical">' + esc(curNote) + '</textarea>' +
              '<div style="display:grid;grid-template-columns:auto 1fr;gap:10px">' +
                '<button type="button" class="btn-soft" data-act="clear-ex-note">清空备注</button>' +
                '<button type="button" class="btn-primary" data-act="save-ex-note">保存备注</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
      return;
    }

    if (state.finishModalData) {
      var fd = state.finishModalData;
      var prList = (fd.exercisesSnapshot || []).filter(function (x) { return x.isPr; }).map(function (x) { return x.name; });
      root.innerHTML =
        '<div class="modal-backdrop" data-act="close-backdrop">' +
          '<div class="sheet-panel">' +
            '<div class="sheet-head">' +
              '<div>' +
                '<h2 style="margin:0;font-size:20px;font-weight:900">训练已完成并存档 ' + (fd.hasNewPr ? '<span class="pr-badge">NEW PR</span>' : '') + '</h2>' +
                (prList.length ? '<div style="font-size:12px;color:var(--warn);font-weight:700;margin-top:4px">恭喜突破个人极限：' + esc(prList.join('、')) + '</div>' : '') +
              '</div>' +
              '<button type="button" class="sheet-close" aria-label="关闭" data-act="close-modal">×</button>' +
            '</div>' +
            '<p style="margin:0 0 12px;font-size:14px;color:var(--ink-muted)">' + esc(fd.planName) + ' · DAY ' + fd.day + ' ' + esc(fd.title) + '</p>' +
            '<div class="stats-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:14px">' +
              '<div class="stat-card"><div class="stat-val tabular" style="font-size:20px">' + formatSec(fd.durationSec) + '</div><div class="stat-label">训练时长</div></div>' +
              '<div class="stat-card"><div class="stat-val tabular" style="font-size:20px">' + fd.completedSets + '/' + fd.totalSets + '</div><div class="stat-label">完成组数</div></div>' +
              '<div class="stat-card"><div class="stat-val tabular" style="font-size:20px">' + Math.round(fd.volume) + '</div><div class="stat-label">容量 (' + state.unit + ')</div></div>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
              '<button type="button" class="btn-soft" data-act="copy-report" data-id="' + esc(fd.id) + '">复制训练战报</button>' +
              '<button type="button" class="btn-primary" data-act="close-modal">太棒了</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      return;
    }

    root.innerHTML = '';
  }

  function renderPickerItems(names) {
    return names.map(function (n) {
      var g = GUIDE[n] || {};
      return (
        '<button type="button" class="mobility-item" style="width:100%;text-align:left" data-act="pick-exercise" data-name="' + esc(n) + '">' +
          '<div class="mobility-info">' +
            '<div class="mobility-name">' + esc(n) + '</div>' +
            '<div class="mobility-spec">' + esc(g.part || '综合') + ' · ' + esc(g.equipment || '') + (g.en ? ' · ' + esc(g.en) : '') + '</div>' +
          '</div>' +
          '<span class="mini-pill-btn">选择</span>' +
        '</button>'
      );
    }).join('');
  }

  // ==================== 业务操作辅助 ====================
  function ensureCustomList(plan, dayObj) {
    var key = sessionKey(plan.id, dayObj.day);
    if (!state.customDays[key]) state.customDays[key] = cloneDeep(dayObj.exercises || []);
    return state.customDays[key];
  }

  function buildTextReport(h) {
    var lines = [
      '【轻练 · 训练打卡战报】',
      '日期：' + h.date,
      '计划：' + h.planName + ' · DAY ' + h.day + ' ' + h.title,
      '时长：' + formatSec(h.durationSec) + ' | 完成：' + h.completedSets + '/' + h.totalSets + ' 组' + (h.volume ? ' | 总容量：' + Math.round(h.volume) + ' ' + state.unit : '')
    ];
    if (h.exercisesSnapshot && h.exercisesSnapshot.length) {
      lines.push('--- 动作明细 ---');
      h.exercisesSnapshot.forEach(function (ex, idx) {
        lines.push((idx + 1) + '. ' + ex.name + '（' + ex.doneSets + '/' + ex.totalSets + ' 组' + (ex.maxWeight ? '，最高 ' + ex.maxWeight + state.unit : '') + (ex.isPr ? ' · NEW PR' : '') + '）');
      });
    }
    return lines.join('\n');
  }

  function copyReportById(id) {
    var target = null;
    for (var i = 0; i < state.history.length; i++) {
      if (state.history[i].id === id) { target = state.history[i]; break; }
    }
    if (!target) return;
    var text = buildTextReport(target);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { showToast('战报已复制到剪贴板'); })
        .catch(function () { showToast('复制失败，请手动查看'); });
    } else {
      showToast('当前环境不支持自动复制');
    }
  }

  // ==================== 全局事件委托 ====================
  document.addEventListener('click', function (e) {
    var target = e.target.closest('[data-act], [data-nav-tab]');
    if (!target) return;

    if (target.hasAttribute('data-nav-tab')) {
      setTab(target.getAttribute('data-nav-tab'));
      return;
    }

    var act = target.getAttribute('data-act');
    if (act === 'toggle-theme') {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
      return;
    }
    if (act === 'toggle-unit') {
      state.unit = state.unit === 'kg' ? 'lb' : 'kg';
      storeSet('unit', state.unit);
      render();
      showToast('重量单位已切换为 ' + state.unit.toUpperCase());
      return;
    }
    if (act === 'toggle-wake') {
      if (state.wakeEnabled) releaseWakeLock();
      else acquireWakeLock();
      return;
    }
    if (act === 'open-plate-calc') {
      state.plateModalOpen = true;
      renderModals();
      return;
    }
    if (act === 'calc-tab') {
      state.calcTab = target.getAttribute('data-tab');
      renderModals();
      return;
    }
    if (act === 'calc-bar') {
      state.calcBarWeight = Number(target.getAttribute('data-val')) || 20;
      var bodyEl = document.getElementById('plateCalcBody');
      if (bodyEl) bodyEl.innerHTML = renderPlateCalcBody();
      return;
    }
    if (act === 'calc-target-adj') {
      var d = Number(target.getAttribute('data-delta')) || 0;
      state.calcTargetWeight = Math.max(10, Math.round((state.calcTargetWeight + d) * 100) / 100);
      var bodyEl2 = document.getElementById('plateCalcBody');
      if (bodyEl2) bodyEl2.innerHTML = renderPlateCalcBody();
      return;
    }
    if (act === 'open-plan') {
      openPlan(target.getAttribute('data-plan'), Number(target.getAttribute('data-day')) || 0);
      return;
    }
    if (act === 'go-home') {
      state.activePlanId = null;
      pauseWorkoutTimer();
      render();
      return;
    }
    if (act === 'select-day') {
      state.activeDayNum = Number(target.getAttribute('data-day')) || 1;
      state.lastSession = { planId: state.activePlanId, day: state.activeDayNum };
      storeSet('lastSession', state.lastSession);
      render();
      return;
    }
    if (act === 'toggle-clock') {
      toggleWorkoutTimer();
      return;
    }
    if (act === 'toggle-panel') {
      var panel = target.getAttribute('data-panel');
      if (panel === 'warmup') state.warmupOpen = !state.warmupOpen;
      if (panel === 'stretch') state.stretchOpen = !state.stretchOpen;
      render();
      return;
    }
    if (act === 'toggle-mobility') {
      var kind = target.getAttribute('data-kind');
      var idx = Number(target.getAttribute('data-idx'));
      var draft = getDraft(state.activePlanId, state.activeDayNum);
      draft[kind][idx] = !draft[kind][idx];
      draft.updatedAt = Date.now();
      saveDrafts();
      startWorkoutTimer();
      render();
      return;
    }
    if (act === 'step-weight') {
      var sEx = Number(target.getAttribute('data-ex'));
      var sSet = Number(target.getAttribute('data-set'));
      var dir = Number(target.getAttribute('data-dir')) || 1;
      var step = state.unit === 'lb' ? 5 : 2.5;
      var pl = getPlanById(state.activePlanId);
      var dy = getDayData(pl, state.activeDayNum);
      var exs = getEffectiveExercises(pl.id, dy);
      var exItem = exs[sEx];
      if (!exItem) return;
      var dr = getDraft(pl.id, dy.day);
      var recS = getSetRecord(dr, sEx, sSet, exItem);
      var curW = parseFloat(recS.weight);
      if (isNaN(curW)) curW = 0;
      var nextW = Math.max(0, Math.round((curW + dir * step) * 10) / 10);
      recS.weight = String(nextW);
      recS.manualWeight = true;
      propagateWeight(dr, sEx, sSet, exItem, recS.weight);
      saveDrafts();
      render();
      return;
    }
    if (act === 'toggle-set') {
      var exIdx = Number(target.getAttribute('data-ex'));
      var setIdx = Number(target.getAttribute('data-set'));
      var plan = getPlanById(state.activePlanId);
      var dayObj = getDayData(plan, state.activeDayNum);
      var exercises = getEffectiveExercises(plan.id, dayObj);
      var ex = exercises[exIdx];
      if (!ex) return;

      var draft = getDraft(plan.id, dayObj.day);
      var rec = getSetRecord(draft, exIdx, setIdx, ex);
      var unilateral = isUnilateralEx(ex);

      if (unilateral) {
        if (rec.done) {
          rec.done = false;
          rec.sideStep = 0;
        } else if (!rec.sideStep || rec.sideStep === 0) {
          rec.sideStep = 1;
          rec.done = false;
          startWorkoutTimer();
          saveDrafts();
          vibrate(20);
          showToast('左侧已完成，继续做另一侧！');
          render();
          return;
        } else {
          rec.sideStep = 2;
          rec.done = true;
        }
      } else {
        rec.done = !rec.done;
        rec.sideStep = rec.done ? 2 : 0;
      }

      draft.updatedAt = Date.now();
      if (rec.done && rec.weight !== '') {
        state.lastWeights[ex.name] = { weight: rec.weight, date: todayStr() };
        storeSet('lastWeights', state.lastWeights);
      }
      var prToastMsg = '';
      if (rec.done && rec.type !== 'warmup') {
        var wNow = parseFloat(rec.weight);
        var rNow = parseInt(rec.actualReps, 10) || parseTargetReps(ex.reps);
        var rmNow = (!isNaN(wNow) && wNow > 0) ? calc1RM(wNow, rNow) : 0;
        var oldPrRec = state.prs[ex.name];
        if (rmNow > 0 && (!oldPrRec || rmNow > oldPrRec.e1rm)) {
          rec.hitPr = true;
          prToastMsg = '突破 PR！估算 1RM 达 ' + rmNow + ' ' + state.unit;
        }
      } else if (!rec.done) {
        rec.hitPr = false;
      }
      saveDrafts();
      startWorkoutTimer();

      if (rec.done) {
        vibrate(prToastMsg ? [45, 50, 45] : 35);
        if (prToastMsg) showToast(prToastMsg);
        startRestTimer(Number(ex.restSec) || 90, ex.name + ' · 第 ' + (setIdx + 1) + ' 组后休息');
      }
      render();
      return;
    }
    if (act === 'cycle-set-type') {
      var ctEx = Number(target.getAttribute('data-ex'));
      var ctSet = Number(target.getAttribute('data-set'));
      var pCt = getPlanById(state.activePlanId);
      var dCt = getDayData(pCt, state.activeDayNum);
      var exCt = getEffectiveExercises(pCt.id, dCt)[ctEx];
      if (!exCt) return;
      var drCt = getDraft(pCt.id, dCt.day);
      var recCt = getSetRecord(drCt, ctEx, ctSet, exCt);
      var order = ['normal', 'warmup', 'drop', 'failure'];
      var nextType = order[(order.indexOf(recCt.type || 'normal') + 1) % order.length];
      recCt.type = nextType;
      if (nextType === 'warmup') recCt.hitPr = false;
      saveDrafts();
      render();
      showToast(setTypeMeta(nextType, ctSet).toast);
      return;
    }
    if (act === 'add-set') {
      var aEx = Number(target.getAttribute('data-idx'));
      var pAdd = getPlanById(state.activePlanId);
      var dAdd = getDayData(pAdd, state.activeDayNum);
      var listAdd = ensureCustomList(pAdd, dAdd);
      var exAdd = listAdd[aEx];
      if (!exAdd) return;
      var curCnt = Number(exAdd.sets) || 1;
      if (curCnt >= 12) { showToast('单个动作最多 12 组'); return; }
      var drAdd = getDraft(pAdd.id, dAdd.day);
      var lastR = getSetRecord(drAdd, aEx, curCnt - 1, exAdd);
      exAdd.sets = curCnt + 1;
      if (Array.isArray(exAdd.setLabels)) {
        exAdd.setLabels.push(exAdd.setLabels[exAdd.setLabels.length - 1] || (exAdd.reps || '12 次'));
      }
      var newR = getSetRecord(drAdd, aEx, curCnt, exAdd);
      newR.weight = lastR.weight || '';
      newR.actualReps = lastR.actualReps;
      newR.done = false;
      newR.sideStep = 0;
      newR.type = 'normal';
      storeSet('customDays', state.customDays);
      saveDrafts();
      render();
      return;
    }
    if (act === 'del-set') {
      var dEx = Number(target.getAttribute('data-idx'));
      var pDel = getPlanById(state.activePlanId);
      var dDel = getDayData(pDel, state.activeDayNum);
      var listDel = ensureCustomList(pDel, dDel);
      var exDel = listDel[dEx];
      if (!exDel) return;
      var cntNow = Number(exDel.sets) || 1;
      if (cntNow <= 1) { showToast('至少保留 1 组'); return; }
      exDel.sets = cntNow - 1;
      if (Array.isArray(exDel.setLabels) && exDel.setLabels.length > exDel.sets) {
        exDel.setLabels.length = exDel.sets;
      }
      var drDel = getDraft(pDel.id, dDel.day);
      if (drDel.sets[dEx] && drDel.sets[dEx].length > exDel.sets) {
        drDel.sets[dEx].length = exDel.sets;
      }
      storeSet('customDays', state.customDays);
      saveDrafts();
      render();
      return;
    }
    if (act === 'sync-weight') {
      var swEx = Number(target.getAttribute('data-idx'));
      var pSw = getPlanById(state.activePlanId);
      var dSw = getDayData(pSw, state.activeDayNum);
      var exSw = getEffectiveExercises(pSw.id, dSw)[swEx];
      if (!exSw) return;
      var drSw = getDraft(pSw.id, dSw.day);
      var totalSw = Number(exSw.sets) || 1;
      var srcWeight = '';
      for (var si = 0; si < totalSw; si++) {
        var rSw = getSetRecord(drSw, swEx, si, exSw);
        if (rSw.weight !== '' && rSw.weight !== null && rSw.weight !== undefined) {
          srcWeight = rSw.weight;
          if (!rSw.done) break;
        }
      }
      if (!srcWeight) { showToast('请先在任意一组输入重量'); return; }
      var changed = 0;
      for (var sj = 0; sj < totalSw; sj++) {
        var rTar = getSetRecord(drSw, swEx, sj, exSw);
        if (!rTar.done) {
          rTar.weight = srcWeight;
          rTar.manualWeight = false;
          changed++;
        }
      }
      saveDrafts();
      render();
      showToast('已将 ' + srcWeight + state.unit + ' 同步至 ' + changed + ' 个未完成组');
      return;
    }
    if (act === 'cycle-ex-rest') {
      var crEx = Number(target.getAttribute('data-idx'));
      var pCr = getPlanById(state.activePlanId);
      var dCr = getDayData(pCr, state.activeDayNum);
      var listCr = ensureCustomList(pCr, dCr);
      var exCr = listCr[crEx];
      if (!exCr) return;
      var presets = [45, 60, 90, 120, 150, 180];
      var curSec = Number(exCr.restSec) || 90;
      var nextSec = presets[0];
      for (var pi = 0; pi < presets.length; pi++) {
        if (presets[pi] > curSec) { nextSec = presets[pi]; break; }
      }
      if (curSec >= presets[presets.length - 1]) nextSec = presets[0];
      exCr.restSec = nextSec;
      storeSet('customDays', state.customDays);
      render();
      showToast(exCr.name + ' 休息调为 ' + nextSec + ' 秒');
      return;
    }
    if (act === 'open-plate-for') {
      var pfEx = Number(target.getAttribute('data-idx'));
      var pPf = getPlanById(state.activePlanId);
      var dPf = getDayData(pPf, state.activeDayNum);
      var exPf = getEffectiveExercises(pPf.id, dPf)[pfEx];
      var drPf = getDraft(pPf.id, dPf.day);
      var wPick = 0;
      if (exPf) {
        for (var pk = 0; pk < (Number(exPf.sets) || 1); pk++) {
          var rPf = drPf.sets[pfEx] && drPf.sets[pfEx][pk];
          var valPf = rPf ? parseFloat(rPf.weight) : NaN;
          if (!isNaN(valPf) && valPf > 0) { wPick = valPf; break; }
        }
        if (!wPick && state.lastWeights[exPf.name]) {
          wPick = parseFloat(state.lastWeights[exPf.name].weight) || 0;
        }
      }
      if (wPick > 0) state.calcTargetWeight = wPick;
      state.calcTab = 'plates';
      state.plateModalOpen = true;
      renderModals();
      return;
    }
    if (act === 'edit-ex-note') {
      state.noteModalEx = target.getAttribute('data-name');
      renderModals();
      return;
    }
    if (act === 'save-ex-note') {
      if (!state.noteModalEx) return;
      var ta = document.getElementById('exNoteTextarea');
      var val = ta ? ta.value.trim() : '';
      if (val) state.exNotes[state.noteModalEx] = val;
      else delete state.exNotes[state.noteModalEx];
      storeSet('exNotes', state.exNotes);
      state.noteModalEx = null;
      renderModals();
      render();
      showToast(val ? '动作备注已保存' : '已清除备注');
      return;
    }
    if (act === 'clear-ex-note') {
      if (!state.noteModalEx) return;
      delete state.exNotes[state.noteModalEx];
      storeSet('exNotes', state.exNotes);
      state.noteModalEx = null;
      renderModals();
      render();
      showToast('已清除备注');
      return;
    }
    if (act === 'start-rest') {
      startRestTimer(Number(target.getAttribute('data-sec')) || 30, target.getAttribute('data-label'));
      return;
    }
    if (act === 'start-half-timer') {
      startRestTimer(Number(target.getAttribute('data-sec')) || 60, target.getAttribute('data-label') + '（每侧30s）', { isHalfSwitch: true });
      return;
    }
    if (act === 'start-micro-timer') {
      startRestTimer(Number(target.getAttribute('data-sec')) || 5, '组内微歇，准备后段！', { isMicro: true });
      return;
    }
    if (act === 'rest-adj') {
      adjustRestTimer(Number(target.getAttribute('data-delta')) || 0);
      return;
    }
    if (act === 'rest-skip') {
      skipRestTimer();
      return;
    }
    if (act === 'toggle-mute') {
      state.muted = !state.muted;
      storeSet('muted', state.muted);
      renderRestDock();
      return;
    }
    if (act === 'open-guide') {
      var openName = target.getAttribute('data-name');
      var openMedia = getMediaInfo(openName);
      state.sheetExercise = openName;
      state.demoMode = (openMedia && openMedia.gif) ? 'gif' : 'frames';
      state.demoPlaying = (state.demoMode === 'frames');
      state.demoFrame = 0;
      state.demoSideBySide = false;
      renderModals();
      return;
    }
    if (act === 'demo-mode') {
      state.demoMode = target.getAttribute('data-mode') || 'frames';
      state.demoSideBySide = (state.demoMode === 'sbs');
      state.demoPlaying = (state.demoMode === 'frames');
      renderModals();
      return;
    }
    if (act === 'demo-toggle') {
      state.demoMode = 'frames';
      state.demoSideBySide = false;
      state.demoPlaying = !state.demoPlaying;
      syncDemoDom();
      startDemoLoopIfNeeded();
      return;
    }
    if (act === 'demo-jump') {
      state.demoMode = 'frames';
      state.demoSideBySide = false;
      state.demoPlaying = false;
      state.demoFrame = Number(target.getAttribute('data-frame')) ? 1 : 0;
      stopDemoLoop();
      syncDemoDom();
      return;
    }
    if (act === 'demo-speed') {
      state.demoMode = 'frames';
      state.demoSpeedMs = Number(target.getAttribute('data-ms')) || 900;
      state.demoSideBySide = false;
      state.demoPlaying = true;
      syncDemoDom();
      startDemoLoopIfNeeded();
      return;
    }
    if (act === 'close-backdrop') {
      if (!e.target.classList.contains('modal-backdrop')) return;
      closeAllModals();
      return;
    }
    if (act === 'close-modal') {
      closeAllModals();
      return;
    }
    if (act === 'toggle-edit') {
      state.editMode = !state.editMode;
      render();
      return;
    }
    if (act === 'move-ex') {
      var mIdx = Number(target.getAttribute('data-idx'));
      var mDir = Number(target.getAttribute('data-dir'));
      var p1 = getPlanById(state.activePlanId);
      var d1 = getDayData(p1, state.activeDayNum);
      var list1 = ensureCustomList(p1, d1);
      var targetIdx = mIdx + mDir;
      if (targetIdx >= 0 && targetIdx < list1.length) {
        var tmp = list1[mIdx];
        list1[mIdx] = list1[targetIdx];
        list1[targetIdx] = tmp;
        var dr1 = getDraft(p1.id, d1.day);
        var tmpSet = dr1.sets[mIdx];
        dr1.sets[mIdx] = dr1.sets[targetIdx];
        dr1.sets[targetIdx] = tmpSet;
        storeSet('customDays', state.customDays);
        saveDrafts();
        render();
      }
      return;
    }
    if (act === 'remove-ex') {
      var rIdx = Number(target.getAttribute('data-idx'));
      var p2 = getPlanById(state.activePlanId);
      var d2 = getDayData(p2, state.activeDayNum);
      var list2 = ensureCustomList(p2, d2);
      if (list2.length <= 1) {
        showToast('至少保留 1 个动作');
        return;
      }
      list2.splice(rIdx, 1);
      var dr2 = getDraft(p2.id, d2.day);
      var newSets = {};
      Object.keys(dr2.sets).forEach(function (k) {
        var nk = Number(k);
        if (nk < rIdx) newSets[nk] = dr2.sets[k];
        else if (nk > rIdx) newSets[nk - 1] = dr2.sets[k];
      });
      dr2.sets = newSets;
      storeSet('customDays', state.customDays);
      saveDrafts();
      render();
      return;
    }
    if (act === 'open-replace') {
      state.pickerMode = { type: 'replace', exIndex: Number(target.getAttribute('data-idx')) };
      renderModals();
      return;
    }
    if (act === 'open-add') {
      state.pickerMode = { type: 'add' };
      renderModals();
      return;
    }
    if (act === 'pick-exercise') {
      var chosenName = target.getAttribute('data-name');
      var g = GUIDE[chosenName] || {};
      var p3 = getPlanById(state.activePlanId);
      var d3 = getDayData(p3, state.activeDayNum);
      var list3 = ensureCustomList(p3, d3);
      if (state.pickerMode && state.pickerMode.type === 'replace') {
        var old = list3[state.pickerMode.exIndex];
        list3[state.pickerMode.exIndex] = {
          order: old.order, name: chosenName, enName: g.en || '', part: g.part || old.part,
          note: '已替换为自定义动作', sets: old.sets || 4, reps: old.reps || '12 次', restSec: old.restSec || 90
        };
      } else {
        list3.push({
          order: list3.length + 1, name: chosenName, enName: g.en || '', part: g.part || '综合',
          note: '手动新增动作', sets: 4, reps: '12 次', restSec: 90
        });
      }
      storeSet('customDays', state.customDays);
      state.pickerMode = null;
      renderModals();
      render();
      showToast('已更新今日动作清单');
      return;
    }
    if (act === 'restore-day') {
      delete state.customDays[sessionKey(state.activePlanId, state.activeDayNum)];
      storeSet('customDays', state.customDays);
      state.editMode = false;
      render();
      showToast('已恢复该训练日默认动作');
      return;
    }
    if (act === 'open-batch') {
      state.batchModalOpen = true;
      renderModals();
      return;
    }
    if (act === 'apply-batch') {
      var restVal = Number(document.getElementById('batchRestInput').value);
      var setsVal = Number(document.getElementById('batchSetsInput').value);
      var p4 = getPlanById(state.activePlanId);
      var d4 = getDayData(p4, state.activeDayNum);
      var list4 = ensureCustomList(p4, d4);
      list4.forEach(function (item) {
        if (restVal >= 15 && restVal <= 300) item.restSec = restVal;
        if (setsVal >= 1 && setsVal <= 10) { item.sets = setsVal; item.setLabels = null; }
      });
      storeSet('customDays', state.customDays);
      state.batchModalOpen = false;
      renderModals();
      render();
      showToast('已批量应用参数');
      return;
    }
    if (act === 'reset-day') {
      delete state.drafts[sessionKey(state.activePlanId, state.activeDayNum)];
      saveDrafts();
      pauseWorkoutTimer();
      skipRestTimer();
      render();
      showToast('已重置今天进度');
      return;
    }
    if (act === 'finish-day') {
      var p5 = getPlanById(state.activePlanId);
      var d5 = getDayData(p5, state.activeDayNum);
      var dr5 = getDraft(p5.id, d5.day);
      var prog5 = calcDayProgress(p5, d5);
      if (prog5.done === 0) {
        showToast('请至少先完成 1 组或 1 项后再保存');
        return;
      }

      var volume = 0;
      var snap = [];
      var hasNewPr = false;
      if (!p5.isMobilityPlan) {
        var exs5 = getEffectiveExercises(p5.id, d5);
        exs5.forEach(function (ex, ei) {
          var cnt = Number(ex.sets) || 1;
          var doneCnt = 0;
          var maxW = 0;
          var best1RM = 0;
          var setLogArr = [];
          for (var si = 0; si < cnt; si++) {
            var r = dr5.sets[ei] && dr5.sets[ei][si];
            if (r && r.done) {
              doneCnt++;
              var w = parseFloat(r.weight);
              var repsVal = parseInt(r.actualReps, 10) || parseTargetReps(ex.reps);
              if (r.type !== 'warmup') {
                setLogArr.push({ weight: (!isNaN(w) && w > 0) ? String(w) : '', reps: repsVal, type: r.type || 'normal' });
              }
              if (!isNaN(w) && w > 0 && r.type !== 'warmup') {
                if (w > maxW) maxW = w;
                volume += w * repsVal;
                var rm = calc1RM(w, repsVal);
                if (rm > best1RM) best1RM = rm;
              }
            }
          }
          if (setLogArr.length) {
            state.lastSetLogs[ex.name] = setLogArr;
          }
          if (doneCnt > 0) {
            var isPr = false;
            if (best1RM > 0) {
              var oldPr = state.prs[ex.name];
              if (!oldPr || best1RM > oldPr.e1rm) {
                isPr = true;
                hasNewPr = true;
                state.prs[ex.name] = { e1rm: best1RM, maxWeight: maxW, date: todayStr() };
              }
            }
            snap.push({ name: ex.name, doneSets: doneCnt, totalSets: cnt, maxWeight: maxW, best1RM: best1RM, isPr: isPr });
          }
        });
        storeSet('lastSetLogs', state.lastSetLogs);
        if (hasNewPr) storeSet('prs', state.prs);
      }

      var entry = {
        id: 'log_' + Date.now(),
        date: todayStr(),
        planId: p5.id,
        planName: p5.name,
        day: d5.day,
        title: d5.title,
        durationSec: dr5.elapsedSec || 0,
        completedSets: prog5.done,
        totalSets: prog5.total,
        volume: volume,
        hasNewPr: hasNewPr,
        exercisesSnapshot: snap
      };
      state.history.push(entry);
      storeSet('history', state.history);
      pauseWorkoutTimer();
      skipRestTimer();
      state.finishModalData = entry;
      renderModals();
      return;
    }
    if (act === 'toggle-log-detail') {
      var lid = target.getAttribute('data-id');
      state.expandedLogs[lid] = !state.expandedLogs[lid];
      render();
      return;
    }
    if (act === 'lib-cat') {
      state.libCategory = target.getAttribute('data-cat');
      render();
      return;
    }
    if (act === 'lib-part') {
      state.libPart = target.getAttribute('data-part');
      render();
      return;
    }
    if (act === 'copy-report') {
      copyReportById(target.getAttribute('data-id'));
      return;
    }
    if (act === 'del-history') {
      var delId = target.getAttribute('data-id');
      state.history = state.history.filter(function (h) { return h.id !== delId; });
      storeSet('history', state.history);
      render();
      showToast('已删除该条记录');
      return;
    }
    if (act === 'export-json') {
      var backup = {
        exportedAt: new Date().toISOString(),
        history: state.history,
        lastWeights: state.lastWeights,
        lastSetLogs: state.lastSetLogs,
        exNotes: state.exNotes,
        prs: state.prs,
        customDays: state.customDays
      };
      var blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'growfit-backup-' + todayStr() + '.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('已导出备份文件');
      return;
    }
  });

  // 输入框实时响应
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'libSearchInput') {
      state.libQuery = t.value;
      var caretPos = t.selectionStart;
      render();
      var nextInput = document.getElementById('libSearchInput');
      if (nextInput) { nextInput.focus(); nextInput.setSelectionRange(caretPos, caretPos); }
      return;
    }
    if (t.id === 'pickerSearchInput') {
      var kw = t.value.trim().toLowerCase();
      var strengthNames = Object.keys(GUIDE).filter(function (k) {
        var g = GUIDE[k];
        if (g.category !== 'strength') return false;
        if (!kw) return true;
        return (k + ' ' + (g.en || '') + ' ' + (g.part || '') + ' ' + (g.equipment || '')).toLowerCase().indexOf(kw) !== -1;
      });
      var wrap = document.getElementById('pickerListWrap');
      if (wrap) wrap.innerHTML = renderPickerItems(strengthNames);
      return;
    }
    if (t.id === 'calcTargetInput') {
      var tv = parseFloat(t.value);
      if (!isNaN(tv) && tv >= 0) {
        state.calcTargetWeight = tv;
        var res = computeBarbellPlates(tv, state.calcBarWeight);
        var vis = document.getElementById('barbellVisual');
        if (vis) {
          vis.innerHTML = '<div class="bar-shaft"></div><div class="bar-collar"></div>' +
            (res.plates.length ? res.plates.map(function (p) { return '<div class="plate-block ' + plateCssClass(p) + ' tabular">' + p + '</div>'; }).join('') : '<span style="font-size:12px;color:var(--ink-muted);padding:0 12px">空杆</span>');
        }
      }
      return;
    }
    if (t.id === 'calcRmWeightInput' || t.id === 'calcRmRepsInput') {
      if (t.id === 'calcRmWeightInput') state.calcRmWeight = parseFloat(t.value) || 0;
      if (t.id === 'calcRmRepsInput') state.calcRmReps = parseInt(t.value, 10) || 1;
      var rm = calc1RM(state.calcRmWeight, state.calcRmReps);
      var rmEl = document.getElementById('calcRmResult');
      if (rmEl) rmEl.textContent = rm + ' ' + state.unit;
      var tblEl = document.getElementById('calcRmTable');
      if (tblEl) {
        tblEl.innerHTML = [{p:90,reps:'3-4次'},{p:85,reps:'5-6次'},{p:80,reps:'7-8次'},{p:75,reps:'10次'},{p:70,reps:'12次'},{p:65,reps:'15次'}].map(function (it) {
          var w = Math.round(rm * it.p / 100 * 2) / 2;
          return '<div class="rm-cell"><div style="font-size:16px;font-weight:900;color:var(--accent-1)" class="tabular">' + w + state.unit + '</div><div style="font-size:11px;color:var(--ink-muted);margin-top:2px">' + it.p + '% · ' + it.reps + '</div></div>';
        }).join('');
      }
      return;
    }
    if (t.getAttribute('data-act') === 'set-weight') {
      var exIdx = Number(t.getAttribute('data-ex'));
      var setIdx = Number(t.getAttribute('data-set'));
      var plan = getPlanById(state.activePlanId);
      var dayObj = getDayData(plan, state.activeDayNum);
      var exercises = getEffectiveExercises(plan.id, dayObj);
      var ex = exercises[exIdx];
      if (!ex) return;
      var draft = getDraft(plan.id, dayObj.day);
      var rec = getSetRecord(draft, exIdx, setIdx, ex);
      rec.weight = t.value;
      rec.manualWeight = true;
      propagateWeight(draft, exIdx, setIdx, ex, t.value);
      // 同步界面上尚未手动改过的后续同动作输入框值
      var totalS = Number(ex.sets) || 1;
      for (var k = setIdx + 1; k < totalS; k++) {
        var r2 = draft.sets[exIdx] && draft.sets[exIdx][k];
        if (r2 && !r2.done && !r2.manualWeight) {
          var el2 = document.querySelector('input[data-act="set-weight"][data-ex="' + exIdx + '"][data-set="' + k + '"]');
          if (el2) el2.value = t.value;
        }
      }
      saveDrafts();
      return;
    }
    if (t.getAttribute('data-act') === 'set-reps') {
      var exI = Number(t.getAttribute('data-ex'));
      var setI = Number(t.getAttribute('data-set'));
      var plR = getPlanById(state.activePlanId);
      var dyR = getDayData(plR, state.activeDayNum);
      var exR = getEffectiveExercises(plR.id, dyR)[exI];
      if (!exR) return;
      var drR = getDraft(plR.id, dyR.day);
      var recR = getSetRecord(drR, exI, setI, exR);
      recR.actualReps = parseInt(t.value, 10) || parseTargetReps(exR.reps);
      saveDrafts();
    }
  });

  // 导入备份监听
  document.addEventListener('change', function (e) {
    if (e.target && e.target.id === 'importJsonInput') {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(String(reader.result || '{}'));
          if (Array.isArray(parsed.history)) { state.history = parsed.history; storeSet('history', state.history); }
          if (parsed.lastWeights && typeof parsed.lastWeights === 'object') { state.lastWeights = parsed.lastWeights; storeSet('lastWeights', state.lastWeights); }
          if (parsed.lastSetLogs && typeof parsed.lastSetLogs === 'object') { state.lastSetLogs = parsed.lastSetLogs; storeSet('lastSetLogs', state.lastSetLogs); }
          if (parsed.exNotes && typeof parsed.exNotes === 'object') { state.exNotes = parsed.exNotes; storeSet('exNotes', state.exNotes); }
          if (parsed.prs && typeof parsed.prs === 'object') { state.prs = parsed.prs; storeSet('prs', state.prs); }
          if (parsed.customDays && typeof parsed.customDays === 'object') { state.customDays = parsed.customDays; storeSet('customDays', state.customDays); }
          render();
          showToast('备份已成功恢复！');
        } catch (err) {
          showToast('导入失败：JSON 格式无效');
        }
      };
      reader.readAsText(file, 'utf-8');
    }
  });

  // 双帧演示播放器控制 + 弹窗清理 + 图片容错
  function stopDemoLoop() {
    if (state.demoInterval) {
      clearInterval(state.demoInterval);
      state.demoInterval = null;
    }
  }

  function startDemoLoopIfNeeded() {
    stopDemoLoop();
    if (!state.sheetExercise || !state.demoPlaying || state.demoMode !== 'frames') return;
    state.demoInterval = setInterval(function () {
      if (!state.sheetExercise || !document.getElementById('demoStage')) {
        stopDemoLoop();
        return;
      }
      state.demoFrame = state.demoFrame === 0 ? 1 : 0;
      syncDemoDom();
    }, state.demoSpeedMs);
  }

  function syncDemoDom() {
    var stage = document.getElementById('demoStage');
    if (!stage || state.demoMode === 'gif') return;
    stage.classList.toggle('side-by-side', state.demoMode === 'sbs');
    stage.querySelectorAll('.demo-frame-wrap').forEach(function (el) {
      el.classList.toggle('active', Number(el.getAttribute('data-frame-idx')) === state.demoFrame);
    });
    var lbl = document.getElementById('demoFrameLabel');
    if (lbl) {
      lbl.textContent = (state.demoMode === 'sbs') ? '起始姿态 vs 发力顶峰' : (state.demoFrame === 0 ? '1/2 起始姿态' : '2/2 发力顶峰');
    }
    var playBtn = document.getElementById('demoPlayBtn');
    if (playBtn) {
      playBtn.textContent = state.demoPlaying ? '暂停' : '播放';
      playBtn.classList.toggle('active', !!state.demoPlaying);
    }
    document.querySelectorAll('[data-act="demo-speed"]').forEach(function (b) {
      b.classList.toggle('active', state.demoMode === 'frames' && Number(b.getAttribute('data-ms')) === state.demoSpeedMs);
    });
  }

  function closeAllModals() {
    stopDemoLoop();
    state.sheetExercise = null;
    state.plateModalOpen = false;
    state.pickerMode = null;
    state.batchModalOpen = false;
    state.finishModalData = null;
    state.noteModalEx = null;
    renderModals();
  }

  // 图片加载容错：本地不可用时自动切 CDN，再失败回退解剖图
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (!img || img.tagName !== 'IMG') return;
    var cdn = img.getAttribute('data-cdn-src');
    if (cdn && !img.getAttribute('data-tried-cdn')) {
      img.setAttribute('data-tried-cdn', '1');
      img.src = cdn;
      return;
    }
    img.classList.add('hidden');
    if (img.nextElementSibling && img.nextElementSibling.classList.contains('thumb-svg-fallback')) {
      img.nextElementSibling.classList.remove('hidden');
    }
  }, true);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && (state.sheetExercise || state.plateModalOpen || state.pickerMode || state.batchModalOpen || state.finishModalData || state.noteModalEx)) {
      closeAllModals();
    }
  });

  // 检查更新与强刷代码缓存（保留图片缓存省流量）
  var refreshBtn = document.getElementById('forceRefreshBtn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', function () {
      showToast('正在检查并更新最新版本...');
      var clearPromise = ('caches' in window)
        ? caches.keys().then(function (keys) {
            return Promise.all(
              keys.filter(function (k) { return k !== 'growfit-media-v2.5'; }).map(function (k) { return caches.delete(k); })
            );
          }).catch(function () {})
        : Promise.resolve();

      var swPromise = ('serviceWorker' in navigator)
        ? navigator.serviceWorker.getRegistration().then(function (reg) {
            if (reg) {
              if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
              return reg.update().catch(function () {});
            }
          }).catch(function () {})
        : Promise.resolve();

      Promise.all([clearPromise, swPromise]).finally(function () {
        location.reload();
      });
    });
  }

  // 初始化
  applyTheme(state.theme);
  render();
})();
