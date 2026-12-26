import {
  calculateRaceScores,
  calculateSeasonStandings,
  computeBiggestMoversFromResults,
  computeTopTeamFromResults,
  computeDnfSummaryFromResults
} from '../src/engine/scoringEngine.js';
import {
  calculateMagicNumber,
  runMonteCarloSimulation
} from '../src/engine/monteCarlo.js';
import { fillRandomPrediction } from '../src/engine/randomPicker.js';
import { evaluatePredictionWindow, buildAutoFilledPredictions } from '../src/engine/raceWindow.js';
import { DEFAULT_DRIVERS_2027, DEFAULT_TEAMS_2027 } from '../src/data/driversData.js';

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message} | expected: ${JSON.stringify(expected)}, got: ${JSON.stringify(actual)}`);
  }
}

function assertDeepEqual(actual, expected, message) {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) {
    throw new Error(`${message} | expected: ${b}, got: ${a}`);
  }
}

function assertTrue(condition, message) {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

export function runAllTests() {
  const tests = [
    {
      name: 'P10 靶心制：精準 +15、P9/P11 +8、P8/P12 +4、其餘 +0',
      fn: () => {
        const actuals = {
          p1: 'NOR', p2: 'VER', p3: 'LEC',
          p8: 'GAS', p9: 'ALO', p10: 'ALB', p11: 'HUL', p12: 'OCO',
          biggestMovers: ['HAM'], topTeam: 'mclaren', fl: 'NOR',
          dnfs: ['STR'], firstDnfs: ['STR'], sc: 1, dnfTotal: 1
        };
        const predictions = {
          dad: { p10: 'ALB' },    // Exact P10 (+15) + Solo (+3)
          mom: { p10: 'ALO' },    // P9 (+8), no solo
          bro: { p10: 'HUL' },    // P11 (+8), no solo
          lilbro: { p10: 'GAS' }  // P8 (+4), no solo
        };
        const res = calculateRaceScores(predictions, actuals);
        assertEqual(res.dad.items.p10.basePoints, 15, 'dad P10 exact base');
        assertEqual(res.dad.items.p10.soloPoints, 3, 'dad P10 solo bonus');
        assertEqual(res.dad.items.p10.totalPoints, 18, 'dad P10 total');
        assertEqual(res.mom.items.p10.basePoints, 8, 'mom P9 base');
        assertEqual(res.mom.items.p10.soloPoints, 0, 'mom P9 no solo');
        assertEqual(res.bro.items.p10.basePoints, 8, 'bro P11 base');
        assertEqual(res.lilbro.items.p10.basePoints, 4, 'lilbro P8 base');

        // 測試 P12 (+4) 且無人精準命中 P10 時，P9/P11/P12 絕不觸發 Solo Bonus
        const res2 = calculateRaceScores(
          { dad: { p10: 'OCO' }, mom: { p10: 'VER' }, bro: { p10: 'VER' }, lilbro: { p10: 'VER' } },
          actuals
        );
        assertEqual(res2.dad.items.p10.basePoints, 4, 'dad P12 base');
        assertEqual(res2.dad.items.p10.soloPoints, 0, 'P12 partial hit must NOT trigger Solo Bonus');
      }
    },
    {
      name: '並列最大進步獎 & 維修區起跑視為最後起跑順位',
      fn: () => {
        // 4 位完賽者：維修區起跑 (grid: 0 -> effective 4) 拿 P1 (+3)；grid 4 拿 P1 不可能，改 6 台車測試
        const rawResults = [
          { driverId: 'NOR', grid: 1, position: 1, finished: true },
          { driverId: 'VER', grid: 2, position: 2, finished: true },
          { driverId: 'HAM', grid: 0, pitLaneStart: true, position: 3, finished: true }, // effective grid 6 -> gain +3
          { driverId: 'ALO', grid: 6, position: 3, finished: true }, // tie test: grid 6 -> gain +3
          { driverId: 'GAS', grid: 5, position: 4, finished: true }, // gain +1
          { driverId: 'STR', grid: 4, position: 6, finished: false }
        ];
        const movers = computeBiggestMoversFromResults(rawResults);
        assertDeepEqual(movers, ['HAM', 'ALO'], 'Tied biggest movers including pit lane start');

        const actuals = {
          p1: 'NOR', p2: 'VER', p3: 'HAM',
          biggestMovers: movers,
          topTeam: 'mclaren', fl: 'NOR', dnfs: ['STR'], firstDnfs: ['STR'], sc: 0, dnfTotal: 1
        };
        const res = calculateRaceScores(
          {
            dad: { mover: 'HAM' }, // 命中並列者之一
            mom: { mover: 'ALO' }, // 命中另一位並列者 -> 兩人皆精準命中，不觸發獨中
            bro: { mover: 'GAS' },
            lilbro: { mover: 'VER' }
          },
          actuals
        );
        assertEqual(res.dad.items.mover.basePoints, 10, 'dad hit tied mover 1');
        assertEqual(res.mom.items.mover.basePoints, 10, 'mom hit tied mover 2');
        assertEqual(res.dad.items.mover.soloPoints, 0, 'two exact hits -> no solo bonus');
        assertEqual(res.mom.items.mover.soloPoints, 0, 'two exact hits -> no solo bonus');
      }
    },
    {
      name: '首退 +5/+5 與第 1 圈多車連環撞同時退賽判定',
      fn: () => {
        const rawResults = [
          { driverId: 'NOR', laps: 58, finished: true },
          { driverId: 'STR', laps: 1, finished: false },
          { driverId: 'COL', laps: 1, finished: false },
          { driverId: 'PER', laps: 24, finished: false }
        ];
        const dnfSummary = computeDnfSummaryFromResults(rawResults);
        assertDeepEqual(dnfSummary.firstDnfs, ['STR', 'COL'], 'Lap 1 pileup both count as firstDnfs');
        assertEqual(dnfSummary.dnfTotal, 3, 'Total DNFs = 3');

        const actuals = {
          p1: 'NOR', p2: 'VER', p3: 'LEC',
          biggestMovers: ['NOR'], topTeam: 'mclaren', fl: 'NOR',
          dnfs: dnfSummary.dnfs,
          firstDnfs: dnfSummary.firstDnfs,
          sc: 1,
          dnfTotal: 3
        };
        const res = calculateRaceScores(
          {
            dad: { dnf1: 'STR' },    // Lap 1 pileup first DNF -> +10 (exact)
            mom: { dnf1: 'PER' },    // Later DNF -> +5 (partial, NOT exact)
            bro: { dnf1: 'NOR' },    // Finished -> 0
            lilbro: { dnf1: 'VER' }  // Finished -> 0
          },
          actuals
        );
        assertEqual(res.dad.items.dnf1.basePoints, 10, 'dad Lap 1 first DNF +10');
        assertEqual(res.dad.items.dnf1.soloPoints, 3, 'dad only exact first DNF -> Solo +3');
        assertTrue(res.dad.items.dnf1.note.includes('🦄 獨中(+3)'), 'Solo label shown');
        assertEqual(res.mom.items.dnf1.basePoints, 5, 'mom later DNF +5');
        assertEqual(res.mom.items.dnf1.soloPoints, 0, 'mom partial DNF must NOT get solo');
      }
    },
    {
      name: 'Solo Bonus 獨中獎：嚴格排除誤差 ±1、擦邊球與次級分',
      fn: () => {
        const actuals = {
          p1: 'NOR', p2: 'VER', p3: 'LEC',
          p10: 'ALB',
          biggestMovers: ['HAM'], topTeam: 'mclaren', fl: 'NOR',
          dnfs: ['STR', 'PER'], firstDnfs: ['STR'], sc: 2, dnfTotal: 2
        };
        const res = calculateRaceScores(
          {
            // 爸爸只拿到誤差 ±1 (dnfTotal: 3 -> +3) 與錯位頒獎台 (p1: VER -> +3)，皆為次級分
            dad: { p1: 'VER', dnfTotal: 3, sc: 2 },
            mom: { p1: 'HAM', dnfTotal: 5, sc: 0 },
            bro: { p1: 'HAM', dnfTotal: 6, sc: 1 },
            lilbro: { p1: 'HAM', dnfTotal: 6, sc: 1 }
          },
          actuals
        );
        assertEqual(res.dad.items.p1.basePoints, 3, 'dad podium wrong pos +3');
        assertEqual(res.dad.items.p1.soloPoints, 0, 'podium wrong pos must NOT trigger Solo');
        assertEqual(res.dad.items.dnfTotal.basePoints, 3, 'dad dnfTotal ±1 -> +3');
        assertEqual(res.dad.items.dnfTotal.soloPoints, 0, 'dnfTotal ±1 must NOT trigger Solo');
        assertEqual(res.dad.items.sc.basePoints, 10, 'dad SC exact +10');
        assertEqual(res.dad.items.sc.soloPoints, 3, 'dad SC exact solo +3');
      }
    },
    {
      name: '頒獎台全中 (+15) vs 大滿貫 (+30，不與 +15 疊加)',
      fn: () => {
        const actuals = {
          p1: 'NOR', p2: 'VER', p3: 'LEC',
          p10: 'ALB', biggestMovers: ['HAM'], topTeam: 'mclaren', fl: 'NOR',
          dnfs: ['STR'], firstDnfs: ['STR'], sc: 1, dnfTotal: 1
        };
        const res = calculateRaceScores(
          {
            // 爸爸：P1+P2+P3 全中 + FL 全中 -> 大滿貫 +30 (不疊加 +15)
            dad: { p1: 'NOR', p2: 'VER', p3: 'LEC', fl: 'NOR' },
            // 媽媽：P1+P2+P3 全中但沒中 FL -> 頒獎台全中 +15
            mom: { p1: 'NOR', p2: 'VER', p3: 'LEC', fl: 'VER' },
            // 哥哥：錯位頒獎台 -> 無獎勵
            bro: { p1: 'VER', p2: 'NOR', p3: 'LEC', fl: 'NOR' },
            lilbro: {}
          },
          actuals
        );
        assertEqual(res.dad.items.podiumBonus.basePoints, 30, 'dad Grand Slam = +30 (not 45)');
        assertEqual(res.dad.items.podiumBonus.bonusType, 'grand_slam', 'dad bonusType grand_slam');
        assertEqual(res.mom.items.podiumBonus.basePoints, 15, 'mom Podium Sweep = +15');
        assertEqual(res.mom.items.podiumBonus.bonusType, 'podium_sweep', 'mom bonusType podium_sweep');
        assertEqual(res.bro.items.podiumBonus.basePoints, 0, 'bro wrong order podium -> 0 bonus');
      }
    },
    {
      name: '單站最高積分車隊同分時以單車最高完賽名次判定',
      fn: () => {
        const results = [
          { teamId: 'ferrari', points: 25, position: 1 },
          { teamId: 'mclaren', points: 18, position: 2 },
          { teamId: 'mclaren', points: 15, position: 3 }, // McLaren = 33, best P2
          { teamId: 'ferrari', points: 8, position: 6 }    // Ferrari = 33, best P1 -> Ferrari wins!
        ];
        assertEqual(computeTopTeamFromResults(results), 'ferrari', 'Tie-breaker by highest single car finish');
      }
    },
    {
      name: '動態總分重算（賽後判罰修改自動更新全季總分）+ 魔術數字 + 確定性 LCG',
      fn: () => {
        const races = {
          round_01: {
            roundNumber: 1,
            status: 'completed',
            actuals: { p1: 'NOR', p2: 'VER', p3: 'LEC', fl: 'NOR', sc: 1, dnfTotal: 2 },
            predictions: {
              dad: { p1: 'NOR', sc: 1 },
              mom: { p1: 'VER', sc: 0 },
              bro: { p1: 'LEC', sc: 2 },
              lilbro: { p1: 'HAM', sc: 3 }
            }
          }
        };
        const s1 = calculateSeasonStandings(races);
        assertEqual(s1.standings[0].memberId, 'dad', 'dad leads before penalty');

        // 模擬賽後判罰：P1 改為 VER
        races.round_01.actuals.p1 = 'VER';
        const s2 = calculateSeasonStandings(races);
        assertEqual(s2.roundBreakdowns[1].mom.items.p1.basePoints, 10, 'mom gets P1 exact after penalty edit');

        // 魔術數字驗證
        const magic = calculateMagicNumber(
          [{ memberId: 'dad', totalPoints: 400 }, { memberId: 'mom', totalPoints: 200 }],
          1
        );
        assertEqual(magic.value, 200 + 150 - 400 + 1, 'Magic number formula');
        assertEqual(magic.clinched, true, 'Clinched when <= 0');

        // LCG 確定性驗證：相同輸入兩次執行結果完全一致
        const simA = runMonteCarloSimulation(s2.standings, 10, 500);
        const simB = runMonteCarloSimulation(s2.standings, 10, 500);
        assertDeepEqual(simA.probabilities, simB.probabilities, 'Deterministic LCG Monte Carlo');
      }
    },
    {
      name: '防呆加權隨機選擇器：P1/P2/P3 不重複，且 P10 與 DNF1 排除 P1~P3',
      fn: () => {
        for (let i = 0; i < 50; i++) {
          const pred = fillRandomPrediction({}, DEFAULT_DRIVERS_2027, DEFAULT_TEAMS_2027, 'all');
          const podium = [pred.p1, pred.p2, pred.p3];
          assertEqual(new Set(podium).size, 3, 'P1/P2/P3 must be distinct');
          assertTrue(!podium.includes(pred.p10), 'P10 must not duplicate P1/P2/P3');
          assertTrue(!podium.includes(pred.dnf1), 'DNF1 must not duplicate P1/P2/P3');
          assertTrue(pred.sc >= 0 && pred.sc <= 5, 'SC in realistic range');
          assertTrue(pred.dnfTotal >= 0 && pred.dnfTotal <= 7, 'DNF Total in realistic range');
        }
      }
    },
    {
      name: '預測開放時間（週五 00:00）、起跑 +5 分鐘自動鎖單與因雨延賽手動解鎖',
      fn: () => {
        const circuit = { round: 8, raceDateTaipei: '2027-06-06T21:00:00+08:00' }; // Sunday 21:00
        // Thursday 23:59 -> not open yet
        const thu = evaluatePredictionWindow(circuit, { status: 'upcoming' }, new Date('2027-06-03T23:59:00+08:00').getTime());
        assertEqual(thu.phase, 'not_open_yet', 'Thursday should not be open yet');
        assertEqual(thu.isEditable, false, 'Thursday not editable');

        // Friday 00:00 -> open
        const fri = evaluatePredictionWindow(circuit, { status: 'upcoming' }, new Date('2027-06-04T00:00:00+08:00').getTime());
        assertEqual(fri.phase, 'open', 'Friday 00:00 should be open');
        assertEqual(fri.isEditable, true, 'Friday editable');

        // Sunday 21:04 -> still within 5-min grace period (open)
        const grace = evaluatePredictionWindow(circuit, { status: 'upcoming' }, new Date('2027-06-06T21:04:59+08:00').getTime());
        assertEqual(grace.phase, 'open', '21:04:59 still in 5-min grace period');

        // Sunday 21:05 -> auto locked!
        const locked = evaluatePredictionWindow(circuit, { status: 'upcoming' }, new Date('2027-06-06T21:05:00+08:00').getTime());
        assertEqual(locked.phase, 'auto_locked', '21:05:00 must auto-lock');
        assertEqual(locked.isEditable, false, 'Auto-locked not editable');

        // Rain delay manual override -> unlocked!
        const rain = evaluatePredictionWindow(circuit, { status: 'upcoming', manualOverride: 'unlocked' }, new Date('2027-06-06T21:20:00+08:00').getTime());
        assertEqual(rain.phase, 'manual_unlocked', 'Rain delay manual override unlocks form');
        assertEqual(rain.isEditable, true, 'Rain delay manual override is editable');
      }
    },
    {
      name: '逾時鎖單自動隨機補單：補齊忘記填寫者，完整保留已填寫者資料',
      fn: () => {
        const dadFull = {
          p1: 'ANT', p2: 'VER', p3: 'NOR', p10: 'ALB', mover: 'HAM',
          topTeam: 'mercedes', fl: 'ANT', dnf1: 'STR', sc: 1, dnfTotal: 2, locked: true
        };
        const { changed, filledMembers, nextPredictions } = buildAutoFilledPredictions(
          { dad: dadFull, mom: {}, bro: { p1: 'LEC' }, lilbro: {} },
          DEFAULT_DRIVERS_2027,
          DEFAULT_TEAMS_2027
        );
        assertEqual(changed, true, 'Should detect missing members');
        assertDeepEqual(filledMembers, ['mom', 'bro', 'lilbro'], 'Only incomplete members auto-filled');
        assertEqual(nextPredictions.dad.p1, 'ANT', 'Dad pick preserved');
        assertTrue(!nextPredictions.dad.autoFilled, 'Dad not marked autoFilled');
        assertEqual(nextPredictions.bro.p1, 'LEC', 'Bro existing P1 preserved');
        assertEqual(nextPredictions.bro.autoFilled, true, 'Bro marked autoFilled for remaining fields');
        assertEqual(nextPredictions.mom.locked, true, 'Mom auto-locked');
        assertTrue(Boolean(nextPredictions.mom.p1 && nextPredictions.mom.p10), 'Mom fields filled');
      }
    }
  ];

  const results = [];
  for (const t of tests) {
    try {
      t.fn();
      results.push({ name: t.name, passed: true });
    } catch (err) {
      results.push({ name: t.name, passed: false, error: err.message });
    }
  }
  return results;
}

// 支援 Node.js 直接執行 (node tests/scoringEngine.test.js)
if (typeof process !== 'undefined' && process.versions && process.versions.node) {
  const results = runAllTests();
  let failed = 0;
  for (const r of results) {
    if (r.passed) {
      console.log(`✅ PASS: ${r.name}`);
    } else {
      failed++;
      console.error(`❌ FAIL: ${r.name}\n   ${r.error}`);
    }
  }
  console.log(`\nTotal: ${results.length}, Passed: ${results.length - failed}, Failed: ${failed}`);
  if (failed > 0) process.exit(1);
}
