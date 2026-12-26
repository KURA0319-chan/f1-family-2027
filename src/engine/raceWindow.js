import { EMPTY_PREDICTION, MEMBER_IDS } from '../data/familyData.js';
import { fillRandomPrediction } from '../engine/randomPicker.js';

export const LOCK_GRACE_MINUTES = 5;
const PREDICTION_FIELDS = ['p1', 'p2', 'p3', 'p10', 'mover', 'topTeam', 'fl', 'dnf1', 'sc', 'dnfTotal'];

/**
 * 計算該賽事週末的「開放預測時間」：該場賽事當週週五 00:00 (台灣時間 +08:00)
 * 以及「自動鎖單時間」：正賽起跑時間 + 5 分鐘緩衝
 */
export function getRaceWindowTimes(raceDateTaipei) {
  const raceStart = new Date(raceDateTaipei);
  const raceStartMs = raceStart.getTime();
  const lockAtMs = raceStartMs + LOCK_GRACE_MINUTES * 60 * 1000;

  // 換算成台灣當地日期（UTC+8），找出該賽事週末對應的週五 00:00+08:00
  const taipeiOffsetMs = 8 * 60 * 60 * 1000;
  const taipeiDate = new Date(raceStartMs + taipeiOffsetMs);
  const dow = taipeiDate.getUTCDay(); // 0=Sun, 1=Mon, ..., 5=Fri, 6=Sat
  // 週日(0)往回推2天、週一凌晨場(1)往回推3天、週六(6)往回推1天、週五(5)推0天
  const daysBackToFriday = (dow - 5 + 7) % 7;

  const fridayUtcMs =
    Date.UTC(
      taipeiDate.getUTCFullYear(),
      taipeiDate.getUTCMonth(),
      taipeiDate.getUTCDate() - daysBackToFriday,
      0,
      0,
      0
    ) - taipeiOffsetMs;

  return {
    openAtMs: fridayUtcMs,
    raceStartMs,
    lockAtMs,
    openAt: new Date(fridayUtcMs),
    raceStart,
    lockAt: new Date(lockAtMs)
  };
}

/**
 * 判斷某分站目前的預測開放／鎖定狀態
 * @returns {{ phase: 'completed' | 'manual_unlocked' | 'not_open_yet' | 'open' | 'auto_locked', isEditable: boolean, openAt: Date, raceStart: Date, lockAt: Date, manualOverride: string }}
 */
export function evaluatePredictionWindow(circuit, raceDoc, nowMs = Date.now()) {
  const times = getRaceWindowTimes(circuit.raceDateTaipei);
  const status = raceDoc?.status || 'upcoming';
  const manualOverride = raceDoc?.manualOverride || 'none';

  if (status === 'completed') {
    return { phase: 'completed', isEditable: false, manualOverride, ...times };
  }

  if (manualOverride === 'unlocked') {
    return { phase: 'manual_unlocked', isEditable: true, manualOverride, ...times };
  }

  if (nowMs < times.openAtMs) {
    return { phase: 'not_open_yet', isEditable: false, manualOverride, ...times };
  }

  if (nowMs >= times.lockAtMs) {
    return { phase: 'auto_locked', isEditable: false, manualOverride, ...times };
  }

  return { phase: 'open', isEditable: true, manualOverride, ...times };
}

export function hasMissingPredictionFields(pred = {}) {
  return PREDICTION_FIELDS.some((f) => {
    const v = pred[f];
    return v === '' || v === undefined || v === null;
  });
}

/**
 * 起跑 +5 分鐘自動鎖定後，檢查是否有成員忘記填寫（或未填完）；
 * 若有，使用防呆加權隨機選擇器自動幫他補齊空白欄位並標記 autoFilled: true, locked: true。
 */
export function buildAutoFilledPredictions(currentPredictions = {}, drivers = [], teams = [], rng = Math.random) {
  let changed = false;
  const filledMembers = [];
  const nextPredictions = {};

  for (const id of MEMBER_IDS) {
    const existing = { ...EMPTY_PREDICTION, ...(currentPredictions[id] || {}) };
    if (hasMissingPredictionFields(existing)) {
      const filled = fillRandomPrediction(existing, drivers, teams, 'empty', rng);
      nextPredictions[id] = {
        ...filled,
        locked: true,
        autoFilled: true,
        updatedBy: existing.updatedBy || '系統逾時自動補單'
      };
      changed = true;
      filledMembers.push(id);
    } else if (!existing.locked) {
      nextPredictions[id] = {
        ...existing,
        locked: true
      };
      changed = true;
    } else {
      nextPredictions[id] = existing;
    }
  }

  return { changed, filledMembers, nextPredictions };
}

export function formatCountdown(ms) {
  if (ms <= 0) return '0 分鐘';
  const totalMinutes = Math.floor(ms / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `${days} 天 ${hours} 小時 ${minutes} 分`;
  if (hours > 0) return `${hours} 小時 ${minutes} 分`;
  return `${Math.max(1, minutes)} 分鐘`;
}
