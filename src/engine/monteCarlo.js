import { SCORING_CONSTANTS } from './scoringEngine.js';

/**
 * 確定性線性同餘偽隨機數產生器 (LCG)
 * 確保在相同分數與剩餘場數下，每次重整網頁的蒙地卡羅模擬結果完全一致。
 */
export function createSeededRng(seed) {
  let state = (Number(seed) >>> 0) || 13372027;
  return function next() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * 根據目前 4 人總分與剩餘場數產生確定性種子
 */
export function buildSimulationSeed(standings, remainingRaces) {
  let hash = 2027001 + remainingRaces * 9973;
  const ordered = [...standings].sort((a, b) => a.memberId.localeCompare(b.memberId));
  for (let i = 0; i < ordered.length; i++) {
    hash = (Math.imul(hash, 31) + ordered[i].totalPoints * (i + 17)) >>> 0;
  }
  return hash || 20272027;
}

/**
 * 2027 新版配分校正之單場得分加權機率池
 * 涵蓋低分爆冷 (0~15)、常態得分 (16~45)、高分爆發 (46~75) 與頒獎台全中/大滿貫長尾 (76~120)
 */
const WEIGHTED_SCORE_POOL_2027 = [
  { min: 0, max: 14, weight: 14 },
  { min: 15, max: 29, weight: 29 },
  { min: 30, max: 44, weight: 27 },
  { min: 45, max: 59, weight: 16 },
  { min: 60, max: 74, weight: 8 },
  { min: 75, max: 89, weight: 4 },
  { min: 90, max: 120, weight: 2 }
];

const TOTAL_POOL_WEIGHT = WEIGHTED_SCORE_POOL_2027.reduce((sum, b) => sum + b.weight, 0);

function sampleSingleRaceScore(rng) {
  const r = rng() * TOTAL_POOL_WEIGHT;
  let acc = 0;
  for (const bucket of WEIGHTED_SCORE_POOL_2027) {
    acc += bucket.weight;
    if (r <= acc) {
      return bucket.min + Math.floor(rng() * (bucket.max - bucket.min + 1));
    }
  }
  return 32;
}

/**
 * 計算封王魔術數字 (Magic Number)
 * 公式：(P2目前分數 + 剩餘未完賽場數 × 單場理論最高分150) - P1目前分數 + 1
 */
export function calculateMagicNumber(standings, remainingRaces) {
  if (!standings || standings.length < 2) {
    return { value: 0, clinched: false };
  }
  const p1Score = standings[0].totalPoints;
  const p2Score = standings[1].totalPoints;
  const value = p2Score + remainingRaces * SCORING_CONSTANTS.THEORETICAL_MAX_PER_RACE - p1Score + 1;
  return {
    value,
    clinched: value <= 0
  };
}

/**
 * 執行 5,000 次蒙地卡羅奪冠模擬，並產出 Chart.js 單場期望值分佈直條圖資料
 */
export function runMonteCarloSimulation(standings, remainingRaces, iterations = 5000) {
  const memberIds = standings.map((s) => s.memberId);
  const seed = buildSimulationSeed(standings, remainingRaces);
  const rng = createSeededRng(seed);

  const winCounts = {};
  for (const id of memberIds) winCounts[id] = 0;

  // 若賽季已無剩餘賽事，直接以目前分數判定冠軍
  if (remainingRaces <= 0) {
    const maxPts = Math.max(...standings.map((s) => s.totalPoints));
    const leaders = standings.filter((s) => s.totalPoints === maxPts);
    const probabilities = {};
    for (const s of standings) {
      probabilities[s.memberId] = leaders.some((l) => l.memberId === s.memberId)
        ? Number((100 / leaders.length).toFixed(1))
        : 0;
    }
    const evDistribution = buildEvDistribution(rng);
    return {
      seed,
      iterations,
      probabilities,
      ...evDistribution
    };
  }

  for (let i = 0; i < iterations; i++) {
    let bestScore = -1;
    let winners = [];

    for (const entry of standings) {
      let simTotal = entry.totalPoints;
      for (let race = 0; race < remainingRaces; race++) {
        simTotal += sampleSingleRaceScore(rng);
      }
      if (simTotal > bestScore) {
        bestScore = simTotal;
        winners = [entry.memberId];
      } else if (simTotal === bestScore) {
        winners.push(entry.memberId);
      }
    }

    const share = 1 / winners.length;
    for (const w of winners) {
      winCounts[w] += share;
    }
  }

  const probabilities = {};
  for (const id of memberIds) {
    probabilities[id] = Number(((winCounts[id] / iterations) * 100).toFixed(1));
  }

  const evDistribution = buildEvDistribution(createSeededRng(seed ^ 0x5f3759df));

  return {
    seed,
    iterations,
    probabilities,
    ...evDistribution
  };
}

function buildEvDistribution(rng) {
  const labels = ['0-14', '15-29', '30-44', '45-59', '60-74', '75-89', '90+'];
  const counts = new Array(labels.length).fill(0);
  const sampleCount = 5000;
  let scoreSum = 0;

  for (let i = 0; i < sampleCount; i++) {
    const score = sampleSingleRaceScore(rng);
    scoreSum += score;
    const idx = Math.min(labels.length - 1, Math.floor(score / 15));
    counts[idx] += 1;
  }

  const percentages = counts.map((c) => Number(((c / sampleCount) * 100).toFixed(1)));
  const expectedValue = Number((scoreSum / sampleCount).toFixed(1));

  return {
    evLabels: labels,
    evPercentages: percentages,
    expectedValue
  };
}
