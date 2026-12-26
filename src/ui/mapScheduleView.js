import { formatRoundId } from '../data/circuitsData.js';
import { fetchCircuitWeekendWeather } from '../services/weatherService.js';
import {
  downloadUpcomingIcs,
  computeAntiAllNighterAlarmMinutes,
  buildGoogleCalendarUrl
} from '../services/icsExporter.js';

let leafletMap = null;
let currentSubMode = 'map'; // 'map' | 'list'
let currentMapStyle = 'satellite'; // 'satellite' | 'voyager' | 'dark'
let openModalRound = null;

export function destroyMapInstance(resetModal = true) {
  if (leafletMap) {
    leafletMap.remove();
    leafletMap = null;
  }
  if (resetModal) openModalRound = null;
}

function formatTaiwanFull(isoStr) {
  try {
    return new Date(isoStr).toLocaleString('zh-TW', {
      timeZone: 'Asia/Taipei',
      year: 'numeric',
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

function renderStars(count) {
  const n = Math.max(1, Math.min(5, Number(count) || 3));
  return '★'.repeat(n) + '<span class="text-gray-300">' + '★'.repeat(5 - n) + '</span>';
}

export function renderMapScheduleView(container, snapshot, { onNavigateToPredict, showToast }) {
  destroyMapInstance(false);

  const { state } = snapshot;
  const circuits = state.meta.circuits || [];
  const races = state.races || {};

  const nextUpcoming = circuits.find((c) => {
    const r = races[formatRoundId(c.round)];
    return !r || r.status === 'upcoming';
  });
  const nextRoundNumber = nextUpcoming ? nextUpcoming.round : -1;

  container.innerHTML = `
    <div class="space-y-4">
      <!-- 頂部控制列 -->
      <section class="bg-white rounded-2xl p-4 shadow-sm border border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div class="flex items-center gap-2 bg-gray-100 p-1 rounded-xl self-start">
          <button type="button" id="btn-mode-map" class="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-black transition ${currentSubMode === 'map' ? 'bg-gray-900 text-white shadow' : 'text-gray-600 hover:text-gray-900'}">
            🗺️ 世界地圖模式
          </button>
          <button type="button" id="btn-mode-list" class="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-black transition ${currentSubMode === 'list' ? 'bg-gray-900 text-white shadow' : 'text-gray-600 hover:text-gray-900'}">
            📅 時間軸列表模式
          </button>
        </div>

        <div class="flex flex-col sm:items-end gap-1">
          <button type="button" id="btn-export-ics" class="bg-red-600 hover:bg-red-700 active:scale-95 transition text-white text-xs sm:text-sm font-black px-4 py-2.5 rounded-xl shadow flex items-center justify-center gap-1.5">
            📅 匯出整季防熬夜 .ics
          </button>
          <span class="text-[10px] font-bold text-gray-400">點任一分站亦可「📆 一鍵存進手機 Google 行事曆」</span>
        </div>
      </section>

      <!-- 地圖與圖例 -->
      ${
        currentSubMode === 'map'
          ? `<section class="bg-gray-900 rounded-2xl overflow-hidden shadow-md border border-gray-800">
              <div class="px-4 py-2.5 bg-gray-950/90 border-b border-gray-800 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-300 font-bold">
                <div class="flex items-center gap-1.5">
                  <button type="button" data-map-style="satellite" class="px-2.5 py-1 rounded-lg transition ${currentMapStyle === 'satellite' ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}">🛰️ 衛星實景</button>
                  <button type="button" data-map-style="voyager" class="px-2.5 py-1 rounded-lg transition ${currentMapStyle === 'voyager' ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}">🗺️ 彩色地圖</button>
                  <button type="button" data-map-style="dark" class="px-2.5 py-1 rounded-lg transition ${currentMapStyle === 'dark' ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}">🌑 暗黑競速</button>
                </div>
                <div class="flex items-center gap-3">
                  <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>已完賽</span>
                  <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse"></span>下一站</span>
                  <span class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-gray-800 border border-gray-300"></span>未來賽事</span>
                </div>
              </div>
              <div id="f1-world-map" class="w-full h-[460px] sm:h-[540px] z-0"></div>
            </section>`
          : `<section id="schedule-timeline-list" class="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
              ${circuits
                .map((c) => {
                  const r = races[formatRoundId(c.round)];
                  const status = r?.status || 'upcoming';
                  const isNext = c.round === nextRoundNumber;
                  const alarm = computeAntiAllNighterAlarmMinutes(c.raceDateTaipei);

                  const statusBadge =
                    status === 'completed'
                      ? '<span class="px-2 py-0.5 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-700">✅ 已完賽</span>'
                      : isNext
                        ? '<span class="px-2 py-0.5 rounded-full text-[11px] font-black bg-red-600 text-white animate-pulse">🔴 即將開跑 NEXT</span>'
                        : '<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-500">⏳ 未來賽事</span>';

                  return `
                    <div data-open-circuit="${c.round}" id="timeline-round-${c.round}"
                      class="cursor-pointer bg-white rounded-2xl p-4 shadow-sm border transition hover:shadow-md ${
                        isNext ? 'border-2 border-red-600 ring-2 ring-red-100' : 'border-gray-200'
                      }">
                      <div class="flex items-center justify-between gap-3">
                        <div class="flex items-center gap-3">
                          <div class="font-f1 text-xl w-11 text-center ${isNext ? 'text-red-600' : 'text-gray-400'}">R${String(c.round).padStart(2, '0')}</div>
                          <div class="text-2xl">${c.flag}</div>
                          <div>
                            <div class="font-black text-base text-gray-900">${c.name}</div>
                            <div class="text-xs text-gray-500 font-bold">${c.circuitName} · ${c.city}</div>
                            <div class="text-xs text-gray-700 font-bold mt-1">
                              🇹🇼 ${formatTaiwanFull(c.raceDateTaipei)}
                              ${alarm.isAntiAllNighter ? '<span class="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700">🌙 凌晨場(前晚21:00提醒)</span>' : ''}
                            </div>
                          </div>
                        </div>
                        <div class="flex flex-col items-end gap-1.5 shrink-0">
                          ${statusBadge}
                          <span class="text-xs font-black text-red-600">查看情報 ›</span>
                        </div>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </section>`
      }
    </div>

    <!-- 賽道情報卡片 Modal -->
    <div id="circuit-modal-backdrop" class="hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div id="circuit-modal-card" class="bg-white w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-2xl border border-gray-200"></div>
    </div>
  `;

  // 切換地圖樣式（衛星實景 / 彩色地圖 / 暗黑競速）
  container.querySelectorAll('[data-map-style]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentMapStyle = btn.dataset.mapStyle;
      renderMapScheduleView(container, snapshot, { onNavigateToPredict, showToast });
    });
  });

  // 切換地圖 / 列表模式
  container.querySelector('#btn-mode-map')?.addEventListener('click', () => {
    currentSubMode = 'map';
    renderMapScheduleView(container, snapshot, { onNavigateToPredict, showToast });
  });

  container.querySelector('#btn-mode-list')?.addEventListener('click', () => {
    currentSubMode = 'list';
    renderMapScheduleView(container, snapshot, { onNavigateToPredict, showToast });
  });

  // 防熬夜 .ics 匯出
  container.querySelector('#btn-export-ics')?.addEventListener('click', () => {
    const count = downloadUpcomingIcs(circuits, races);
    if (count > 0) {
      showToast(`📅 已匯出 ${count} 場未開賽分站至 F1_FAMILY_2027_Schedule.ics（凌晨場自動設為前晚 21:00 提醒）！`);
    } else {
      showToast('目前沒有剩餘未開賽的賽事可供匯出。', 'error');
    }
  });

  const openModal = (roundNumber) => {
    const circuit = circuits.find((c) => c.round === roundNumber);
    if (!circuit) return;
    openModalRound = roundNumber;
    openCircuitModal(container, circuit, snapshot, { onNavigateToPredict, showToast });
  };

  if (currentSubMode === 'map') {
    initLeafletWorldMap(container, circuits, races, nextRoundNumber, openModal);
  } else {
    container.querySelectorAll('[data-open-circuit]').forEach((card) => {
      card.addEventListener('click', () => openModal(Number(card.dataset.openCircuit)));
    });
    // 列表模式進入時自動平滑捲動至「即將開跑」分站並置中對齊
    if (nextRoundNumber > 0 && openModalRound === null) {
      requestAnimationFrame(() => {
        const nextEl = container.querySelector(`#timeline-round-${nextRoundNumber}`);
        nextEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
  }

  // 若狀態更新前有開啟賽道情報卡（例如寫入 AI 速報快取），保持開啟不中斷
  if (openModalRound !== null) {
    const activeCircuit = circuits.find((c) => c.round === openModalRound);
    if (activeCircuit) {
      openCircuitModal(container, activeCircuit, snapshot, { onNavigateToPredict, showToast });
    }
  }
}

function buildCurvedFlightArc(from, to, steps = 20) {
  const [lat1, lng1] = from;
  let [lat2, lng2] = to;
  // 若跨越國際換日線（經度差 > 180°），先不畫跨全圖長直線以維持美觀
  if (Math.abs(lng2 - lng1) > 180) {
    return null;
  }
  const midLat = (lat1 + lat2) / 2;
  const midLng = (lng1 + lng2) / 2;
  const dist = Math.hypot(lat2 - lat1, lng2 - lng1);
  const curveLat = midLat + Math.min(18, dist * 0.16);
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const lat = inv * inv * lat1 + 2 * inv * t * curveLat + t * t * lat2;
    const lng = inv * inv * lng1 + 2 * inv * t * midLng + t * t * lng2;
    pts.push([lat, lng]);
  }
  return pts;
}

function initLeafletWorldMap(container, circuits, races, nextRoundNumber, onOpenCircuit) {
  const mapEl = container.querySelector('#f1-world-map');
  if (!mapEl || typeof window.L === 'undefined') {
    if (mapEl) {
      mapEl.innerHTML =
        '<div class="h-full flex items-center justify-center text-gray-300 text-sm font-bold p-6 text-center">⚠️ 地圖套件載入中或離線無法載入 Leaflet，請切換至「📅 時間軸列表模式」瀏覽完整賽程。</div>';
    }
    return;
  }

  const L = window.L;
  leafletMap = L.map(mapEl, {
    center: [24, 15],
    zoom: 2,
    minZoom: 2,
    maxZoom: 12,
    worldCopyJump: true
  });

  if (currentMapStyle === 'satellite') {
    // 真實衛星地球底圖 + 國界與城市標籤疊加層
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
      maxZoom: 18
    }).addTo(leafletMap);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 18,
      opacity: 0.85
    }).addTo(leafletMap);
  } else if (currentMapStyle === 'voyager') {
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(leafletMap);
  } else {
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(leafletMap);
  }

  // 賽季弧形飛行路線虛線
  for (let i = 0; i < circuits.length - 1; i++) {
    const arc = buildCurvedFlightArc(
      [circuits[i].lat, circuits[i].lng],
      [circuits[i + 1].lat, circuits[i + 1].lng]
    );
    if (arc) {
      L.polyline(arc, {
        color: currentMapStyle === 'voyager' ? '#dc2626' : '#fbbf24',
        weight: 2,
        opacity: 0.72,
        dashArray: '5, 7'
      }).addTo(leafletMap);
    }
  }

  // 24 站編號圓標
  for (const c of circuits) {
    const r = races[formatRoundId(c.round)];
    const status = r?.status || 'upcoming';
    const isNext = c.round === nextRoundNumber;

    let dotCls = 'future';
    if (status === 'completed') dotCls = 'completed';
    else if (status === 'canceled') dotCls = 'canceled';
    else if (isNext) dotCls = 'upcoming-next';

    const size = isNext ? 26 : 22;
    const icon = L.divIcon({
      className: '',
      html: `<div class="f1-map-pin ${dotCls}" title="R${c.round} ${c.name}">${c.round}</div>`,
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2]
    });

    const marker = L.marker([c.lat, c.lng], { icon }).addTo(leafletMap);
    marker.bindTooltip(`R${c.round} ${c.flag} ${c.name}${c.sprint ? ' ⚡衝刺賽' : ''}`, {
      direction: 'top',
      offset: [0, -10]
    });
    marker.on('click', () => onOpenCircuit(c.round));
  }
}

async function openCircuitModal(container, circuit, snapshot, { onNavigateToPredict, showToast }) {
  const backdrop = container.querySelector('#circuit-modal-backdrop');
  const card = container.querySelector('#circuit-modal-card');
  if (!backdrop || !card) return;

  const roundId = formatRoundId(circuit.round);
  const raceDoc = snapshot.state.races?.[roundId] || {};
  const isCompleted = raceDoc.status === 'completed';

  const renderModalContent = (weatherState) => {
    let weatherHtml = '<div class="text-xs text-gray-400 font-bold py-2">⏳ 正在取得週末天氣預報...</div>';

    if (weatherState) {
      if (weatherState.mode === 'live_forecast' && Array.isArray(weatherState.days)) {
        weatherHtml = `
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <span class="text-xs font-black text-emerald-700">📡 Open-Meteo 即時週末預報（距開賽 ${weatherState.daysUntil} 天）</span>
              ${weatherState.rainAlert ? '<span class="px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-600 text-white animate-pulse">🌧️ 雨戰警報</span>' : ''}
            </div>
            <div class="grid grid-cols-3 gap-2">
              ${weatherState.days
                .map((d) =>
                  d.missing
                    ? `<div class="bg-gray-50 rounded-xl p-2.5 text-center border border-gray-200 text-xs text-gray-400 font-bold">${d.label}<br/>尚無資料</div>`
                    : `<div class="bg-gray-50 rounded-xl p-2.5 text-center border ${d.rainProb >= 40 ? 'border-blue-400 bg-blue-50/50' : 'border-gray-200'}">
                        <div class="text-[11px] font-black text-gray-600">${d.label}</div>
                        <div class="font-f1 text-base text-gray-900 mt-0.5">${d.tempMin}~${d.tempMax}°C</div>
                        <div class="text-[11px] font-bold ${d.rainProb >= 40 ? 'text-blue-700' : 'text-gray-500'} mt-0.5">💧 ${d.rainProb}% · 💨 ${d.windMax}km/h</div>
                      </div>`
                )
                .join('')}
            </div>
          </div>
        `;
      } else {
        const cl = weatherState.climate || circuit.climateFallback;
        weatherHtml = `
          <div class="bg-gray-50 rounded-xl p-3 border border-gray-200">
            <div class="flex items-center justify-between text-xs font-black text-gray-700 mb-1">
              <span>🌤️ 歷年 ${cl.month} 氣候特徵（開賽前 16 天自動切換即時預報）</span>
            </div>
            <div class="grid grid-cols-2 gap-2 text-xs font-bold text-gray-600 mt-1.5">
              <div>🌡️ 氣溫區間：<strong class="text-gray-900">${cl.tempRange}</strong></div>
              <div>💧 歷年降雨率：<strong class="text-gray-900">${cl.rainChance}</strong></div>
            </div>
            <div class="text-xs text-gray-500 mt-1">${cl.note}</div>
          </div>
        `;
      }
    }

    card.innerHTML = `
      <div class="carbon-header text-white p-5 flex items-start justify-between gap-3">
        <div>
          <div class="text-xs font-black text-red-400 uppercase tracking-widest">ROUND ${String(circuit.round).padStart(2, '0')} · ${circuit.country} ${circuit.city}</div>
          <h3 class="font-f1 text-2xl mt-0.5">${circuit.flag} ${circuit.name}</h3>
          <div class="text-xs text-gray-300 font-bold mt-1">${circuit.circuitName}</div>
        </div>
        <button type="button" id="btn-close-modal" class="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white font-black text-lg flex items-center justify-center shrink-0">✕</button>
      </div>

      <div class="p-5 space-y-4">
        <!-- 真實 GPS SVG 賽道輪廓與基本數據 -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center bg-gray-950 text-white rounded-2xl p-4">
          <div class="relative flex items-center justify-center bg-gray-900 rounded-xl p-3 border border-gray-800 overflow-hidden" style="background-image: radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px); background-size: 14px 14px;">
            <svg viewBox="0 0 240 160" class="w-56 h-40" aria-label="${circuit.circuitName} 真實賽道輪廓">
              <path d="${circuit.svgPath}" class="circuit-svg-asphalt"></path>
              <path d="${circuit.svgPath}" class="circuit-svg-path"></path>
              ${
                Array.isArray(circuit.startPoint)
                  ? `<circle cx="${circuit.startPoint[0]}" cy="${circuit.startPoint[1]}" r="4.5" fill="#10b981" stroke="#ffffff" stroke-width="2"></circle>`
                  : ''
              }
            </svg>
            <span class="absolute bottom-2 right-2.5 text-[10px] font-bold text-gray-400">🟢 起跑線 · GPS 實測輪廓</span>
          </div>
          <div class="space-y-2 text-xs">
            <div class="flex justify-between border-b border-gray-800 pb-1.5">
              <span class="text-gray-400">正賽台灣時間</span>
              <span class="font-black text-white">${formatTaiwanFull(circuit.raceDateTaipei)}</span>
            </div>
            <div class="flex justify-between border-b border-gray-800 pb-1.5">
              <span class="text-gray-400">單圈長度 / 圈數</span>
              <span class="font-black text-white">${circuit.lengthKm} km · ${circuit.laps} 圈</span>
            </div>
            <div class="flex flex-wrap gap-1.5 pt-1">
              ${circuit.tags.map((tag) => `<span class="px-2 py-0.5 rounded bg-red-600/20 text-red-300 border border-red-500/30 font-bold">${tag}</span>`).join('')}
            </div>
          </div>
        </div>

        <!-- 過往歷史數據儀表板（附真實樣本來源與場次） -->
        <div class="grid grid-cols-3 gap-2.5">
          <div class="bg-gray-50 rounded-xl p-3 text-center border border-gray-200">
            <div class="text-[11px] font-bold text-gray-500">實體安全車率</div>
            <div class="font-f1 text-2xl text-red-600 mt-0.5">${circuit.scRate}%</div>
            <div class="text-[10px] font-bold text-gray-400 mt-0.5">${circuit.scSample || '歷史統計'}</div>
          </div>
          <div class="bg-gray-50 rounded-xl p-3 text-center border border-gray-200">
            <div class="text-[11px] font-bold text-gray-500">桿位奪冠率</div>
            <div class="font-f1 text-2xl text-gray-900 mt-0.5">${circuit.poleWinRate}%</div>
            <div class="text-[10px] font-bold text-gray-400 mt-0.5">${circuit.poleSample || '歷史統計'}</div>
          </div>
          <div class="bg-gray-50 rounded-xl p-3 text-center border border-gray-200">
            <div class="text-[11px] font-bold text-gray-500">超車難易度</div>
            <div class="text-base text-amber-500 mt-1 tracking-tighter">${renderStars(circuit.overtakingDifficulty)}</div>
            <div class="text-[10px] font-bold text-gray-400 mt-0.5">賽道特性評級</div>
          </div>
        </div>

        <!-- 週末天氣預報 -->
        <div>${weatherHtml}</div>

        <!-- 靜態賽道戰術與預測建議（0 延遲，搭配 Open-Meteo 週日雨戰自動偵測） -->
        <div class="bg-red-50/70 rounded-2xl p-4 border border-red-200 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="text-xs font-black text-red-800">📋 賽道戰術與預測建議</div>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-red-700 border border-red-200">⚡ 即時戰術庫</span>
          </div>
          <p class="text-xs text-gray-800 leading-relaxed font-bold">${circuit.tacticalTip || circuit.defaultBrief}</p>
          ${
            weatherState?.rainAlert
              ? `<div class="rounded-xl p-3 bg-blue-600 text-white text-xs font-black shadow-sm leading-relaxed">
                  🌧️ 偵測到雨戰高機率（週日降雨 ≥ 40%）：建議適度調高安全車次數與退賽總數預測，冷門車手進 P10 機率大增！
                </div>`
              : ''
          }
        </div>

        <!-- 底部快速操作 -->
        <div class="flex flex-col sm:flex-row gap-2 pt-1">
          <a href="${buildGoogleCalendarUrl(circuit)}" target="_blank" rel="noopener noreferrer"
            class="sm:flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black text-sm py-3 px-4 rounded-xl shadow active:scale-95 transition text-center flex items-center justify-center gap-1.5">
            📆 加入手機 Google 行事曆
          </a>
          <button type="button" id="btn-modal-go-predict" class="sm:flex-1 bg-red-600 hover:bg-red-700 text-white font-black text-sm py-3 px-4 rounded-xl shadow active:scale-95 transition">
            🏁 前往本站${isCompleted ? '查看結算明細' : '填寫預測'}
          </button>
        </div>
      </div>
    `;

    card.querySelector('#btn-close-modal')?.addEventListener('click', () => {
      openModalRound = null;
      backdrop.classList.add('hidden');
    });

    card.querySelector('#btn-modal-go-predict')?.addEventListener('click', () => {
      openModalRound = null;
      backdrop.classList.add('hidden');
      onNavigateToPredict(circuit.round);
    });
  };

  backdrop.classList.remove('hidden');
  backdrop.onclick = (e) => {
    if (e.target === backdrop) {
      openModalRound = null;
      backdrop.classList.add('hidden');
    }
  };

  renderModalContent(null);
  const weather = await fetchCircuitWeekendWeather(circuit);
  renderModalContent(weather);
}
