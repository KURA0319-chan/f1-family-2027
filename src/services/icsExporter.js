import { formatRoundId } from '../data/circuitsData.js';

function toUtcIcsStamp(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

/**
 * 計算防熬夜提醒觸發偏移（分鐘）：
 * 若正賽台灣開跑時間在凌晨 00:00 ~ 06:00，自動將提醒時間設為前一天晚上 21:00；
 * 其餘時段設為起跑前 1 小時（60 分鐘）。
 */
export function computeAntiAllNighterAlarmMinutes(raceDateTaipei) {
  // 解析 ISO 字串中的台灣當地時分（格式如 2027-04-19T01:00:00+08:00）
  const match = String(raceDateTaipei).match(/T(\d{2}):(\d{2})/);
  const hour = match ? Number(match[1]) : 21;
  const minute = match ? Number(match[2]) : 0;

  const isMidnightToSix = hour < 6 || (hour === 6 && minute === 0);
  if (isMidnightToSix) {
    // 距離前一天 21:00 的分鐘數 = (24 - 21) 小時 + 當天凌晨小時與分鐘 = 180 + hour * 60 + minute
    return {
      minutesBefore: 180 + hour * 60 + minute,
      isAntiAllNighter: true,
      alarmLabel: '前一天晚上 21:00 防熬夜提醒（記得鎖單！）'
    };
  }

  return {
    minutesBefore: 60,
    isAntiAllNighter: false,
    alarmLabel: '開賽前 1 小時提醒（記得確認預測！）'
  };
}

export function buildUpcomingIcsContent(circuits, racesMap) {
  const nowStamp = toUtcIcsStamp(new Date());
  const upcomingCircuits = circuits.filter((c) => {
    const race = racesMap?.[formatRoundId(c.round)];
    return !race || race.status === 'upcoming';
  });

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//F1 FAMILY 2027//Anti-All-Nighter Calendar//ZH-TW',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:F1 FAMILY 2027 賽季行事曆',
    'X-WR-TIMEZONE:Asia/Taipei'
  ];

  for (const c of upcomingCircuits) {
    const start = new Date(c.raceDateTaipei);
    const end = new Date(start.getTime() + 2 * 3600 * 1000);
    const alarm = computeAntiAllNighterAlarmMinutes(c.raceDateTaipei);

    lines.push(
      'BEGIN:VEVENT',
      `UID:f1-family-2027-r${c.round}-${c.id}@f1family2027.app`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${toUtcIcsStamp(start)}`,
      `DTEND:${toUtcIcsStamp(end)}`,
      `SUMMARY:🏁 F1 R${c.round} ${c.name} (${c.flag} ${c.city})`,
      `DESCRIPTION:F1 FAMILY 2027 家族預測錦標賽 - ${c.circuitName}\\n提醒規則：${alarm.alarmLabel}`,
      `LOCATION:${c.circuitName}, ${c.city}, ${c.country}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:🏁 F1 R${c.round} ${c.name} — ${alarm.alarmLabel}`,
      `TRIGGER:-PT${alarm.minutesBefore}M`,
      'END:VALARM',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return {
    icsText: lines.join('\r\n'),
    count: upcomingCircuits.length
  };
}

export function downloadUpcomingIcs(circuits, racesMap) {
  const { icsText, count } = buildUpcomingIcsContent(circuits, racesMap);
  if (count === 0) return 0;

  const blob = new Blob([icsText], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'F1_FAMILY_2027_Schedule.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return count;
}

/**
 * 產生單站一鍵加入手機 Google 行事曆的連結（點開即可直接按「儲存」）
 */
export function buildGoogleCalendarUrl(circuit) {
  const start = new Date(circuit.raceDateTaipei);
  const end = new Date(start.getTime() + 2 * 3600 * 1000);
  const alarm = computeAntiAllNighterAlarmMinutes(circuit.raceDateTaipei);
  const title = `🏁 F1 R${circuit.round} ${circuit.name} (${circuit.flag} ${circuit.city})`;
  const details = [
    `F1 FAMILY 2027 家族預測錦標賽 - ${circuit.circuitName}`,
    `提醒建議：${alarm.alarmLabel}`,
    `預測鎖單時間：正賽起跑後 5 分鐘自動鎖定`
  ].join('\n');
  const location = `${circuit.circuitName}, ${circuit.city}, ${circuit.country}`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${toUtcIcsStamp(start)}/${toUtcIcsStamp(end)}`,
    details,
    location
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
