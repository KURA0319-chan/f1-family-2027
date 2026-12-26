// 沒想法救星：防呆加權隨機選擇器
// - P1/P2/P3 互不重複
// - 隨機抽取 P10 或 DNF1 時，自動排除已選的 P1、P2、P3 車手
// - SC 次數 (85% 落於 0~2 次) 與 退賽總數 (80% 落於 1~4 台) 採真實機率權重

const SC_WEIGHTS = [
  { value: 0, weight: 25 },
  { value: 1, weight: 35 },
  { value: 2, weight: 25 }, // 累計 85% 落於 0~2 次
  { value: 3, weight: 10 },
  { value: 4, weight: 4 },
  { value: 5, weight: 1 }
];

const DNF_TOTAL_WEIGHTS = [
  { value: 0, weight: 7 },
  { value: 1, weight: 18 },
  { value: 2, weight: 26 },
  { value: 3, weight: 22 },
  { value: 4, weight: 14 }, // 1~4 台合計 80%
  { value: 5, weight: 7 },
  { value: 6, weight: 4 },
  { value: 7, weight: 2 }
];

function pickWeighted(items, rng = Math.random) {
  const total = items.reduce((s, item) => s + item.weight, 0);
  let r = rng() * total;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item.value;
  }
  return items[0].value;
}

function pickWeightedDriver(drivers, excludeSet, tierWeights, rng = Math.random) {
  const candidates = drivers.filter((d) => !excludeSet.has(d.id));
  if (!candidates.length) return drivers[0]?.id || '';
  const weighted = candidates.map((d) => ({
    value: d.id,
    weight: tierWeights[d.tier || 2] || 10
  }));
  return pickWeighted(weighted, rng);
}

export function pickWeightedSc(rng = Math.random) {
  return pickWeighted(SC_WEIGHTS, rng);
}

export function pickWeightedDnfTotal(rng = Math.random) {
  return pickWeighted(DNF_TOTAL_WEIGHTS, rng);
}

export function pickRandomField(field, currentPred = {}, drivers = [], teams = [], rng = Math.random) {
  const p1 = currentPred.p1 || '';
  const p2 = currentPred.p2 || '';
  const p3 = currentPred.p3 || '';

  switch (field) {
    case 'p1':
      return pickWeightedDriver(drivers, new Set([p2, p3].filter(Boolean)), { 1: 70, 2: 24, 3: 6 }, rng);
    case 'p2':
      return pickWeightedDriver(drivers, new Set([p1, p3].filter(Boolean)), { 1: 65, 2: 28, 3: 7 }, rng);
    case 'p3':
      return pickWeightedDriver(drivers, new Set([p1, p2].filter(Boolean)), { 1: 58, 2: 32, 3: 10 }, rng);
    case 'p10':
      return pickWeightedDriver(
        drivers,
        new Set([p1, p2, p3].filter(Boolean)),
        { 1: 12, 2: 58, 3: 30 },
        rng
      );
    case 'dnf1':
      return pickWeightedDriver(
        drivers,
        new Set([p1, p2, p3].filter(Boolean)),
        { 1: 15, 2: 35, 3: 50 },
        rng
      );
    case 'mover':
      return pickWeightedDriver(drivers, new Set(), { 1: 25, 2: 45, 3: 30 }, rng);
    case 'fl':
      return pickWeightedDriver(drivers, new Set(), { 1: 72, 2: 22, 3: 6 }, rng);
    case 'topTeam': {
      if (!teams.length) return '';
      const weightedTeams = teams.map((t, idx) => ({
        value: t.id,
        weight: idx < 4 ? 22 : idx < 7 ? 3 : 1
      }));
      return pickWeighted(weightedTeams, rng);
    }
    case 'sc':
      return pickWeightedSc(rng);
    case 'dnfTotal':
      return pickWeightedDnfTotal(rng);
    default:
      return '';
  }
}

/**
 * 一鍵隨機填滿（mode: 'empty' 僅填剩餘空白 | 'all' 全部重抽）
 */
export function fillRandomPrediction(currentPred = {}, drivers = [], teams = [], mode = 'empty', rng = Math.random) {
  const next = { ...currentPred };
  const orderedFields = ['p1', 'p2', 'p3', 'p10', 'mover', 'topTeam', 'fl', 'dnf1', 'sc', 'dnfTotal'];

  if (mode === 'all') {
    for (const f of orderedFields) next[f] = '';
  }

  for (const field of orderedFields) {
    const isEmpty = next[field] === '' || next[field] === undefined || next[field] === null;
    if (mode === 'all' || isEmpty) {
      next[field] = pickRandomField(field, next, drivers, teams, rng);
    }
  }

  return next;
}
