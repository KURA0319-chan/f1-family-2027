import { MEMBER_IDS } from '../data/familyData.js';

export const SCORING_CONSTANTS = {
  PODIUM_EXACT: 10,
  PODIUM_WRONG_POS: 3,
  PODIUM_SWEEP_BONUS: 15,
  GRAND_SLAM_BONUS: 30,
  P10_EXACT: 15,
  P10_ADJACENT_1: 8,
  P10_ADJACENT_2: 4,
  BIGGEST_MOVER: 10,
  TOP_TEAM: 10,
  FASTEST_LAP: 5,
  DNF_ANY: 5,
  DNF_FIRST_EXTRA: 5,
  SC_EXACT: 10,
  DNF_TOTAL_EXACT: 10,
  DNF_TOTAL_OFF_BY_ONE: 3,
  SOLO_BONUS: 3,
  THEORETICAL_MAX_PER_RACE: 150
};

export const SOLO_ELIGIBLE_KEYS = [
  'p1',
  'p2',
  'p3',
  'p10',
  'mover',
  'topTeam',
  'fl',
  'dnf1',
  'sc',
  'dnfTotal'
];

export const ITEM_LABELS = {
  p1: '🥇 P1 冠軍',
  p2: '🥈 P2 亞軍',
  p3: '🥉 P3 季軍',
  podiumBonus: '👑 頒獎台／大滿貫獎勵',
  p10: '🎯 P10 第十名',
  mover: '🚀 最大進步獎',
  topTeam: '🏭 最高積分車隊',
  fl: '⏱️ 最快單圈',
  dnf1: '💥 退賽／首位退賽',
  sc: '🚑 實體安全車次數',
  dnfTotal: '❌ 退賽總數'
};

/**
 * 標準化賽果物件：支援直接提供 finishOrder 陣列或獨立 p1..p12 欄位
 */
export function normalizeActuals(actuals = {}) {
  const order = Array.isArray(actuals.finishOrder) ? actuals.finishOrder : [];
  const getPos = (idx, fallbackKey) => {
    if (actuals[fallbackKey]) return actuals[fallbackKey];
    return order[idx] || '';
  };

  const p1 = getPos(0, 'p1');
  const p2 = getPos(1, 'p2');
  const p3 = getPos(2, 'p3');
  const p8 = getPos(7, 'p8');
  const p9 = getPos(8, 'p9');
  const p10 = getPos(9, 'p10');
  const p11 = getPos(10, 'p11');
  const p12 = getPos(11, 'p12');

  const biggestMovers = Array.isArray(actuals.biggestMovers)
    ? actuals.biggestMovers.filter(Boolean)
    : actuals.mover
      ? [actuals.mover]
      : [];

  const dnfs = Array.isArray(actuals.dnfs) ? actuals.dnfs.filter(Boolean) : [];
  const firstDnfs = Array.isArray(actuals.firstDnfs)
    ? actuals.firstDnfs.filter(Boolean)
    : actuals.dnf1
      ? [actuals.dnf1]
      : [];

  // 確保所有 firstDnfs 也在 dnfs 名單中
  const allDnfsSet = new Set([...dnfs, ...firstDnfs]);

  return {
    p1,
    p2,
    p3,
    p8,
    p9,
    p10,
    p11,
    p12,
    finishOrder: order,
    biggestMovers,
    topTeam: actuals.topTeam || '',
    fl: actuals.fl || '',
    dnfs: Array.from(allDnfsSet),
    firstDnfs,
    sc: actuals.sc !== '' && actuals.sc !== undefined && actuals.sc !== null ? Number(actuals.sc) : null,
    dnfTotal:
      actuals.dnfTotal !== '' && actuals.dnfTotal !== undefined && actuals.dnfTotal !== null
        ? Number(actuals.dnfTotal)
        : allDnfsSet.size
  };
}

/**
 * 從原始正賽名次資料計算最大進步獎（支援並列與維修區起跑視為最後起跑順位）
 * @param {Array<{driverId: string, grid: number, position: number, pitLaneStart?: boolean, finished?: boolean}>} results
 */
export function computeBiggestMoversFromResults(results = []) {
  if (!results.length) return [];
  const totalStarters = results.length;
  let maxGain = -Infinity;
  const gains = [];

  for (const r of results) {
    if (r.finished === false) continue;
    const effectiveGrid = r.pitLaneStart || !r.grid || Number(r.grid) <= 0 ? totalStarters : Number(r.grid);
    const finishPos = Number(r.position);
    if (!Number.isFinite(finishPos) || finishPos <= 0) continue;
    const gain = effectiveGrid - finishPos;
    gains.push({ driverId: r.driverId, gain });
    if (gain > maxGain) {
      maxGain = gain;
    }
  }

  if (maxGain === -Infinity) return [];
  return gains.filter((g) => g.gain === maxGain).map((g) => g.driverId);
}

/**
 * 從正賽成績計算單站最高積分車隊（僅計正賽，同分以單車最高完賽名次判定）
 * @param {Array<{teamId: string, points: number, position: number}>} results
 */
export function computeTopTeamFromResults(results = []) {
  if (!results.length) return '';
  const teamMap = new Map();

  for (const r of results) {
    if (!r.teamId) continue;
    const existing = teamMap.get(r.teamId) || { points: 0, bestPos: Infinity };
    existing.points += Number(r.points) || 0;
    const pos = Number(r.position);
    if (Number.isFinite(pos) && pos > 0 && pos < existing.bestPos) {
      existing.bestPos = pos;
    }
    teamMap.set(r.teamId, existing);
  }

  let winner = '';
  let bestPoints = -1;
  let bestSinglePos = Infinity;

  for (const [teamId, stats] of teamMap.entries()) {
    if (
      stats.points > bestPoints ||
      (stats.points === bestPoints && stats.bestPos < bestSinglePos)
    ) {
      bestPoints = stats.points;
      bestSinglePos = stats.bestPos;
      winner = teamId;
    }
  }

  return winner;
}

/**
 * 從正賽成績判定退賽車手與首位退賽候選（若第 1 圈多車連環撞同時退賽，所有同圈退賽者皆為首位退賽）
 * @param {Array<{driverId: string, laps: number, finished: boolean, dnfOrder?: number}>} results
 */
export function computeDnfSummaryFromResults(results = []) {
  const dnfList = results.filter((r) => r.finished === false);
  const dnfs = dnfList.map((r) => r.driverId);
  if (!dnfList.length) {
    return { dnfs: [], firstDnfs: [], dnfTotal: 0 };
  }

  const minLaps = Math.min(...dnfList.map((r) => Number(r.laps ?? 0)));
  // 第 1 圈（laps === 0 或 1 且皆為最低圈數）連環撞或同最低完賽圈數者皆視為首位退賽候選
  const earliest = dnfList.filter((r) => Number(r.laps ?? 0) === minLaps);

  // 若非第 1 圈（minLaps > 1）且有明確 dnfOrder，則取 dnfOrder 最小者；否則所有同圈者皆算
  let firstDnfs;
  if (minLaps <= 1) {
    firstDnfs = earliest.map((r) => r.driverId);
  } else {
    const hasOrder = earliest.every((r) => typeof r.dnfOrder === 'number');
    if (hasOrder) {
      const minOrder = Math.min(...earliest.map((r) => r.dnfOrder));
      firstDnfs = earliest.filter((r) => r.dnfOrder === minOrder).map((r) => r.driverId);
    } else {
      firstDnfs = earliest.map((r) => r.driverId);
    }
  }

  return {
    dnfs,
    firstDnfs,
    dnfTotal: dnfs.length
  };
}

/**
 * 計算單一分站全家族 4 位成員的得分與逐項明細（含 Solo Bonus 獨中獎）
 * @param {Object} predictions - { dad: {...}, mom: {...}, bro: {...}, lilbro: {...} }
 * @param {Object} rawActuals - 該站官方賽果
 * @param {string[]} memberIds
 */
export function calculateRaceScores(predictions = {}, rawActuals = {}, memberIds = MEMBER_IDS) {
  const actual = normalizeActuals(rawActuals);
  const podiumSet = new Set([actual.p1, actual.p2, actual.p3].filter(Boolean));
  const moverSet = new Set(actual.biggestMovers);
  const dnfSet = new Set(actual.dnfs);
  const firstDnfSet = new Set(actual.firstDnfs);

  // 第一階段：計算每位成員的基礎分與各項目是否「精準命中」
  const memberResults = {};
  const exactHitTrackers = {};
  for (const key of SOLO_ELIGIBLE_KEYS) {
    exactHitTrackers[key] = [];
  }

  for (const memberId of memberIds) {
    const pred = predictions?.[memberId] || {};
    const items = {};

    // 1. P1, P2, P3
    for (const posKey of ['p1', 'p2', 'p3']) {
      const pick = pred[posKey] || '';
      let basePoints = 0;
      let isExact = false;
      let note = '未命中';

      if (pick && actual[posKey] && pick === actual[posKey]) {
        basePoints = SCORING_CONSTANTS.PODIUM_EXACT;
        isExact = true;
        note = '精準命中 (+10)';
      } else if (pick && podiumSet.has(pick)) {
        basePoints = SCORING_CONSTANTS.PODIUM_WRONG_POS;
        note = '登上頒獎台 (+3)';
      }

      items[posKey] = {
        key: posKey,
        label: ITEM_LABELS[posKey],
        pick,
        basePoints,
        soloPoints: 0,
        totalPoints: basePoints,
        isExact,
        isSolo: false,
        note
      };
      if (isExact) exactHitTrackers[posKey].push(memberId);
    }

    // 2. P10 靶心制
    {
      const pick = pred.p10 || '';
      let basePoints = 0;
      let isExact = false;
      let note = '未命中';

      if (pick && actual.p10 && pick === actual.p10) {
        basePoints = SCORING_CONSTANTS.P10_EXACT;
        isExact = true;
        note = '正中紅心 P10 (+15)';
      } else if (pick && ((actual.p9 && pick === actual.p9) || (actual.p11 && pick === actual.p11))) {
        basePoints = SCORING_CONSTANTS.P10_ADJACENT_1;
        note = pick === actual.p9 ? '擦邊 P9 (+8)' : '擦邊 P11 (+8)';
      } else if (pick && ((actual.p8 && pick === actual.p8) || (actual.p12 && pick === actual.p12))) {
        basePoints = SCORING_CONSTANTS.P10_ADJACENT_2;
        note = pick === actual.p8 ? '外圈 P8 (+4)' : '外圈 P12 (+4)';
      }

      items.p10 = {
        key: 'p10',
        label: ITEM_LABELS.p10,
        pick,
        basePoints,
        soloPoints: 0,
        totalPoints: basePoints,
        isExact,
        isSolo: false,
        note
      };
      if (isExact) exactHitTrackers.p10.push(memberId);
    }

    // 3. 最大進步獎 (Biggest Mover)
    {
      const pick = pred.mover || '';
      const isExact = Boolean(pick && moverSet.has(pick));
      const basePoints = isExact ? SCORING_CONSTANTS.BIGGEST_MOVER : 0;
      items.mover = {
        key: 'mover',
        label: ITEM_LABELS.mover,
        pick,
        basePoints,
        soloPoints: 0,
        totalPoints: basePoints,
        isExact,
        isSolo: false,
        note: isExact ? '命中超車王 (+10)' : '未命中'
      };
      if (isExact) exactHitTrackers.mover.push(memberId);
    }

    // 4. 單站最高積分車隊
    {
      const pick = pred.topTeam || '';
      const isExact = Boolean(pick && actual.topTeam && pick === actual.topTeam);
      const basePoints = isExact ? SCORING_CONSTANTS.TOP_TEAM : 0;
      items.topTeam = {
        key: 'topTeam',
        label: ITEM_LABELS.topTeam,
        pick,
        basePoints,
        soloPoints: 0,
        totalPoints: basePoints,
        isExact,
        isSolo: false,
        note: isExact ? '命中最高分車隊 (+10)' : '未命中'
      };
      if (isExact) exactHitTrackers.topTeam.push(memberId);
    }

    // 5. 最快單圈 (FL)
    {
      const pick = pred.fl || '';
      const isExact = Boolean(pick && actual.fl && pick === actual.fl);
      const basePoints = isExact ? SCORING_CONSTANTS.FASTEST_LAP : 0;
      items.fl = {
        key: 'fl',
        label: ITEM_LABELS.fl,
        pick,
        basePoints,
        soloPoints: 0,
        totalPoints: basePoints,
        isExact,
        isSolo: false,
        note: isExact ? '命中紫圈 (+5)' : '未命中'
      };
      if (isExact) exactHitTrackers.fl.push(memberId);
    }

    // 6. 頒獎台全中 (+15) / 大滿貫 (+30, 不疊加)
    {
      const allPodiumExact = items.p1.isExact && items.p2.isExact && items.p3.isExact;
      let basePoints = 0;
      let note = '未達成';
      let bonusType = 'none';

      if (allPodiumExact && items.fl.isExact) {
        basePoints = SCORING_CONSTANTS.GRAND_SLAM_BONUS;
        note = '👑 大滿貫 (P1-P3+FL) (+30)';
        bonusType = 'grand_slam';
      } else if (allPodiumExact) {
        basePoints = SCORING_CONSTANTS.PODIUM_SWEEP_BONUS;
        note = '🏆 頒獎台順序全中 (+15)';
        bonusType = 'podium_sweep';
      }

      items.podiumBonus = {
        key: 'podiumBonus',
        label: ITEM_LABELS.podiumBonus,
        pick: bonusType,
        basePoints,
        soloPoints: 0,
        totalPoints: basePoints,
        isExact: allPodiumExact,
        isSolo: false,
        bonusType,
        note
      };
    }

    // 7. 退賽車手 / 首位退賽 (DNF1)
    {
      const pick = pred.dnf1 || '';
      let basePoints = 0;
      let isExact = false;
      let note = '未命中';

      if (pick && firstDnfSet.has(pick)) {
        basePoints = SCORING_CONSTANTS.DNF_ANY + SCORING_CONSTANTS.DNF_FIRST_EXTRA;
        isExact = true;
        note = '命中首位退賽 (+5/+5)';
      } else if (pick && dnfSet.has(pick)) {
        basePoints = SCORING_CONSTANTS.DNF_ANY;
        isExact = false;
        note = '命中退賽車手 (+5)';
      }

      items.dnf1 = {
        key: 'dnf1',
        label: ITEM_LABELS.dnf1,
        pick,
        basePoints,
        soloPoints: 0,
        totalPoints: basePoints,
        isExact,
        isSolo: false,
        note
      };
      if (isExact) exactHitTrackers.dnf1.push(memberId);
    }

    // 8. 實體安全車次數 (SC)
    {
      const hasPick = pred.sc !== '' && pred.sc !== undefined && pred.sc !== null;
      const pickNum = hasPick ? Number(pred.sc) : null;
      const isExact = hasPick && actual.sc !== null && pickNum === actual.sc;
      const basePoints = isExact ? SCORING_CONSTANTS.SC_EXACT : 0;
      items.sc = {
        key: 'sc',
        label: ITEM_LABELS.sc,
        pick: hasPick ? pickNum : '',
        basePoints,
        soloPoints: 0,
        totalPoints: basePoints,
        isExact,
        isSolo: false,
        note: isExact ? '精準命中 SC (+10)' : '未命中'
      };
      if (isExact) exactHitTrackers.sc.push(memberId);
    }

    // 9. 退賽總數 (DNF Total)
    {
      const hasPick = pred.dnfTotal !== '' && pred.dnfTotal !== undefined && pred.dnfTotal !== null;
      const pickNum = hasPick ? Number(pred.dnfTotal) : null;
      let basePoints = 0;
      let isExact = false;
      let note = '未命中';

      if (hasPick && actual.dnfTotal !== null) {
        const diff = Math.abs(pickNum - actual.dnfTotal);
        if (diff === 0) {
          basePoints = SCORING_CONSTANTS.DNF_TOTAL_EXACT;
          isExact = true;
          note = '精準命中退賽數 (+10)';
        } else if (diff === 1) {
          basePoints = SCORING_CONSTANTS.DNF_TOTAL_OFF_BY_ONE;
          note = '誤差 ±1 台 (+3)';
        }
      }

      items.dnfTotal = {
        key: 'dnfTotal',
        label: ITEM_LABELS.dnfTotal,
        pick: hasPick ? pickNum : '',
        basePoints,
        soloPoints: 0,
        totalPoints: basePoints,
        isExact,
        isSolo: false,
        note
      };
      if (isExact) exactHitTrackers.dnfTotal.push(memberId);
    }

    memberResults[memberId] = {
      memberId,
      items,
      baseTotal: 0,
      soloTotal: 0,
      total: 0,
      soloCount: 0
    };
  }

  // 第二階段：判定 Solo Bonus 獨中獎（全家族僅 1 人達成精準命中）
  for (const key of SOLO_ELIGIBLE_KEYS) {
    const exactWinners = exactHitTrackers[key];
    if (exactWinners.length === 1) {
      const soleWinner = exactWinners[0];
      const item = memberResults[soleWinner].items[key];
      item.isSolo = true;
      item.soloPoints = SCORING_CONSTANTS.SOLO_BONUS;
      item.totalPoints = item.basePoints + item.soloPoints;
      item.note = `${item.note} · 🦄 獨中(+3)`;
    }
  }

  // 第三階段：彙總每位成員該站總分
  for (const memberId of memberIds) {
    const res = memberResults[memberId];
    let baseTotal = 0;
    let soloTotal = 0;
    let soloCount = 0;

    for (const item of Object.values(res.items)) {
      baseTotal += item.basePoints;
      soloTotal += item.soloPoints;
      if (item.isSolo) soloCount += 1;
    }

    res.baseTotal = baseTotal;
    res.soloTotal = soloTotal;
    res.total = baseTotal + soloTotal;
    res.soloCount = soloCount;
  }

  return memberResults;
}

/**
 * 動態加總所有「已結算 (completed)」分站的歷史明細，絕不依賴累加覆寫
 * @param {Object<string, Object>} racesMap - { round_01: {...}, ... }
 * @param {string[]} memberIds
 */
export function calculateSeasonStandings(racesMap = {}, memberIds = MEMBER_IDS) {
  const totals = {};
  const roundBreakdowns = {};
  const stats = {};

  for (const id of memberIds) {
    totals[id] = 0;
    stats[id] = {
      completedRaces: 0,
      soloBonuses: 0,
      grandSlams: 0,
      podiumSweeps: 0,
      bestRaceScore: 0,
      lastRaceScore: 0
    };
  }

  const sortedRaces = Object.values(racesMap)
    .filter((r) => r && r.status === 'completed' && r.actuals)
    .sort((a, b) => Number(a.roundNumber) - Number(b.roundNumber));

  for (const race of sortedRaces) {
    const scores = calculateRaceScores(race.predictions || {}, race.actuals, memberIds);
    roundBreakdowns[race.roundNumber] = scores;

    for (const id of memberIds) {
      const rScore = scores[id];
      totals[id] += rScore.total;
      stats[id].completedRaces += 1;
      stats[id].soloBonuses += rScore.soloCount;
      if (rScore.items.podiumBonus.bonusType === 'grand_slam') stats[id].grandSlams += 1;
      if (rScore.items.podiumBonus.bonusType === 'podium_sweep') stats[id].podiumSweeps += 1;
      if (rScore.total > stats[id].bestRaceScore) stats[id].bestRaceScore = rScore.total;
      stats[id].lastRaceScore = rScore.total;
    }
  }

  const standings = memberIds
    .map((id) => ({
      memberId: id,
      totalPoints: totals[id],
      ...stats[id]
    }))
    .sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      if (b.bestRaceScore !== a.bestRaceScore) return b.bestRaceScore - a.bestRaceScore;
      return memberIds.indexOf(a.memberId) - memberIds.indexOf(b.memberId);
    });

  // 處理同分並列名次
  let currentRank = 1;
  standings.forEach((entry, idx) => {
    if (idx > 0 && entry.totalPoints < standings[idx - 1].totalPoints) {
      currentRank = idx + 1;
    }
    entry.rank = currentRank;
  });

  return {
    standings,
    roundBreakdowns,
    completedCount: sortedRaces.length
  };
}
