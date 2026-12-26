// Open-Meteo 免費天氣預報服務（免 API Key）
// 距離開賽 <= 16 天：即時抓取週五練習、週六排位、週日正賽氣溫、風速與降雨機率；週日降雨 >= 40% 亮出雨戰警報
// 距離開賽 > 16 天或 API 異常：自動降級顯示歷年氣候特徵（絕不留白）

const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';
const weatherCache = new Map();

function formatDateKey(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function fetchCircuitWeekendWeather(circuit) {
  if (!circuit) return { mode: 'climate_fallback', climate: null, rainAlert: false };

  const cacheKey = `${circuit.id}_${circuit.raceDateTaipei}`;
  if (weatherCache.has(cacheKey)) {
    return weatherCache.get(cacheKey);
  }

  const raceTime = new Date(circuit.raceDateTaipei);
  const now = new Date();
  const diffDays = (raceTime.getTime() - now.getTime()) / 86400000;

  if (diffDays > 16 || diffDays < -3 || Number.isNaN(diffDays)) {
    const fallback = {
      mode: 'climate_fallback',
      daysUntil: Math.ceil(diffDays),
      climate: circuit.climateFallback,
      rainAlert: false
    };
    weatherCache.set(cacheKey, fallback);
    return fallback;
  }

  try {
    const url = `${OPEN_METEO_URL}?latitude=${circuit.lat}&longitude=${circuit.lng}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=auto&forecast_days=16`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const daily = data?.daily;
    if (!daily || !Array.isArray(daily.time)) throw new Error('無有效預報資料');

    const sunDate = new Date(raceTime.getTime());
    const satDate = new Date(raceTime.getTime() - 86400000);
    const friDate = new Date(raceTime.getTime() - 86400000 * 2);

    const targets = [
      { label: '週五練習', dateKey: formatDateKey(friDate) },
      { label: '週六排位', dateKey: formatDateKey(satDate) },
      { label: '週日正賽', dateKey: formatDateKey(sunDate) }
    ];

    const days = targets.map((t) => {
      const idx = daily.time.indexOf(t.dateKey);
      if (idx === -1) {
        return { label: t.label, date: t.dateKey, missing: true };
      }
      return {
        label: t.label,
        date: t.dateKey,
        tempMin: Math.round(daily.temperature_2m_min[idx]),
        tempMax: Math.round(daily.temperature_2m_max[idx]),
        rainProb: Math.round(daily.precipitation_probability_max[idx] ?? 0),
        windMax: Math.round(daily.wind_speed_10m_max[idx] ?? 0),
        missing: false
      };
    });

    const sunday = days[2];
    const rainAlert = Boolean(sunday && !sunday.missing && sunday.rainProb >= 40);

    const result = {
      mode: 'live_forecast',
      daysUntil: Math.max(0, Math.ceil(diffDays)),
      days,
      rainAlert,
      climate: circuit.climateFallback
    };
    weatherCache.set(cacheKey, result);
    return result;
  } catch (err) {
    console.warn('Open-Meteo 抓取失敗，改用歷年氣候資料:', err);
    return {
      mode: 'climate_fallback',
      daysUntil: Math.ceil(diffDays),
      climate: circuit.climateFallback,
      rainAlert: false,
      error: '即時天氣暫時無法連線，顯示歷年氣候特徵'
    };
  }
}
