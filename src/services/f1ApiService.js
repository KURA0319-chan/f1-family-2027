import {
  computeBiggestMoversFromResults,
  computeTopTeamFromResults,
  computeDnfSummaryFromResults
} from '../engine/scoringEngine.js';

const JOLPICA_BASE = 'https://api.jolpi.ca/ergast/f1';
const OPENF1_BASE = 'https://api.openf1.org/v1';

async function fetchJsonWithTimeout(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

function mapJolpicaDriverId(jolpicaDriver, drivers) {
  const code = (jolpicaDriver?.code || '').toUpperCase();
  const foundByCode = drivers.find((d) => d.code.toUpperCase() === code || d.id.toUpperCase() === code);
  if (foundByCode) return foundByCode.id;

  const fullName = `${jolpicaDriver?.givenName || ''} ${jolpicaDriver?.familyName || ''}`.trim().toLowerCase();
  const foundByName = drivers.find((d) => d.name.toLowerCase() === fullName);
  if (foundByName) return foundByName.id;

  return code || jolpicaDriver?.driverId || '';
}

function mapJolpicaTeamId(jolpicaConstructor, teams) {
  const cid = (jolpicaConstructor?.constructorId || '').toLowerCase();
  const cname = (jolpicaConstructor?.name || '').toLowerCase();
  const found = teams.find(
    (t) =>
      t.id.toLowerCase() === cid ||
      t.name.toLowerCase() === cname ||
      cname.includes(t.id.replace('_', ' ')) ||
      cid.includes(t.id)
  );
  return found ? found.id : cid;
}

function isFinishedStatus(status = '') {
  const s = String(status).trim();
  return s === 'Finished' || s.startsWith('+') || /Lap/i.test(s);
}

/**
 * 呼叫 OpenF1 /race_control 計算實體安全車次數（嚴格排除 VSC）
 */
async function fetchPhysicalSafetyCarCount(seasonYear, raceDateIso) {
  try {
    const sessions = await fetchJsonWithTimeout(
      `${OPENF1_BASE}/sessions?year=${seasonYear}&session_name=Race`,
      9000
    );
    if (!Array.isArray(sessions) || !sessions.length) {
      return { sc: null, warning: 'OpenF1 尚未建立該賽季正賽場次資料，SC 次數請手動確認。' };
    }

    const targetDate = raceDateIso ? new Date(raceDateIso).getTime() : 0;
    let matched = sessions[0];
    if (targetDate) {
      let bestDiff = Infinity;
      for (const s of sessions) {
        const diff = Math.abs(new Date(s.date_start).getTime() - targetDate);
        if (diff < bestDiff) {
          bestDiff = diff;
          matched = s;
        }
      }
      // 超過 5 天代表還沒有對應分站
      if (bestDiff > 5 * 86400000) {
        return { sc: null, warning: 'OpenF1 尚未找到對應日期的正賽 session，SC 次數請手動填入。' };
      }
    }

    const messages = await fetchJsonWithTimeout(
      `${OPENF1_BASE}/race_control?session_key=${matched.session_key}`,
      9000
    );
    if (!Array.isArray(messages)) {
      return { sc: null, warning: 'OpenF1 race_control 回傳格式異常，SC 次數請手動填入。' };
    }

    // 嚴格篩選實體 Safety Car 部署，完全排除 Virtual Safety Car / VSC
    const physicalScEvents = messages.filter((m) => {
      const msg = String(m.message || '').toUpperCase();
      const isPhysical = msg.includes('SAFETY CAR DEPLOYED');
      const isVirtual = msg.includes('VIRTUAL SAFETY CAR') || msg.includes('VSC');
      return isPhysical && !isVirtual;
    });

    return { sc: physicalScEvents.length, warning: '' };
  } catch (err) {
    return {
      sc: null,
      warning: `OpenF1 安全車資料抓取失敗 (${err?.message || '網路/CORS'})，SC 次數請手動確認。`
    };
  }
}

/**
 * 一鍵自動帶入官方賽果（Jolpica F1 API + OpenF1 API）
 */
export async function fetchOfficialRaceResults(seasonYear, roundNumber, circuit, drivers, teams) {
  const warnings = [];
  let race = null;

  try {
    const data = await fetchJsonWithTimeout(`${JOLPICA_BASE}/${seasonYear}/${roundNumber}/results.json`, 10000);
    race = data?.MRData?.RaceTable?.Races?.[0] || null;
  } catch (err) {
    return {
      ok: false,
      actuals: null,
      warnings: [`Jolpica F1 API 連線失敗 (${err?.message || 'CORS / 網路異常'})，請直接使用下方手動下拉選單填入賽果。`]
    };
  }

  if (!race || !Array.isArray(race.Results) || !race.Results.length) {
    return {
      ok: false,
      actuals: null,
      warnings: [`Jolpica F1 API 尚未釋出 ${seasonYear} 第 ${roundNumber} 站官方正賽成績，您可稍後重試或先手動填入。`]
    };
  }

  const parsedResults = race.Results.map((r) => {
    const driverId = mapJolpicaDriverId(r.Driver, drivers);
    const teamId = mapJolpicaTeamId(r.Constructor, teams);
    const finished = isFinishedStatus(r.status);
    return {
      driverId,
      teamId,
      grid: Number(r.grid || 0),
      pitLaneStart: Number(r.grid || 0) === 0,
      position: Number(r.position || 0),
      points: Number(r.points || 0),
      laps: Number(r.laps || 0),
      finished,
      fastestLapRank: Number(r.FastestLap?.rank || 0)
    };
  });

  const sortedByPos = [...parsedResults].sort((a, b) => a.position - b.position);
  const finishOrder = sortedByPos.map((r) => r.driverId);

  const flEntry = parsedResults.find((r) => r.fastestLapRank === 1);
  const biggestMovers = computeBiggestMoversFromResults(parsedResults);
  const topTeam = computeTopTeamFromResults(parsedResults);
  const dnfSummary = computeDnfSummaryFromResults(parsedResults);

  const scResult = await fetchPhysicalSafetyCarCount(seasonYear, circuit?.raceDateTaipei || race.date);
  if (scResult.warning) warnings.push(scResult.warning);

  const actuals = {
    finishOrder,
    p1: finishOrder[0] || '',
    p2: finishOrder[1] || '',
    p3: finishOrder[2] || '',
    p8: finishOrder[7] || '',
    p9: finishOrder[8] || '',
    p10: finishOrder[9] || '',
    p11: finishOrder[10] || '',
    p12: finishOrder[11] || '',
    biggestMovers,
    topTeam,
    fl: flEntry?.driverId || '',
    dnfs: dnfSummary.dnfs,
    firstDnfs: dnfSummary.firstDnfs,
    sc: scResult.sc !== null ? scResult.sc : 0,
    dnfTotal: dnfSummary.dnfTotal
  };

  return {
    ok: true,
    actuals,
    warnings,
    sourceInfo: `已從 Jolpica (${race.raceName}) 帶入 ${parsedResults.length} 位車手成績`
  };
}
