/**
 * 轻练 · GrowFit — 核心交互引擎
 * 纯原生零依赖实现：双主题、6 大计划、组间/专项计时、SVG 肌群高亮、动作替换、渐进超负荷回显与本地统计热力图
 */
(function () {
  'use strict';

  var STORAGE_PREFIX = 'growfit_v1_';
  var PLANS_DATA = (window.FITNESS_PLANS && window.FITNESS_PLANS.plans) || [];
  var GUIDE = window.EXERCISE_GUIDE || {};
  var MEDIA_MAP = window.EXERCISE_MEDIA || {};
  var MEDIA_CDN = window.EXERCISE_MEDIA_CDN || 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';

  function getMediaInfo(name) {
    var m = MEDIA_MAP[name];
    if (!m || !m.id) return null;
    var local0 = './assets/exercises/' + m.id + '/0.jpg';
    var local1 = './assets/exercises/' + m.id + '/1.jpg';
    var cdn0 = MEDIA_CDN + m.id + '/0.jpg';
    var cdn1 = MEDIA_CDN + m.id + '/1.jpg';
    var useCdnPrimary = !!(window.__GROW_STANDALONE__ && location.protocol === 'file:');
    return {
      id: m.id,
      approx: !!m.approx,
      frames: useCdnPrimary ? [cdn0, cdn1] : [local0, local1],
      cdn: [cdn0, cdn1]
    };
  }

  function renderThumbHtml(name, guide, sizePx) {
    var info = getMediaInfo(name);
    var side = chooseThumbSide(guide || {});
    var svgHtml = renderSingleSideSvg(side, guide && guide.primary, guide && guide.secondary, sizePx || 44);
    if (!info) return svgHtml;
    return (
      '<img class="ex-thumb-img" src="' + esc(info.frames[0]) + '" data-cdn-src="' + esc(info.cdn[0]) + '" alt="' + esc(name) + ' 动作图示" loading="lazy" decoding="async">' +
      '<span class="thumb-svg-fallback hidden">' + svgHtml + '</span>'
    );
  }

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

  var BACK_MUSCLES = ['lats', 'upper-back', 'lower-back', 'rear-delt', 'triceps', 'glutes', 'hamstrings', 'calves'];

  // ==================== 工具函数 ====================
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
    } catch (e) {
      // 忽略隐身模式或配额报错
    }
  }

  function todayStr() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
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

  // ==================== 音频提示（Web Audio API） ====================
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
      if (navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch (e) {}
  }

  // ==================== SVG 人体解剖图生成 ====================
  function muscleFill(id, primary, secondary) {
    if (primary.indexOf(id) !== -1) return 'var(--svg-muscle-primary)';
    if (secondary.indexOf(id) !== -1) return 'var(--svg-muscle-secondary)';
    return 'transparent';
  }

  function renderSingleSideSvg(side, primary, secondary, sizePx) {
    var p = primary || [];
    var s = secondary || [];
    var w = sizePx || 68;
    var h = Math.round(w * 1.35);

    if (side === 'front') {
      return (
        '<svg viewBox="0 0 100 140" width="' + w + '" height="' + h + '" aria-hidden="true">' +
          '<g fill="var(--svg-body-fill)" stroke="var(--svg-body-stroke)" stroke-width="1.3">' +
            '<circle cx="50" cy="14" r="8.5" />' +
            '<path d="M44 22 L56 22 L68 30 L74 62 L66 64 L63 40 L63 72 L37 72 L37 40 L34 64 L26 62 L32 30 Z" />' +
            '<path d="M26 62 L21 82 L27 83 L32 64 Z" />' +
            '<path d="M74 62 L79 82 L73 83 L68 64 Z" />' +
            '<path d="M37 72 L48 72 L46 105 L38 105 Z" />' +
            '<path d="M52 72 L63 72 L62 105 L54 105 Z" />' +
            '<path d="M38 106 L46 106 L44 134 L38 134 Z" />' +
            '<path d="M54 106 L62 106 L62 134 L56 134 Z" />' +
          '</g>' +
          '<g>' +
            // 胸大肌
            '<path d="M38 30 Q49 28 49 38 L49 44 Q42 46 37 40 Z" fill="' + muscleFill('chest', p, s) + '" />' +
            '<path d="M62 30 Q51 28 51 38 L51 44 Q58 46 63 40 Z" fill="' + muscleFill('chest', p, s) + '" />' +
            // 前束 & 中束
            '<ellipse cx="32.5" cy="34" rx="4.5" ry="5" fill="' + muscleFill('front-delt', p, s) + '" />' +
            '<ellipse cx="67.5" cy="34" rx="4.5" ry="5" fill="' + muscleFill('front-delt', p, s) + '" />' +
            '<path d="M27 32 Q25 38 28 43 L32 40 Z" fill="' + muscleFill('side-delt', p, s) + '" />' +
            '<path d="M73 32 Q75 38 72 43 L68 40 Z" fill="' + muscleFill('side-delt', p, s) + '" />' +
            // 肱二头肌
            '<ellipse cx="29.5" cy="51" rx="3.4" ry="8" transform="rotate(8 29.5 51)" fill="' + muscleFill('biceps', p, s) + '" />' +
            '<ellipse cx="70.5" cy="51" rx="3.4" ry="8" transform="rotate(-8 70.5 51)" fill="' + muscleFill('biceps', p, s) + '" />' +
            // 腹肌
            '<rect x="42.5" y="47" width="6.5" height="6" rx="2" fill="' + muscleFill('abs', p, s) + '" />' +
            '<rect x="51" y="47" width="6.5" height="6" rx="2" fill="' + muscleFill('abs', p, s) + '" />' +
            '<rect x="42.5" y="55" width="6.5" height="6" rx="2" fill="' + muscleFill('abs', p, s) + '" />' +
            '<rect x="51" y="55" width="6.5" height="6" rx="2" fill="' + muscleFill('abs', p, s) + '" />' +
            '<rect x="43.5" y="63" width="13" height="6" rx="2.5" fill="' + muscleFill('abs', p, s) + '" />' +
            // 股四头肌
            '<path d="M37.5 75 L45 75 L44.5 101 L38.5 101 Z" fill="' + muscleFill('quads', p, s) + '" />' +
            '<path d="M55 75 L62.5 75 L61.5 101 L55.5 101 Z" fill="' + muscleFill('quads', p, s) + '" />' +
            // 内收肌
            '<path d="M45.5 74 L49 74 L46.8 97 L44.8 97 Z" fill="' + muscleFill('adductors', p, s) + '" />' +
            '<path d="M51 74 L54.5 74 L55.2 97 L53.2 97 Z" fill="' + muscleFill('adductors', p, s) + '" />' +
            // 前侧小腿边
            '<ellipse cx="40.5" cy="117" rx="2.5" ry="9" fill="' + muscleFill('calves', p, s) + '" />' +
            '<ellipse cx="59.5" cy="117" rx="2.5" ry="9" fill="' + muscleFill('calves', p, s) + '" />' +
          '</g>' +
        '</svg>'
      );
    }

    return (
      '<svg viewBox="0 0 100 140" width="' + w + '" height="' + h + '" aria-hidden="true">' +
        '<g fill="var(--svg-body-fill)" stroke="var(--svg-body-stroke)" stroke-width="1.3">' +
          '<circle cx="50" cy="14" r="8.5" />' +
          '<path d="M44 22 L56 22 L68 30 L74 62 L66 64 L63 40 L63 74 L37 74 L37 40 L34 64 L26 62 L32 30 Z" />' +
          '<path d="M26 62 L21 82 L27 83 L32 64 Z" />' +
          '<path d="M74 62 L79 82 L73 83 L68 64 Z" />' +
          '<path d="M37 74 L48 74 L46 105 L38 105 Z" />' +
          '<path d="M52 74 L63 74 L62 105 L54 105 Z" />' +
          '<path d="M38 106 L46 106 L44 134 L38 134 Z" />' +
          '<path d="M54 106 L62 106 L62 134 L56 134 Z" />' +
        '</g>' +
        '<g>' +
          // 中上背/斜方菱形
          '<path d="M43 24 L57 24 L61 36 L50 48 L39 36 Z" fill="' + muscleFill('upper-back', p, s) + '" />' +
          // 后束
          '<ellipse cx="33" cy="34" rx="4.5" ry="5" fill="' + muscleFill('rear-delt', p, s) + '" />' +
          '<ellipse cx="67" cy="34" rx="4.5" ry="5" fill="' + muscleFill('rear-delt', p, s) + '" />' +
          // 背阔肌
          '<path d="M37 38 L49 48 L47 61 L38 56 Z" fill="' + muscleFill('lats', p, s) + '" />' +
          '<path d="M63 38 L51 48 L53 61 L62 56 Z" fill="' + muscleFill('lats', p, s) + '" />' +
          // 下背
          '<rect x="44" y="53" width="12" height="14" rx="3" fill="' + muscleFill('lower-back', p, s) + '" />' +
          // 三头肌
          '<ellipse cx="29.5" cy="50" rx="3.6" ry="8.5" transform="rotate(8 29.5 50)" fill="' + muscleFill('triceps', p, s) + '" />' +
          '<ellipse cx="70.5" cy="50" rx="3.6" ry="8.5" transform="rotate(-8 70.5 50)" fill="' + muscleFill('triceps', p, s) + '" />' +
          // 臀大肌
          '<ellipse cx="43.5" cy="75" rx="6.5" ry="7.5" fill="' + muscleFill('glutes', p, s) + '" />' +
          '<ellipse cx="56.5" cy="75" rx="6.5" ry="7.5" fill="' + muscleFill('glutes', p, s) + '" />' +
          // 腘绳肌
          '<path d="M38.5 83 L47 83 L45.5 103 L39 103 Z" fill="' + muscleFill('hamstrings', p, s) + '" />' +
          '<path d="M53 83 L61.5 83 L61 103 L54.5 103 Z" fill="' + muscleFill('hamstrings', p, s) + '" />' +
          // 小腿腓肠肌
          '<ellipse cx="42" cy="116" rx="3.6" ry="8.5" fill="' + muscleFill('calves', p, s) + '" />' +
          '<ellipse cx="58" cy="116" rx="3.6" ry="8.5" fill="' + muscleFill('calves', p, s) + '" />' +
        '</g>' +
      '</svg>'
    );
  }

  function chooseThumbSide(guide) {
    if (!guide || !guide.primary || !guide.primary.length) return 'front';
    var first = guide.primary[0];
    return BACK_MUSCLES.indexOf(first) !== -1 ? 'back' : 'front';
  }

  // ==================== 全局应用状态 ====================
  var state = {
    theme: storeGet('theme', 'light'),
    unit: storeGet('unit', 'kg'),
    muted: storeGet('muted', false),
    tab: 'plans',          // 'plans' | 'library' | 'history'
    activePlanId: null,
    activeDayNum: 1,
    editMode: false,       // false = 锁定动作顺序, true = 允许增删换调序
    warmupOpen: true,
    stretchOpen: false,
    drafts: storeGet('drafts', {}),
    customDays: storeGet('customDays', {}),
    lastWeights: storeGet('lastWeights', {}),
    history: storeGet('history', []),
    lastSession: storeGet('lastSession', null),

    // 计时器状态
    workoutRunning: false,
    workoutInterval: null,
    restTimer: null,       // { remaining, total, label, halfNotified, isHalfSwitch, isMicro }
    restInterval: null,

    // 动作库筛选
    libQuery: '',
    libCategory: 'all',
    libPart: '全部',

    // 弹窗状态与双帧演示播放器
    sheetExercise: null,
    demoPlaying: true,
    demoFrame: 0,
    demoSpeedMs: 900,
    demoSideBySide: false,
    demoInterval: null,
    pickerMode: null,      // null | { type: 'replace', exIndex } | { type: 'add' }
    batchModalOpen: false,
    finishModalData: null
  };

  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    storeSet('theme', state.theme);
    var labelEl = document.getElementById('themeBtnText');
    if (labelEl) {
      labelEl.textContent = state.theme === 'dark' ? '暗黑酸绿' : '轻盈光感';
    }
  }

  function showToast(msg) {
    var existing = document.getElementById('appToast');
    if (existing) existing.remove();
    var el = document.createElement('div');
    el.id = 'appToast';
    el.className = 'toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.remove();
    }, 2400);
  }

  // ==================== 数据获取与草稿管理 ====================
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
      state.drafts[key] = {
        warmups: {},
        stretches: {},
        sets: {},
        elapsedSec: 0,
        updatedAt: Date.now()
      };
    }
    return state.drafts[key];
  }

  function saveDrafts() {
    storeSet('drafts', state.drafts);
  }

  function getSetRecord(draft, exIdx, setIdx, exName) {
    if (!draft.sets[exIdx]) draft.sets[exIdx] = [];
    if (!draft.sets[exIdx][setIdx]) {
      var prev = state.lastWeights[exName];
      draft.sets[exIdx][setIdx] = {
        done: false,
        weight: prev ? prev.weight : ''
      };
    }
    return draft.sets[exIdx][setIdx];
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
      return {
        done: doneMob,
        total: totalMob,
        pct: totalMob ? Math.round((doneMob / totalMob) * 100) : 0
      };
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
    return {
      done: doneSets,
      total: totalSets,
      pct: totalSets ? Math.round((doneSets / totalSets) * 100) : 0
    };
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
      isHalfSwitch: !!options.isHalfSwitch,
      isMicro: !!options.isMicro,
      halfNotified: false
    };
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
          : (state.restTimer.label + ' 计时完成！');
        state.restTimer = null;
        beep(980, 150, 2);
        vibrate([180, 90, 180]);
        showToast(finishedMsg);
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
    renderRestDock();
  }

  function skipRestTimer() {
    clearInterval(state.restInterval);
    state.restInterval = null;
    state.restTimer = null;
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
          '<div class="rest-title-sub">' + esc(r.label) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="rest-controls">' +
        '<button type="button" class="rest-btn" data-act="rest-adj" data-delta="-15">-15s</button>' +
        '<button type="button" class="rest-btn" data-act="rest-adj" data-delta="15">+15s</button>' +
        '<button type="button" class="rest-btn" data-act="toggle-mute">' + (state.muted ? '静音' : '提示音') + '</button>' +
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
      var isMatch = btn.getAttribute('data-nav-tab') === state.tab;
      btn.classList.toggle('active', isMatch);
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

    if (inWorkout) {
      renderWorkoutView(app);
    } else if (state.tab === 'library') {
      renderLibraryView(app);
    } else if (state.tab === 'history') {
      renderHistoryView(app);
    } else {
      renderHomeView(app);
    }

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
        '<p class="hero-sub">完整收录 6 大分化与热身拉伸、91 项标准动作要领、组间倒计时及本地训练日志。零广告弹窗，数据全存本机。</p>' +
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
        if (plan.isMobilityPlan) {
          exTotal += (d.warmups || []).length + (d.stretches || []).length;
        } else {
          exTotal += getEffectiveExercises(plan.id, d).length;
        }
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
      return (
        '<div class="mobility-item' + (isDone ? ' done' : '') + '">' +
          '<button type="button" class="check-circle" aria-label="标记完成 ' + esc(item.name) + '" data-act="toggle-mobility" data-kind="' + kind + '" data-idx="' + idx + '">' +
            (isDone ? '✓' : '') +
          '</button>' +
          '<div class="mobility-thumb" data-act="open-guide" data-name="' + esc(item.name) + '" title="看真人演示">' +
            renderThumbHtml(item.name, guide, 32) +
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
    var hasCustom = !!state.customDays[sessionKey(plan.id, dayObj.day)];

    var html = '';
    // 顶部返回与总计时胶囊
    html +=
      '<div class="workout-header">' +
        '<button type="button" class="back-btn" data-act="go-home">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>' +
          '<span>全部计划</span>' +
        '</button>' +
        '<div class="timer-capsule">' +
          '<span id="workoutClockReadout" class="timer-readout tabular">' + formatSec(draft.elapsedSec || 0) + '</span>' +
          '<button type="button" id="workoutTimerPlayBtn" class="timer-play-btn" data-act="toggle-clock"></button>' +
        '</div>' +
      '</div>';

    // 当前分化与标题
    html +=
      '<div class="workout-title-block">' +
        '<div class="workout-plan-name">' + esc(plan.name) + ' · ' + esc(plan.badge) + '</div>' +
        '<h1 class="workout-day-heading">DAY ' + dayObj.day + ' · ' + esc(dayObj.title) + '</h1>' +
      '</div>';

    // 训练日切换网格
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

    // 今日进度条
    html +=
      '<div class="progress-card">' +
        '<div class="progress-row">' +
          '<span class="progress-label">今日完成进度</span>' +
          '<div class="progress-nums">' +
            '<span class="progress-count tabular">' + prog.done + ' / ' + prog.total + (plan.isMobilityPlan ? ' 项' : ' 组') + '</span>' +
            '<span class="progress-pct tabular">' + prog.pct + '%</span>' +
          '</div>' +
        '</div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + prog.pct + '%"></div></div>' +
      '</div>';

    // 热身激活面板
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

    // 正式动作清单（纯热身拉伸板块不渲染空列表）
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
        var thumbSide = chooseThumbSide(guide);
        var restSec = Number(ex.restSec) || 90;

        html +=
          '<article class="exercise-card' + (isAllDone ? ' all-done' : '') + '">' +
            '<div class="ex-card-top">' +
              '<div class="ex-index-group">' +
                '<span class="ex-index-tag tabular">动作 ' + (exIdx + 1) + '</span>' +
                '<span class="ex-set-progress tabular">' + doneSets + '/' + totalSets + ' 组</span>' +
              '</div>' +
              '<div class="ex-card-ops">' +
                '<button type="button" class="mini-pill-btn" data-act="open-guide" data-name="' + esc(ex.name) + '">看示范</button>' +
                '<button type="button" class="mini-pill-btn" data-act="open-replace" data-idx="' + exIdx + '">更换</button>' +
                (state.editMode
                  ? '<button type="button" class="mini-pill-btn" data-act="move-ex" data-idx="' + exIdx + '" data-dir="-1">上移</button>' +
                    '<button type="button" class="mini-pill-btn" data-act="move-ex" data-idx="' + exIdx + '" data-dir="1">下移</button>' +
                    '<button type="button" class="mini-pill-btn" style="color:var(--danger)" data-act="remove-ex" data-idx="' + exIdx + '">移除</button>'
                  : '') +
              '</div>' +
            '</div>' +
            '<div class="ex-main-row">' +
              '<div class="ex-thumb" data-act="open-guide" data-name="' + esc(ex.name) + '" title="查看真人动作演示与要领">' +
                renderThumbHtml(ex.name, guide, 44) +
              '</div>' +
              '<div class="ex-meta">' +
                '<h3 class="ex-name" data-act="open-guide" data-name="' + esc(ex.name) + '">' + esc(ex.name) + '</h3>' +
                (ex.enName || guide.en ? '<div class="ex-en">' + esc(ex.enName || guide.en) + '</div>' : '') +
                '<div class="ex-tags">' +
                  '<span class="tag-chip">' + esc(ex.part || guide.part || '综合') + '</span>' +
                  (guide.equipment ? '<span class="tag-chip">' + esc(guide.equipment) + '</span>' : '') +
                  (ex.rpe ? '<span class="tag-chip accent">' + esc(ex.rpe) + '</span>' : '') +
                  '<span class="tag-chip tabular">休 ' + restSec + 's</span>' +
                  (prevRec && prevRec.weight ? '<span class="tag-chip prev tabular">上次 ' + esc(prevRec.weight) + ' ' + state.unit + '</span>' : '') +
                '</div>' +
                (ex.note ? '<div class="ex-note">' + esc(ex.note) + '</div>' : '') +
              '</div>' +
            '</div>' +
            '<div class="sets-grid">';

        for (var setIdx = 0; setIdx < totalSets; setIdx++) {
          var rec = getSetRecord(draft, exIdx, setIdx, ex.name);
          var label = (ex.setLabels && ex.setLabels[setIdx]) ? ex.setLabels[setIdx] : (ex.reps || '12 次');
          html +=
            '<div class="set-box' + (rec.done ? ' done' : '') + '">' +
              '<div class="set-row-top">' +
                '<span class="set-num-pill tabular">' + (setIdx + 1) + '</span>' +
                '<span class="set-target-text" title="' + esc(label) + '">' + esc(label) + '</span>' +
                '<button type="button" class="set-check-btn" data-act="toggle-set" data-ex="' + exIdx + '" data-set="' + setIdx + '">' +
                  (rec.done ? '✓' : '打卡') +
                '</button>' +
              '</div>' +
              '<div class="set-row-inputs">' +
                '<label class="weight-input-wrap">' +
                  '<input class="weight-input tabular" type="number" step="0.5" min="0" inputmode="decimal" placeholder="重量" value="' + esc(rec.weight) + '" data-act="set-weight" data-ex="' + exIdx + '" data-set="' + setIdx + '">' +
                  '<span class="weight-unit">' + state.unit + '</span>' +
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

        html += '</div></article>';
      });
      html += '</div>';
    }

    // 练后拉伸面板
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

    // 底部行动条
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
        '<p class="hero-sub">支持按中英文名、肌群或器械秒搜，点击任意卡片查看发力肌群图解、呼吸节奏与避坑要点。</p>' +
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
        var side = chooseThumbSide(g);
        var catText = g.category === 'warmup' ? '热身' : (g.category === 'stretch' ? '拉伸' : '力量');
        html +=
          '<button type="button" class="lib-card" data-act="open-guide" data-name="' + esc(name) + '">' +
            '<div class="ex-thumb">' + renderThumbHtml(name, g, 42) + '</div>' +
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

  // ==================== 4. 训练记录页 ====================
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

    // 构建近 12 周（84 天）热力图
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    var dayOfWeek = (today.getDay() + 6) % 7; // 周一 = 0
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
        '<h1 class="hero-title">训练记录与本地档案</h1>' +
        '<p class="hero-sub">所有训练数据保存在当前浏览器本机，建议偶尔导出 JSON 备份防清缓存丢失。</p>' +
      '</section>';

    html +=
      '<div class="stats-grid">' +
        '<div class="stat-card"><div class="stat-val tabular">' + totalSessions + '</div><div class="stat-label">累计打卡次数</div></div>' +
        '<div class="stat-card"><div class="stat-val tabular">' + totalSets + '</div><div class="stat-label">累计完成组数</div></div>' +
        '<div class="stat-card"><div class="stat-val tabular">' + Math.round(totalSec / 60) + 'm</div><div class="stat-label">累计训练时长</div></div>' +
        '<div class="stat-card"><div class="stat-val tabular">' + Math.round(totalVolume) + '</div><div class="stat-label">总训练量 (' + state.unit + ')</div></div>' +
      '</div>';

    html +=
      '<div class="heatmap-card">' +
        '<div class="mobility-head">' +
          '<h2 class="mobility-title">近 12 周训练热力图</h2>' +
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
        html +=
          '<div class="history-item">' +
            '<div>' +
              '<div style="font-weight:800;font-size:15px">' + esc(h.planName) + ' · DAY ' + h.day + ' ' + esc(h.title) + '</div>' +
              '<div style="font-size:12px;color:var(--ink-muted);margin-top:4px" class="tabular">' +
                esc(h.date) + ' · 时长 ' + formatSec(h.durationSec) + ' · ' + h.completedSets + '/' + h.totalSets + ' 组' +
                (h.volume ? ' · 总容量 ' + Math.round(h.volume) + ' ' + state.unit : '') +
              '</div>' +
            '</div>' +
            '<div style="display:flex;gap:6px">' +
              '<button type="button" class="btn-soft" data-act="copy-report" data-id="' + esc(h.id) + '">复制战报</button>' +
              '<button type="button" class="btn-danger-soft" data-act="del-history" data-id="' + esc(h.id) + '">删除</button>' +
            '</div>' +
          '</div>';
      });
      html += '</div>';
    }

    root.innerHTML = html;
  }

  // ==================== 5. 抽屉与模态框 ====================
  function renderModals() {
    var root = document.getElementById('modalRoot');
    if (!root) return;

    if (state.sheetExercise) {
      var name = state.sheetExercise;
      var g = GUIDE[name] || {
        en: '',
        part: '综合',
        equipment: '常规',
        primary: [],
        secondary: [],
        steps: ['保持核心稳定与控制节奏，按计划组数完成。'],
        breath: '发力呼气，还原吸气',
        mistake: '避免盲目追求大重量而破坏动作标准。'
      };
      var prev = state.lastWeights[name];
      var primLabels = (g.primary || []).map(function (m) { return MUSCLE_LABELS[m] || m; }).join('、') || '综合肌群';
      var secLabels = (g.secondary || []).map(function (m) { return MUSCLE_LABELS[m] || m; }).join('、') || '无';
      var biliUrl = 'https://search.bilibili.com/all?keyword=' + encodeURIComponent(name + ' 标准动作 教学');
      var dyUrl = 'https://www.douyin.com/search/' + encodeURIComponent(name + ' 教学');
      var media = getMediaInfo(name);

      var demoBlockHtml = '';
      if (media) {
        demoBlockHtml =
          '<div class="demo-player">' +
            '<div id="demoStage" class="demo-stage' + (state.demoSideBySide ? ' side-by-side' : '') + '">' +
              '<div class="demo-frame-wrap' + (state.demoFrame === 0 ? ' active' : '') + '" data-frame-idx="0">' +
                '<img class="demo-frame-img" src="' + esc(media.frames[0]) + '" data-cdn-src="' + esc(media.cdn[0]) + '" alt="' + esc(name) + ' 起始姿态">' +
              '</div>' +
              '<div class="demo-frame-wrap' + (state.demoFrame === 1 ? ' active' : '') + '" data-frame-idx="1">' +
                '<img class="demo-frame-img" src="' + esc(media.frames[1]) + '" data-cdn-src="' + esc(media.cdn[1]) + '" alt="' + esc(name) + ' 顶峰姿态">' +
              '</div>' +
              '<span id="demoFrameLabel" class="demo-badge">' +
                (state.demoSideBySide ? '起始姿态 vs 发力顶峰' : (state.demoFrame === 0 ? '1/2 起始姿态' : '2/2 发力顶峰')) +
              '</span>' +
              (media.approx ? '<span class="demo-badge right">近似姿态参考</span>' : '') +
            '</div>' +
            '<div class="demo-controls">' +
              '<div class="demo-ctrl-group">' +
                '<button type="button" id="demoPlayBtn" class="demo-ctrl-btn active" data-act="demo-toggle">' + (state.demoPlaying ? '暂停演示' : '播放演示') + '</button>' +
                '<button type="button" class="demo-ctrl-btn" data-act="demo-jump" data-frame="0">起始</button>' +
                '<button type="button" class="demo-ctrl-btn" data-act="demo-jump" data-frame="1">顶峰</button>' +
              '</div>' +
              '<div class="demo-ctrl-group">' +
                '<button type="button" class="demo-ctrl-btn' + (state.demoSpeedMs === 1400 ? ' active' : '') + '" data-act="demo-speed" data-ms="1400">慢</button>' +
                '<button type="button" class="demo-ctrl-btn' + (state.demoSpeedMs === 900 ? ' active' : '') + '" data-act="demo-speed" data-ms="900">中</button>' +
                '<button type="button" class="demo-ctrl-btn' + (state.demoSpeedMs === 550 ? ' active' : '') + '" data-act="demo-speed" data-ms="550">快</button>' +
                '<button type="button" id="demoSbsBtn" class="demo-ctrl-btn' + (state.demoSideBySide ? ' active' : '') + '" data-act="demo-sbs">双图并排</button>' +
              '</div>' +
            '</div>' +
          '</div>';
      }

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
                  (prev && prev.weight ? '<span class="tag-chip prev tabular">最近记录：' + esc(prev.weight) + ' ' + state.unit + '</span>' : '') +
                '</div>' +
              '</div>' +
              '<button type="button" class="sheet-close" aria-label="关闭" data-act="close-modal">×</button>' +
            '</div>' +
            demoBlockHtml +
            '<div class="anatomy-pair">' +
              '<div class="anatomy-side">' + renderSingleSideSvg('front', g.primary, g.secondary, 78) + '<span>正面肌群</span></div>' +
              '<div class="anatomy-side">' + renderSingleSideSvg('back', g.primary, g.secondary, 78) + '<span>背面肌群</span></div>' +
            '</div>' +
            '<div class="guide-block">' +
              '<h4>标准动作要领</h4>' +
              '<ol class="guide-steps">' + (g.steps || []).map(function (st) { return '<li>' + esc(st) + '</li>'; }).join('') + '</ol>' +
            '</div>' +
            '<div class="guide-callout breath"><strong>呼吸配合：</strong>' + esc(g.breath) + '</div>' +
            '<div class="guide-callout mistake"><strong>常见误区：</strong>' + esc(g.mistake) + '</div>' +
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

    if (state.pickerMode) {
      var strengthNames = Object.keys(GUIDE).filter(function (k) { return GUIDE[k].category === 'strength'; });
      var title = state.pickerMode.type === 'replace' ? '更换当前动作' : '添加动作到今天清单';
      root.innerHTML =
        '<div class="modal-backdrop" data-act="close-backdrop">' +
          '<div class="sheet-panel">' +
            '<div class="sheet-head">' +
              '<h2 style="margin:0;font-size:18px;font-weight:900">' + title + '</h2>' +
              '<button type="button" class="sheet-close" data-act="close-modal">×</button>' +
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
              '<button type="button" class="sheet-close" data-act="close-modal">×</button>' +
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

    if (state.finishModalData) {
      var fd = state.finishModalData;
      root.innerHTML =
        '<div class="modal-backdrop" data-act="close-backdrop">' +
          '<div class="sheet-panel">' +
            '<div class="sheet-head">' +
              '<h2 style="margin:0;font-size:20px;font-weight:900">训练已完成并存档</h2>' +
              '<button type="button" class="sheet-close" data-act="close-modal">×</button>' +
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

  // ==================== 业务操作逻辑 ====================
  function ensureCustomList(plan, dayObj) {
    var key = sessionKey(plan.id, dayObj.day);
    if (!state.customDays[key]) {
      state.customDays[key] = cloneDeep(dayObj.exercises || []);
    }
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
        lines.push((idx + 1) + '. ' + ex.name + '（' + ex.doneSets + '/' + ex.totalSets + ' 组' + (ex.maxWeight ? '，最高 ' + ex.maxWeight + state.unit : '') + '）');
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
      navigator.clipboard.writeText(text).then(function () {
        showToast('战报已复制到剪贴板');
      }).catch(function () {
        showToast('复制失败，请手动查看');
      });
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
    if (act === 'open-plan') {
      var pid = target.getAttribute('data-plan');
      var dnum = Number(target.getAttribute('data-day')) || 0;
      openPlan(pid, dnum);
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
    if (act === 'toggle-set') {
      var exIdx = Number(target.getAttribute('data-ex'));
      var setIdx = Number(target.getAttribute('data-set'));
      var plan = getPlanById(state.activePlanId);
      var dayObj = getDayData(plan, state.activeDayNum);
      var exercises = getEffectiveExercises(plan.id, dayObj);
      var ex = exercises[exIdx];
      if (!ex) return;

      var draft = getDraft(plan.id, dayObj.day);
      var rec = getSetRecord(draft, exIdx, setIdx, ex.name);
      rec.done = !rec.done;
      draft.updatedAt = Date.now();
      if (rec.done && rec.weight !== '') {
        state.lastWeights[ex.name] = { weight: rec.weight, date: todayStr() };
        storeSet('lastWeights', state.lastWeights);
      }
      saveDrafts();
      startWorkoutTimer();

      if (rec.done) {
        vibrate(35);
        startRestTimer(Number(ex.restSec) || 90, ex.name + ' · 第 ' + (setIdx + 1) + ' 组后休息');
      }
      render();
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
      startRestTimer(Number(target.getAttribute('data-sec')) || 5, '组内微歇', { isMicro: true });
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
      state.sheetExercise = target.getAttribute('data-name');
      state.demoPlaying = true;
      state.demoFrame = 0;
      state.demoSideBySide = false;
      renderModals();
      return;
    }
    if (act === 'demo-toggle') {
      state.demoSideBySide = false;
      state.demoPlaying = !state.demoPlaying;
      syncDemoDom();
      startDemoLoopIfNeeded();
      return;
    }
    if (act === 'demo-jump') {
      state.demoSideBySide = false;
      state.demoPlaying = false;
      state.demoFrame = Number(target.getAttribute('data-frame')) ? 1 : 0;
      stopDemoLoop();
      syncDemoDom();
      return;
    }
    if (act === 'demo-speed') {
      state.demoSpeedMs = Number(target.getAttribute('data-ms')) || 900;
      state.demoSideBySide = false;
      state.demoPlaying = true;
      syncDemoDom();
      startDemoLoopIfNeeded();
      return;
    }
    if (act === 'demo-sbs') {
      state.demoSideBySide = !state.demoSideBySide;
      if (state.demoSideBySide) {
        state.demoPlaying = false;
        stopDemoLoop();
      } else {
        state.demoPlaying = true;
        startDemoLoopIfNeeded();
      }
      syncDemoDom();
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
      var dir = Number(target.getAttribute('data-dir'));
      var p1 = getPlanById(state.activePlanId);
      var d1 = getDayData(p1, state.activeDayNum);
      var list1 = ensureCustomList(p1, d1);
      var targetIdx = mIdx + dir;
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
          order: old.order,
          name: chosenName,
          enName: g.en || '',
          part: g.part || old.part,
          note: '已替换为自定义动作',
          sets: old.sets || 4,
          reps: old.reps || '12 次',
          restSec: old.restSec || 90
        };
      } else {
        list3.push({
          order: list3.length + 1,
          name: chosenName,
          enName: g.en || '',
          part: g.part || '综合',
          note: '手动新增动作',
          sets: 4,
          reps: '12 次',
          restSec: 90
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
        if (setsVal >= 1 && setsVal <= 10) {
          item.sets = setsVal;
          item.setLabels = null;
        }
      });
      storeSet('customDays', state.customDays);
      state.batchModalOpen = false;
      renderModals();
      render();
      showToast('已批量应用参数');
      return;
    }
    if (act === 'reset-day') {
      var key = sessionKey(state.activePlanId, state.activeDayNum);
      delete state.drafts[key];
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
      if (!p5.isMobilityPlan) {
        var exs5 = getEffectiveExercises(p5.id, d5);
        exs5.forEach(function (ex, ei) {
          var cnt = Number(ex.sets) || 1;
          var doneCnt = 0;
          var maxW = 0;
          var repsNum = parseInt(String(ex.reps || '12').match(/\d+/) ? String(ex.reps).match(/\d+/)[0] : '12', 10) || 12;
          for (var si = 0; si < cnt; si++) {
            var r = dr5.sets[ei] && dr5.sets[ei][si];
            if (r && r.done) {
              doneCnt++;
              var w = parseFloat(r.weight);
              if (!isNaN(w) && w > 0) {
                if (w > maxW) maxW = w;
                volume += w * repsNum;
              }
            }
          }
          if (doneCnt > 0) {
            snap.push({ name: ex.name, doneSets: doneCnt, totalSets: cnt, maxWeight: maxW });
          }
        });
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
      if (nextInput) {
        nextInput.focus();
        nextInput.setSelectionRange(caretPos, caretPos);
      }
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
    if (t.getAttribute('data-act') === 'set-weight') {
      var exIdx = Number(t.getAttribute('data-ex'));
      var setIdx = Number(t.getAttribute('data-set'));
      var plan = getPlanById(state.activePlanId);
      var dayObj = getDayData(plan, state.activeDayNum);
      var exercises = getEffectiveExercises(plan.id, dayObj);
      var ex = exercises[exIdx];
      if (!ex) return;
      var draft = getDraft(plan.id, dayObj.day);
      var rec = getSetRecord(draft, exIdx, setIdx, ex.name);
      rec.weight = t.value;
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
          if (Array.isArray(parsed.history)) {
            state.history = parsed.history;
            storeSet('history', state.history);
          }
          if (parsed.lastWeights && typeof parsed.lastWeights === 'object') {
            state.lastWeights = parsed.lastWeights;
            storeSet('lastWeights', state.lastWeights);
          }
          if (parsed.customDays && typeof parsed.customDays === 'object') {
            state.customDays = parsed.customDays;
            storeSet('customDays', state.customDays);
          }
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
    if (!state.sheetExercise || !state.demoPlaying || state.demoSideBySide) return;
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
    if (!stage) return;
    stage.classList.toggle('side-by-side', !!state.demoSideBySide);
    stage.querySelectorAll('.demo-frame-wrap').forEach(function (el) {
      var fi = Number(el.getAttribute('data-frame-idx'));
      el.classList.toggle('active', fi === state.demoFrame);
    });
    var lbl = document.getElementById('demoFrameLabel');
    if (lbl) {
      lbl.textContent = state.demoSideBySide
        ? '起始姿态 vs 发力顶峰'
        : (state.demoFrame === 0 ? '1/2 起始姿态' : '2/2 发力顶峰');
    }
    var playBtn = document.getElementById('demoPlayBtn');
    if (playBtn) {
      playBtn.textContent = state.demoPlaying ? '暂停演示' : '播放演示';
      playBtn.classList.toggle('active', !!state.demoPlaying);
    }
    var sbsBtn = document.getElementById('demoSbsBtn');
    if (sbsBtn) sbsBtn.classList.toggle('active', !!state.demoSideBySide);
    document.querySelectorAll('[data-act="demo-speed"]').forEach(function (b) {
      b.classList.toggle('active', !state.demoSideBySide && Number(b.getAttribute('data-ms')) === state.demoSpeedMs);
    });
  }

  function closeAllModals() {
    stopDemoLoop();
    state.sheetExercise = null;
    state.pickerMode = null;
    state.batchModalOpen = false;
    state.finishModalData = null;
    renderModals();
  }

  // 图片加载容错（捕获阶段）：本地路径不可用时自动切 GitHub CDN，再失败回退内置 SVG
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

  // ESC 键快捷关闭弹窗
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && (state.sheetExercise || state.pickerMode || state.batchModalOpen || state.finishModalData)) {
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
              keys.filter(function (k) { return k !== 'growfit-media-v1'; }).map(function (k) { return caches.delete(k); })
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
