import { normalizeMembers, renderAvatarHtml } from '../data/familyData.js';
import { calculateSeasonStandings } from '../engine/scoringEngine.js';
import { calculateMagicNumber, runMonteCarloSimulation } from '../engine/monteCarlo.js';
import { formatRoundId } from '../data/circuitsData.js';

let evChartInstance = null;

export function destroyLeaderboardChart() {
  if (evChartInstance) {
    evChartInstance.destroy();
    evChartInstance = null;
  }
}

export function renderLeaderboardView(container, snapshot, { onNavigateToPredict }) {
  destroyLeaderboardChart();

  const { state } = snapshot;
  const circuits = state.meta.circuits || [];
  const races = state.races || {};
  const rankHistory = state.rankHistory || null;

  const { standings, completedCount } = calculateSeasonStandings(races);
  const remainingRaces = circuits.filter((c) => {
    const r = races[formatRoundId(c.round)];
    return !r || r.status === 'upcoming';
  }).length;

  const magic = calculateMagicNumber(standings, remainingRaces);
  const sim = runMonteCarloSimulation(standings, remainingRaces, 5000);

  const members = normalizeMembers(state.meta.members);
  const memberById = Object.fromEntries(members.map((m) => [m.id, m]));
  const nextCircuit =
    circuits.find((c) => {
      const r = races[formatRoundId(c.round)];
      return !r || r.status === 'upcoming';
    }) || circuits[circuits.length - 1];

  const cardsHtml = standings
    .map((entry) => {
      const member = memberById[entry.memberId];
      const prob = sim.probabilities[entry.memberId] ?? 0;

      // 名次變動與奪冠機率漲跌幅比對
      const prevRank = rankHistory?.ranks?.[entry.memberId];
      const prevProb = rankHistory?.probabilities?.[entry.memberId];
      const hasHistory = Boolean(rankHistory && completedCount > 0 && typeof prevRank === 'number');

      let glowClass = 'border border-gray-200';
      let ribbonHtml = '';
      if (hasHistory && entry.rank < prevRank) {
        glowClass = 'overtake-glow';
        ribbonHtml = `<div class="rank-change-ribbon bg-emerald-600 text-white">🔼 P${entry.rank}</div>`;
      } else if (hasHistory && entry.rank > prevRank) {
        glowClass = 'drop-glow';
        ribbonHtml = `<div class="rank-change-ribbon bg-red-600 text-white">🔽 P${entry.rank}</div>`;
      }

      let probDeltaHtml = '<span class="text-xs text-gray-400 font-bold">--</span>';
      if (hasHistory && typeof prevProb === 'number') {
        const diff = Number((prob - prevProb).toFixed(1));
        if (diff > 0) {
          probDeltaHtml = `<span class="text-xs font-black text-emerald-600">🔼 +${diff.toFixed(1)}%</span>`;
        } else if (diff < 0) {
          probDeltaHtml = `<span class="text-xs font-black text-red-600">🔽 ${diff.toFixed(1)}%</span>`;
        } else {
          probDeltaHtml = `<span class="text-xs font-bold text-gray-400">➖ 0.0%</span>`;
        }
      }

      // P1 右上角顯示封王魔術數字
      let magicBadgeHtml = '';
      if (entry.rank === 1 && standings[0].memberId === entry.memberId) {
        if (magic.clinched) {
          magicBadgeHtml = `
            <span class="clinched-badge inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black text-white shadow">
              👑 已封王
            </span>`;
        } else {
          magicBadgeHtml = `
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-gray-900 text-amber-400 border border-amber-400/40 shadow-sm" title="魔術數字 = (P2分數 + 剩餘場數×150) - P1分數 + 1">
              🔥 M${magic.value}
            </span>`;
        }
      }

      const rankColor =
        entry.rank === 1
          ? 'text-red-600'
          : entry.rank === 2
            ? 'text-gray-800'
            : entry.rank === 3
              ? 'text-amber-700'
              : 'text-gray-500';

      return `
        <div class="relative bg-white rounded-2xl p-5 shadow-sm transition-all ${glowClass}">
          ${ribbonHtml}
          <div class="flex items-start justify-between gap-2">
            <div class="flex items-center gap-3">
              <div class="font-f1 text-3xl ${rankColor} leading-none w-10">P${entry.rank}</div>
              ${renderAvatarHtml(member, 'md')}
              <div>
                <div class="text-lg font-black text-gray-900 leading-tight">${member.nickname}</div>
                <div class="text-xs text-gray-500 font-bold mt-0.5">
                  單站最高 ${entry.bestRaceScore} 分 · 🦄 獨中 ${entry.soloBonuses} 次
                </div>
              </div>
            </div>
            <div class="flex flex-col items-end gap-1">
              ${magicBadgeHtml}
            </div>
          </div>

          <div class="mt-4 pt-4 border-t border-gray-100 flex items-end justify-between">
            <div>
              <div class="text-[11px] font-bold uppercase tracking-wider text-gray-400">2027 賽季總積分</div>
              <div class="flex items-baseline gap-1.5">
                <span class="font-f1 text-4xl text-gray-900">${entry.totalPoints}</span>
                <span class="text-xs font-black text-gray-400">PTS</span>
              </div>
            </div>

            <div class="text-right">
              <div class="text-[11px] font-bold text-gray-400">蒙地卡羅奪冠機率</div>
              <div class="flex items-baseline justify-end gap-1.5">
                <span class="font-f1 text-2xl" style="color: ${member.color};">${prob.toFixed(1)}%</span>
                ${probDeltaHtml}
              </div>
            </div>
          </div>

          <div class="mt-3 w-full bg-gray-100 rounded-full h-2 overflow-hidden">
            <div class="h-2 rounded-full transition-all duration-700" style="width: ${Math.min(100, prob)}%; background-color: ${member.color};"></div>
          </div>

          ${
            entry.grandSlams > 0 || entry.podiumSweeps > 0
              ? `<div class="mt-2.5 flex flex-wrap gap-1.5">
                  ${entry.grandSlams > 0 ? `<span class="text-[11px] font-black px-2 py-0.5 rounded bg-amber-100 text-amber-800">👑 大滿貫 ×${entry.grandSlams}</span>` : ''}
                  ${entry.podiumSweeps > 0 ? `<span class="text-[11px] font-black px-2 py-0.5 rounded bg-red-100 text-red-700">🏆 頒獎台全中 ×${entry.podiumSweeps}</span>` : ''}
                </div>`
              : ''
          }
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="space-y-5">
      <!-- 頂部賽季進度橫幅 -->
      <section class="carbon-header text-white rounded-2xl p-5 shadow-md border-l-4 border-red-600 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div class="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-red-400">
            <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            2027 WORLD CHAMPIONSHIP STANDINGS
          </div>
          <h2 class="font-f1 text-2xl sm:text-3xl mt-1">🏆 家族總積分排行榜</h2>
          <p class="text-xs sm:text-sm text-gray-300 mt-1">
            已完賽 <strong class="text-white">${completedCount}</strong> / ${circuits.length} 站 · 剩餘 <strong class="text-red-400">${remainingRaces}</strong> 站 · 所有積分由已結算分站明細即時重算
          </p>
        </div>
        ${
          nextCircuit
            ? `<button id="btn-go-next-race" class="shrink-0 bg-red-600 hover:bg-red-700 active:scale-95 transition text-white font-black text-sm px-4 py-3 rounded-xl shadow flex items-center justify-center gap-2">
                <span>🏁 前往 R${nextCircuit.round} ${nextCircuit.name}</span>
              </button>`
            : ''
        }
      </section>

      <!-- 4 位家族成員動態積分卡片（手機 1 欄、電腦 2x2 網格） -->
      <section class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${cardsHtml}
      </section>

      <!-- 蒙地卡羅模擬器與 Chart.js 期望值分佈圖 -->
      <section class="bg-white rounded-2xl p-5 shadow-sm border border-gray-200">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h3 class="text-base sm:text-lg font-black text-gray-900 flex items-center gap-2">
              📊 2027 單場得分期望值分佈 (Monte Carlo 5,000 次)
            </h3>
            <p class="text-xs text-gray-500 mt-0.5">
              確定性 LCG 種子：<code class="bg-gray-100 px-1.5 py-0.5 rounded font-mono text-gray-700">#${sim.seed}</code> · 單場預期得分 (EV)：<strong class="text-red-600">${sim.expectedValue} 分</strong>
            </p>
          </div>
          <span class="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-gray-100 text-gray-600 self-start sm:self-auto">
            單場理論上限 150 分
          </span>
        </div>

        <div class="relative h-60 w-full">
          <canvas id="ev-distribution-chart"></canvas>
        </div>
      </section>
    </div>
  `;

  const nextBtn = container.querySelector('#btn-go-next-race');
  if (nextBtn && nextCircuit) {
    nextBtn.addEventListener('click', () => onNavigateToPredict(nextCircuit.round));
  }

  // 繪製 Chart.js 單場期望值分佈直條圖
  const canvas = container.querySelector('#ev-distribution-chart');
  if (canvas && typeof window.Chart !== 'undefined') {
    evChartInstance = new window.Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: sim.evLabels.map((l) => `${l} 分`),
        datasets: [
          {
            label: '落點機率 (%)',
            data: sim.evPercentages,
            backgroundColor: [
              'rgba(156, 163, 175, 0.75)',
              'rgba(55, 65, 81, 0.8)',
              'rgba(220, 38, 38, 0.88)',
              'rgba(239, 68, 68, 0.78)',
              'rgba(245, 158, 11, 0.82)',
              'rgba(16, 185, 129, 0.82)',
              'rgba(124, 58, 237, 0.85)'
            ],
            borderRadius: 8,
            borderSkipped: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` 出現機率：${ctx.raw}%`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { callback: (v) => `${v}%`, font: { weight: 'bold' } },
            grid: { color: 'rgba(0,0,0,0.05)' }
          },
          x: {
            ticks: { font: { weight: 'bold' } },
            grid: { display: false }
          }
        }
      }
    });
  }
}
