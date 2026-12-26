import { EMPTY_PREDICTION, normalizeMembers, renderAvatarHtml } from '../data/familyData.js';
import { formatRoundId } from '../data/circuitsData.js';
import { calculateRaceScores, calculateSeasonStandings } from '../engine/scoringEngine.js';
import { runMonteCarloSimulation } from '../engine/monteCarlo.js';
import { pickRandomField, fillRandomPrediction } from '../engine/randomPicker.js';
import {
  evaluatePredictionWindow,
  buildAutoFilledPredictions,
  formatCountdown,
  LOCK_GRACE_MINUTES
} from '../engine/raceWindow.js';
import { fetchOfficialRaceResults } from '../services/f1ApiService.js';
import { storageService } from '../services/storageService.js';

let liveWindowTimer = null;
export function clearPredictWindowTimer() {
  if (liveWindowTimer) {
    clearInterval(liveWindowTimer);
    liveWindowTimer = null;
  }
}

function buildDriverOptions(drivers, selected, excludeIds = []) {
  const exclude = new Set(excludeIds.filter(Boolean));
  const opts = [`<option value="">-- 請選擇車手 --</option>`];
  for (const d of drivers) {
    const disabled = exclude.has(d.id) && d.id !== selected ? 'disabled' : '';
    const sel = d.id === selected ? 'selected' : '';
    opts.push(
      `<option value="${d.id}" ${sel} ${disabled}>#${d.number} ${d.code} · ${d.name}${disabled ? ' (已選)' : ''}</option>`
    );
  }
  return opts.join('');
}

function buildTeamOptions(teams, selected) {
  const opts = [`<option value="">-- 請選擇車隊 --</option>`];
  for (const t of teams) {
    opts.push(`<option value="${t.id}" ${t.id === selected ? 'selected' : ''}>${t.name}</option>`);
  }
  return opts.join('');
}

function buildNumberOptions(max, selected, unit) {
  const opts = [`<option value="">-- 請選擇 --</option>`];
  for (let i = 0; i <= max; i++) {
    const sel = selected !== '' && selected !== null && selected !== undefined && Number(selected) === i ? 'selected' : '';
    opts.push(`<option value="${i}" ${sel}>${i} ${unit}</option>`);
  }
  return opts.join('');
}

function formatTaiwanTime(isoStr) {
  try {
    const d = new Date(isoStr);
    return d.toLocaleString('zh-TW', {
      timeZone: 'Asia/Taipei',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  } catch {
    return isoStr;
  }
}

// 暫存各分站尚未結算的賽果草稿，避免切換欄位時遺失
const actualDraftByRound = {};

export function renderPredictView(container, snapshot, { selectedRound, onSelectRound, onSettledNavigate, showToast }) {
  clearPredictWindowTimer();

  const { state } = snapshot;
  const circuits = state.meta.circuits || [];
  const drivers = state.meta.drivers || [];
  const teams = state.meta.teams || [];
  const races = state.races || {};

  // 預設鎖定下一場 upcoming 分站
  const defaultCircuit =
    circuits.find((c) => {
      const r = races[formatRoundId(c.round)];
      return !r || r.status === 'upcoming';
    }) || circuits[0];

  const activeRound = selectedRound || defaultCircuit?.round || 1;
  const circuit = circuits.find((c) => c.round === activeRound) || circuits[0];
  const roundId = formatRoundId(circuit.round);
  const raceDoc = races[roundId] || {
    roundNumber: circuit.round,
    status: 'upcoming',
    actuals: null,
    predictions: {}
  };

  const isCompleted = raceDoc.status === 'completed';
  const nowMs = Date.now();
  const windowState = evaluatePredictionWindow(circuit, raceDoc, nowMs);

  // 若已過「正賽起跑 + 5 分鐘」自動鎖定且未手動解鎖，立即檢查並自動幫忘記填寫的成員隨機補單
  if (windowState.phase === 'auto_locked') {
    const autoCheck = buildAutoFilledPredictions(raceDoc.predictions || {}, drivers, teams);
    if (autoCheck.changed) {
      storageService.applyAutoLockPredictions(activeRound, autoCheck.nextPredictions).then(() => {
        if (autoCheck.filledMembers.length > 0) {
          showToast(`⏰ 已過起跑 +${LOCK_GRACE_MINUTES} 分鐘自動鎖單！系統已自動隨機幫 ${autoCheck.filledMembers.length} 位未填完的成員補單。`);
        }
      }).catch((err) => console.warn('自動鎖單寫入失敗:', err));
    }
  }

  // 若正處於開放預測中，每 15 秒檢查一次是否到達「起跑 +5 分鐘」自動鎖單時刻
  if (windowState.phase === 'open') {
    liveWindowTimer = setInterval(() => {
      if (Date.now() >= windowState.lockAtMs) {
        clearPredictWindowTimer();
        renderPredictView(container, snapshot, { selectedRound: activeRound, onSelectRound, onSettledNavigate, showToast });
      }
    }, 15000);
  }
  const raceScores = isCompleted && raceDoc.actuals ? calculateRaceScores(raceDoc.predictions || {}, raceDoc.actuals) : null;

  // 賽果草稿初始化
  if (!actualDraftByRound[activeRound] || isCompleted) {
    actualDraftByRound[activeRound] = raceDoc.actuals
      ? JSON.parse(JSON.stringify(raceDoc.actuals))
      : {
          p1: '', p2: '', p3: '', p8: '', p9: '', p10: '', p11: '', p12: '',
          biggestMovers: [], topTeam: '', fl: '', dnfs: [], firstDnfs: [], sc: 0, dnfTotal: 0
        };
  }
  const actualDraft = actualDraftByRound[activeRound];

  const roundOptionsHtml = circuits
    .map((c) => {
      const r = races[formatRoundId(c.round)];
      const badge = r?.status === 'completed' ? '✅ 已結算' : r?.status === 'canceled' ? '⛔ 取消' : '🏁 未開賽';
      return `<option value="${c.round}" ${c.round === activeRound ? 'selected' : ''}>R${String(c.round).padStart(2, '0')} ${c.flag} ${c.name} (${badge})</option>`;
    })
    .join('');

  const members = normalizeMembers(state.meta.members);
  const memberById = Object.fromEntries(members.map((m) => [m.id, m]));

  const memberCardsHtml = members.map((member) => {
    const pred = { ...EMPTY_PREDICTION, ...(raceDoc.predictions?.[member.id] || {}) };
    const isLocked = isCompleted || !windowState.isEditable || Boolean(pred.locked);
    const disabledAttr = isLocked ? 'disabled' : '';
    const scoreObj = raceScores ? raceScores[member.id] : null;
    const editorShort = pred.updatedBy ? String(pred.updatedBy).split('@')[0] : '';
    const isAutoFilled = Boolean(pred.autoFilled);

    const fieldRow = (key, label, controlHtml) => `
      <div class="flex items-center gap-1.5">
        <div class="flex-1 min-w-0">
          <label class="block text-[11px] font-bold text-gray-500 mb-0.5">${label}</label>
          ${controlHtml}
        </div>
        ${
          !isLocked
            ? `<button type="button" data-action="roll-field" data-member="${member.id}" data-field="${key}"
                class="mt-4 shrink-0 w-9 h-9 rounded-lg bg-gray-100 hover:bg-red-50 hover:text-red-600 active:scale-95 transition flex items-center justify-center text-base border border-gray-200"
                title="防呆隨機抽此欄">🎲</button>`
            : ''
        }
      </div>
    `;

    const selectCls = `w-full text-sm font-bold rounded-lg border border-gray-300 bg-white px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:bg-gray-100 disabled:text-gray-500`;

    // 已結算明細清單
    let breakdownHtml = '';
    if (scoreObj) {
      const rows = Object.values(scoreObj.items)
        .filter((item) => item.key !== 'podiumBonus' || item.totalPoints > 0)
        .map((item) => {
          const ptsCls = item.totalPoints > 0 ? 'text-emerald-700 font-black' : 'text-gray-400 font-bold';
          return `
            <div class="flex items-center justify-between text-xs py-1 border-b border-gray-100 last:border-0">
              <span class="text-gray-700 font-bold">${item.label}</span>
              <div class="text-right">
                <span class="text-[11px] text-gray-500 mr-1.5">${item.note}</span>
                <span class="${ptsCls}">+${item.totalPoints}</span>
              </div>
            </div>
          `;
        })
        .join('');

      breakdownHtml = `
        <div class="mt-4 pt-3 border-t-2 border-dashed border-gray-200 bg-gray-50 -mx-4 -mb-4 px-4 py-3 rounded-b-2xl">
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-black text-gray-700">📊 本站得分明細</span>
            <span class="font-f1 text-xl text-red-600">+${scoreObj.total} PTS</span>
          </div>
          <div class="space-y-0.5">${rows}</div>
        </div>
      `;
    }

    return `
      <div class="bg-white rounded-2xl p-4 shadow-sm border ${isLocked ? 'border-gray-300 bg-gray-50/40' : 'border-gray-200'}">
        <div class="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-gray-100">
          <div class="flex items-center gap-2.5 min-w-0">
            ${renderAvatarHtml(member, 'sm')}
            <div class="min-w-0">
              <div class="font-black text-base text-gray-900 flex flex-wrap items-center gap-1.5">
                <span class="truncate">${member.nickname}</span>
                ${isLocked ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 text-white font-bold">🔒 已鎖單</span>' : '<span class="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 font-bold">✏️ 填寫中</span>'}
                ${isAutoFilled ? '<span class="text-[10px] px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 font-black">🤖 逾時自動補單</span>' : ''}
              </div>
              ${editorShort ? `<div class="text-[10px] font-bold text-gray-400 mt-0.5">✍️ ${editorShort === '系統逾時自動補單' ? '逾時未填 · 由系統自動隨機補單' : `已由 ${editorShort} 代填／更新`}</div>` : ''}
            </div>
          </div>

          ${
            !isCompleted && windowState.isEditable
              ? `<div class="flex items-center gap-1.5">
                  ${
                    !isLocked
                      ? `<button type="button" data-action="fill-empty" data-member="${member.id}" class="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 active:scale-95 transition" title="一鍵隨機填滿空白欄位">🎲 填滿</button>
                         <button type="button" data-action="fill-all" data-member="${member.id}" class="text-xs font-bold px-2 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 active:scale-95 transition" title="全部重新隨機抽取">重抽</button>`
                      : ''
                  }
                  <button type="button" data-action="toggle-lock" data-member="${member.id}" class="text-xs font-black px-2.5 py-1.5 rounded-lg ${isLocked ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' : 'bg-gray-900 text-white hover:bg-black'} active:scale-95 transition">
                    ${isLocked ? '🔓 解鎖' : '🔒 鎖單'}
                  </button>
                </div>`
              : ''
          }
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          ${fieldRow('p1', '🥇 P1 冠軍 (+10 / 頒獎台+3)', `<select data-pred-member="${member.id}" data-pred-field="p1" class="${selectCls}" ${disabledAttr}>${buildDriverOptions(drivers, pred.p1, [pred.p2, pred.p3])}</select>`)}
          ${fieldRow('p2', '🥈 P2 亞軍 (+10 / 頒獎台+3)', `<select data-pred-member="${member.id}" data-pred-field="p2" class="${selectCls}" ${disabledAttr}>${buildDriverOptions(drivers, pred.p2, [pred.p1, pred.p3])}</select>`)}
          ${fieldRow('p3', '🥉 P3 季軍 (+10 / 頒獎台+3)', `<select data-pred-member="${member.id}" data-pred-field="p3" class="${selectCls}" ${disabledAttr}>${buildDriverOptions(drivers, pred.p3, [pred.p1, pred.p2])}</select>`)}
          ${fieldRow('p10', '🎯 第十名 P10 (+15 / ±1:+8 / ±2:+4)', `<select data-pred-member="${member.id}" data-pred-field="p10" class="${selectCls}" ${disabledAttr}>${buildDriverOptions(drivers, pred.p10)}</select>`)}
          ${fieldRow('mover', '🚀 最大進步獎 (+10)', `<select data-pred-member="${member.id}" data-pred-field="mover" class="${selectCls}" ${disabledAttr}>${buildDriverOptions(drivers, pred.mover)}</select>`)}
          ${fieldRow('topTeam', '🏭 單站最高積分車隊 (+10)', `<select data-pred-member="${member.id}" data-pred-field="topTeam" class="${selectCls}" ${disabledAttr}>${buildTeamOptions(teams, pred.topTeam)}</select>`)}
          ${fieldRow('fl', '⏱️ 最快單圈 FL (+5 / 大滿貫條件)', `<select data-pred-member="${member.id}" data-pred-field="fl" class="${selectCls}" ${disabledAttr}>${buildDriverOptions(drivers, pred.fl)}</select>`)}
          ${fieldRow('dnf1', '💥 退賽／首位退賽 (+5 / 首退+10)', `<select data-pred-member="${member.id}" data-pred-field="dnf1" class="${selectCls}" ${disabledAttr}>${buildDriverOptions(drivers, pred.dnf1)}</select>`)}
          ${fieldRow('sc', '🚑 實體安全車次數 (+10，不含VSC)', `<select data-pred-member="${member.id}" data-pred-field="sc" class="${selectCls}" ${disabledAttr}>${buildNumberOptions(6, pred.sc, '次')}</select>`)}
          ${fieldRow('dnfTotal', '❌ 退賽總數 (+10 / ±1:+3)', `<select data-pred-member="${member.id}" data-pred-field="dnfTotal" class="${selectCls}" ${disabledAttr}>${buildNumberOptions(12, pred.dnfTotal, '台')}</select>`)}
        </div>

        ${breakdownHtml}
      </div>
    `;
  }).join('');

  const multiDriverChips = (listKey, selectedIds, label, hint) => {
    const set = new Set(selectedIds || []);
    const chips = drivers
      .map((d) => {
        const active = set.has(d.id);
        return `
          <button type="button" data-actual-chip="${listKey}" data-driver="${d.id}" ${isCompleted ? 'disabled' : ''}
            class="text-[11px] font-bold px-2 py-1 rounded-md border transition ${
              active
                ? 'bg-red-600 text-white border-red-600 shadow-sm'
                : 'bg-white text-gray-600 border-gray-300 hover:border-red-400'
            } disabled:opacity-60">
            ${d.code} ${d.name}
          </button>`;
      })
      .join('');
    return `
      <div class="sm:col-span-2 lg:col-span-3">
        <div class="text-xs font-black text-gray-700 mb-1">${label} <span class="font-normal text-gray-400">${hint}</span></div>
        <div class="flex flex-wrap gap-1.5 p-2.5 rounded-xl bg-gray-50 border border-gray-200 max-h-32 overflow-y-auto">
          ${chips}
        </div>
      </div>
    `;
  };

  const actualSelectCls = `w-full text-sm font-bold rounded-lg border border-gray-300 bg-white px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:bg-gray-100 disabled:text-gray-500`;

  // 建立預測開放時間與因雨延賽手動解鎖橫幅
  const openTimeStr = formatTaiwanTime(windowState.openAt.toISOString());
  const lockTimeStr = formatTaiwanTime(windowState.lockAt.toISOString());
  let windowBannerHtml = '';

  if (!isCompleted) {
    if (windowState.phase === 'open') {
      windowBannerHtml = `
        <section class="rounded-2xl p-4 bg-emerald-50 border-2 border-emerald-400 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <div class="text-xs sm:text-sm font-bold text-emerald-900">
            <div class="font-black text-emerald-700">🟢 賽事週末預測開放中（剩餘 ${formatCountdown(windowState.lockAtMs - nowMs)} 鎖單）</div>
            <div class="text-xs text-emerald-800/90 mt-0.5">
              自動鎖單時間：<strong>${lockTimeStr}</strong>（正賽起跑 +${LOCK_GRACE_MINUTES} 分鐘緩衝；逾時未填將由電腦自動隨機補單）
            </div>
          </div>
        </section>
      `;
    } else if (windowState.phase === 'not_open_yet') {
      windowBannerHtml = `
        <section class="rounded-2xl p-4 bg-amber-50 border-2 border-amber-300 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div class="text-xs sm:text-sm font-bold text-amber-950">
            <div class="font-black text-amber-800">⏳ 尚未到賽事週末開放時間（還剩 ${formatCountdown(windowState.openAtMs - nowMs)}）</div>
            <div class="text-xs text-amber-800/90 mt-0.5">
              開放時間：<strong>${openTimeStr}</strong>（週五 00:00）｜自動鎖單：<strong>${lockTimeStr}</strong>（起跑 +${LOCK_GRACE_MINUTES} 分鐘）
            </div>
          </div>
          <button type="button" id="btn-manual-unlock" class="shrink-0 bg-gray-900 hover:bg-black text-white text-xs font-black px-3.5 py-2.5 rounded-xl active:scale-95 transition">
            🔓 手動提前開放填寫
          </button>
        </section>
      `;
    } else if (windowState.phase === 'auto_locked') {
      windowBannerHtml = `
        <section class="rounded-2xl p-4 bg-red-50 border-2 border-red-400 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div class="text-xs sm:text-sm font-bold text-red-950">
            <div class="font-black text-red-700">🔒 已於 ${lockTimeStr}（起跑 +${LOCK_GRACE_MINUTES} 分鐘）自動鎖單</div>
            <div class="text-xs text-red-800/90 mt-0.5">
              忘記填寫的成員已由電腦自動隨機補齊預測。若遇因雨延賽或紅旗重賽，可點擊右側按鈕臨時解鎖。
            </div>
          </div>
          <button type="button" id="btn-manual-unlock" class="shrink-0 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black px-3.5 py-2.5 rounded-xl shadow active:scale-95 transition">
            🌧️ 因雨延賽／手動解鎖
          </button>
        </section>
      `;
    } else if (windowState.phase === 'manual_unlocked') {
      windowBannerHtml = `
        <section class="rounded-2xl p-4 bg-blue-50 border-2 border-blue-400 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div class="text-xs sm:text-sm font-bold text-blue-950">
            <div class="font-black text-blue-700">🌧️ 目前為「手動臨時解鎖」狀態（因雨延賽／提前開放）</div>
            <div class="text-xs text-blue-800/90 mt-0.5">
              所有成員皆可自由修改預測；確認開跑或填寫完畢後，可隨時點擊右側恢復自動時間鎖定。
            </div>
          </div>
          <button type="button" id="btn-restore-auto-lock" class="shrink-0 bg-gray-900 hover:bg-black text-white text-xs font-black px-3.5 py-2.5 rounded-xl active:scale-95 transition">
            🔒 恢復自動鎖定
          </button>
        </section>
      `;
    }
  }

  container.innerHTML = `
    <div class="space-y-5">
      <!-- 分站切換列 -->
      <section class="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div class="flex-1">
          <label class="block text-[11px] font-black uppercase tracking-wider text-red-600 mb-1">選擇分站 GRAND PRIX</label>
          <select id="round-selector" class="w-full text-base font-black rounded-xl border-2 border-gray-900 px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-red-600">
            ${roundOptionsHtml}
          </select>
        </div>
        <div class="sm:text-right text-xs text-gray-500 font-bold">
          <div>${circuit.circuitName}</div>
          <div class="text-gray-800 mt-0.5">🇹🇼 ${formatTaiwanTime(circuit.raceDateTaipei)}</div>
        </div>
      </section>

      ${windowBannerHtml}

      <!-- 2027 計分規則速查摺疊 -->
      <details class="bg-gray-900 text-gray-200 rounded-2xl px-4 py-3 text-xs">
        <summary class="font-black text-white cursor-pointer select-none flex items-center justify-between">
          <span>📋 2027 全新計分規則速查（含靶心制、大滿貫、🦄 獨中獎）</span>
          <span class="text-red-400">展開/收合</span>
        </summary>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 pt-3 border-t border-gray-700 leading-relaxed">
          <div>• <strong>P1/P2/P3</strong>：精準 +10；有上頒獎台 +3</div>
          <div>• <strong>頒獎台全中 / 大滿貫</strong>：P1-P3全中 +15；同時中 FL 升級大滿貫 +30（不疊加）</div>
          <div>• <strong>P10 靶心制</strong>：P10 +15；P9/P11 +8；P8/P12 +4</div>
          <div>• <strong>最大進步獎</strong>：grid - position 最多者 +10（並列皆中，Pit起跑視同末位）</div>
          <div>• <strong>最高積分車隊</strong>：正賽兩車總分最高 +10（同分比單車最高名次）</div>
          <div>• <strong>最快單圈 FL</strong>：+5 · <strong>實體 SC</strong>：精準 +10（不含 VSC）</div>
          <div>• <strong>退賽 / 首退</strong>：任一退賽 +5；首位退賽再 +5（第1圈連環撞皆算首退）</div>
          <div>• <strong>退賽總數</strong>：精準 +10；誤差 ±1 台 +3 · <strong>🦄 Solo Bonus</strong>：全家族僅1人精準命中額外 +3</div>
        </div>
      </details>

      <!-- 4 位家族成員預測卡片 -->
      <section class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        ${memberCardsHtml}
      </section>

      <!-- 賽後自動帶入官方賽果與結算區 -->
      <section class="bg-white rounded-2xl p-5 shadow-md border-2 ${isCompleted ? 'border-emerald-500' : 'border-gray-900'}">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 mb-4 border-b border-gray-200">
          <div>
            <h3 class="font-f1 text-xl text-gray-900">⚡ 官方賽果與結算區</h3>
            <p class="text-xs text-gray-500 font-bold mt-0.5">
              ${isCompleted ? '本站已結算鎖定。若 FIA 賽後判罰異動，可點擊右側按鈕解除鎖定修改並重算全季總分。' : '支援一鍵串接 Jolpica F1 API + OpenF1 實體安全車，帶入後皆可人工微調確認再結算。'}
            </p>
          </div>
          <div class="flex flex-wrap gap-2">
            ${
              !isCompleted
                ? `<button type="button" id="btn-fetch-api" class="bg-gray-900 hover:bg-black text-white text-xs sm:text-sm font-black px-4 py-2.5 rounded-xl active:scale-95 transition flex items-center gap-1.5">
                    ⚡ 一鍵自動帶入官方賽果
                  </button>`
                : `<button type="button" id="btn-unlock-race" class="bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm font-black px-4 py-2.5 rounded-xl active:scale-95 transition">
                    🔓 解除鎖定並修改賽果
                  </button>`
            }
          </div>
        </div>

        <div id="api-status-banner" class="hidden mb-4 p-3 rounded-xl text-xs font-bold"></div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div>
            <label class="block text-xs font-bold text-gray-600 mb-1">🥇 實際 P1</label>
            <select data-actual-field="p1" class="${actualSelectCls}" ${isCompleted ? 'disabled' : ''}>${buildDriverOptions(drivers, actualDraft.p1)}</select>
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-600 mb-1">🥈 實際 P2</label>
            <select data-actual-field="p2" class="${actualSelectCls}" ${isCompleted ? 'disabled' : ''}>${buildDriverOptions(drivers, actualDraft.p2)}</select>
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-600 mb-1">🥉 實際 P3</label>
            <select data-actual-field="p3" class="${actualSelectCls}" ${isCompleted ? 'disabled' : ''}>${buildDriverOptions(drivers, actualDraft.p3)}</select>
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-600 mb-1">🎯 實際 P10 (正中 +15)</label>
            <select data-actual-field="p10" class="${actualSelectCls}" ${isCompleted ? 'disabled' : ''}>${buildDriverOptions(drivers, actualDraft.p10)}</select>
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-600 mb-1">P9 (擦邊 +8)</label>
            <select data-actual-field="p9" class="${actualSelectCls}" ${isCompleted ? 'disabled' : ''}>${buildDriverOptions(drivers, actualDraft.p9)}</select>
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-600 mb-1">P11 (擦邊 +8)</label>
            <select data-actual-field="p11" class="${actualSelectCls}" ${isCompleted ? 'disabled' : ''}>${buildDriverOptions(drivers, actualDraft.p11)}</select>
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-600 mb-1">P8 (外圈 +4)</label>
            <select data-actual-field="p8" class="${actualSelectCls}" ${isCompleted ? 'disabled' : ''}>${buildDriverOptions(drivers, actualDraft.p8)}</select>
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-600 mb-1">P12 (外圈 +4)</label>
            <select data-actual-field="p12" class="${actualSelectCls}" ${isCompleted ? 'disabled' : ''}>${buildDriverOptions(drivers, actualDraft.p12)}</select>
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-600 mb-1">⏱️ 最快單圈 (FL)</label>
            <select data-actual-field="fl" class="${actualSelectCls}" ${isCompleted ? 'disabled' : ''}>${buildDriverOptions(drivers, actualDraft.fl)}</select>
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-600 mb-1">🏭 最高積分車隊</label>
            <select data-actual-field="topTeam" class="${actualSelectCls}" ${isCompleted ? 'disabled' : ''}>${buildTeamOptions(teams, actualDraft.topTeam)}</select>
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-600 mb-1">🚑 實體安全車次數 (不含 VSC)</label>
            <select data-actual-field="sc" class="${actualSelectCls}" ${isCompleted ? 'disabled' : ''}>${buildNumberOptions(8, actualDraft.sc, '次')}</select>
          </div>
          <div>
            <label class="block text-xs font-bold text-gray-600 mb-1">❌ 退賽總數 (DNF Total)</label>
            <select data-actual-field="dnfTotal" class="${actualSelectCls}" ${isCompleted ? 'disabled' : ''}>${buildNumberOptions(22, actualDraft.dnfTotal, '台')}</select>
          </div>

          ${multiDriverChips('biggestMovers', actualDraft.biggestMovers, '🚀 最大進步獎車手', '（可複選並列超車王）')}
          ${multiDriverChips('firstDnfs', actualDraft.firstDnfs, '💥 首位退賽車手', '（第 1 圈連環撞可複選多位）')}
          ${multiDriverChips('dnfs', actualDraft.dnfs, '📋 本站所有退賽車手名單', '（勾選即符合 +5 退賽分）')}
        </div>

        ${
          !isCompleted
            ? `<div class="mt-5 pt-4 border-t border-gray-200 flex justify-end">
                <button type="button" id="btn-settle-race" class="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white font-black text-base px-6 py-3 rounded-xl shadow-lg active:scale-95 transition">
                  🚀 結算本站成績並更新排行榜
                </button>
              </div>`
            : ''
        }
      </section>
    </div>
  `;

  // 1. 分站切換事件 & 因雨延賽手動解鎖 / 恢復自動鎖定
  container.querySelector('#round-selector')?.addEventListener('change', (e) => {
    onSelectRound(Number(e.target.value));
  });

  container.querySelector('#btn-manual-unlock')?.addEventListener('click', async () => {
    try {
      await storageService.setRaceManualOverride(activeRound, 'unlocked');
      showToast('🌧️ 已手動臨時解鎖本站預測！所有成員現在皆可填寫或修改。');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  container.querySelector('#btn-restore-auto-lock')?.addEventListener('click', async () => {
    try {
      await storageService.setRaceManualOverride(activeRound, 'none');
      showToast('🔒 已恢復自動時間鎖定規則！');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // 2. 預測下拉變更自動存檔
  container.querySelectorAll('[data-pred-member]').forEach((el) => {
    el.addEventListener('change', async (e) => {
      const memberId = e.target.dataset.predMember;
      const field = e.target.dataset.predField;
      const val = field === 'sc' || field === 'dnfTotal' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value;
      const current = { ...EMPTY_PREDICTION, ...(raceDoc.predictions?.[memberId] || {}) };
      current[field] = val;
      try {
        await storageService.savePrediction(activeRound, memberId, current);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });

  // 3. 隨機抽取 / 一鍵填滿 / 鎖單切換
  container.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const action = btn.dataset.action;
      const memberId = btn.dataset.member;
      const current = { ...EMPTY_PREDICTION, ...(raceDoc.predictions?.[memberId] || {}) };

      if (action === 'roll-field') {
        const field = btn.dataset.field;
        current[field] = pickRandomField(field, current, drivers, teams);
        await storageService.savePrediction(activeRound, memberId, current);
      } else if (action === 'fill-empty') {
        const next = fillRandomPrediction(current, drivers, teams, 'empty');
        await storageService.savePrediction(activeRound, memberId, next);
        showToast(`🎲 已幫「${memberById[memberId]?.nickname || memberId}」隨機填滿空白欄位！`);
      } else if (action === 'fill-all') {
        const next = fillRandomPrediction(current, drivers, teams, 'all');
        await storageService.savePrediction(activeRound, memberId, next);
        showToast(`🎲 已幫「${memberById[memberId]?.nickname || memberId}」全部重新隨機抽取！`);
      } else if (action === 'toggle-lock') {
        current.locked = !current.locked;
        await storageService.savePrediction(activeRound, memberId, current);
        const nick = memberById[memberId]?.nickname || memberId;
        showToast(current.locked ? `🔒 已鎖定「${nick}」的預測單` : `🔓 已解除「${nick}」的預測單鎖定`);
      }
    });
  });

  // 4. 賽果下拉與複選 Chip 更新草稿
  container.querySelectorAll('[data-actual-field]').forEach((el) => {
    el.addEventListener('change', (e) => {
      const field = e.target.dataset.actualField;
      actualDraft[field] =
        field === 'sc' || field === 'dnfTotal' ? (e.target.value === '' ? 0 : Number(e.target.value)) : e.target.value;
    });
  });

  container.querySelectorAll('[data-actual-chip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const listKey = btn.dataset.actualChip;
      const driverId = btn.dataset.driver;
      const arr = Array.isArray(actualDraft[listKey]) ? [...actualDraft[listKey]] : [];
      const idx = arr.indexOf(driverId);
      if (idx >= 0) {
        arr.splice(idx, 1);
      } else {
        arr.push(driverId);
      }
      actualDraft[listKey] = arr;
      if (listKey === 'firstDnfs' && idx < 0 && !actualDraft.dnfs.includes(driverId)) {
        actualDraft.dnfs = [...(actualDraft.dnfs || []), driverId];
      }
      if (listKey === 'dnfs') {
        actualDraft.dnfTotal = arr.length;
      }
      // 重繪以反映勾選狀態
      renderPredictView(container, snapshot, { selectedRound: activeRound, onSelectRound, onSettledNavigate, showToast });
    });
  });

  // 5. 一鍵自動帶入官方賽果 (Jolpica + OpenF1)
  container.querySelector('#btn-fetch-api')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const banner = container.querySelector('#api-status-banner');
    btn.disabled = true;
    btn.textContent = '⏳ 正在連線 Jolpica & OpenF1...';

    const res = await fetchOfficialRaceResults(state.meta.season || 2027, activeRound, circuit, drivers, teams);
    btn.disabled = false;
    btn.textContent = '⚡ 一鍵自動帶入官方賽果';

    if (res.ok && res.actuals) {
      actualDraftByRound[activeRound] = res.actuals;
      renderPredictView(container, snapshot, { selectedRound: activeRound, onSelectRound, onSettledNavigate, showToast });
      showToast(res.warnings.length ? `已帶入賽果（提示：${res.warnings[0]}）` : `✅ ${res.sourceInfo}`);
    } else if (banner) {
      banner.className = 'mb-4 p-3 rounded-xl text-xs font-bold bg-amber-50 border border-amber-300 text-amber-900';
      banner.textContent = `⚠️ ${res.warnings.join(' ')}`;
      banner.classList.remove('hidden');
    }
  });

  // 6. 結算本站成績
  container.querySelector('#btn-settle-race')?.addEventListener('click', async () => {
    if (!actualDraft.p1 || !actualDraft.p2 || !actualDraft.p3) {
      showToast('請至少先填入實際 P1、P2、P3 完賽車手再進行結算！', 'error');
      return;
    }

    // 結算前先計算並保存當前排名與蒙地卡羅奪冠機率，作為 rankHistory 升降動畫依據
    const preStandings = calculateSeasonStandings(races);
    const remainingBefore = circuits.filter((c) => {
      const r = races[formatRoundId(c.round)];
      return !r || r.status === 'upcoming';
    }).length;
    const preSim = runMonteCarloSimulation(preStandings.standings, remainingBefore, 5000);
    const preRanks = {};
    for (const s of preStandings.standings) preRanks[s.memberId] = s.rank;

    const preRankHistory = {
      updatedAt: new Date().toISOString(),
      lastSettledRound: activeRound,
      ranks: preRanks,
      probabilities: preSim.probabilities
    };

    try {
      await storageService.settleRace(activeRound, { ...actualDraft }, preRankHistory);
      showToast(`🏁 R${activeRound} ${circuit.name} 結算完成！正在前往排行榜...`);
      onSettledNavigate();
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // 7. 解除鎖定並修改賽果（因應 FIA 賽後判罰）
  container.querySelector('#btn-unlock-race')?.addEventListener('click', async () => {
    try {
      await storageService.unlockRaceForEdit(activeRound);
      showToast(`🔓 已解鎖 R${activeRound}，修改賽果後重新結算將自動重算全季總分！`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  });
}
