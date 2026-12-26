import { storageService } from './services/storageService.js';
import { renderLeaderboardView, destroyLeaderboardChart } from './ui/leaderboardView.js';
import { renderPredictView, clearPredictWindowTimer } from './ui/predictView.js';
import { renderMapScheduleView, destroyMapInstance } from './ui/mapScheduleView.js';
import { renderSettingsView } from './ui/settingsView.js';

let activeTab = 'leaderboard'; // 'leaderboard' | 'predict' | 'map' | 'settings'
let selectedRound = null;
let latestSnapshot = null;
let toastTimer = null;

function showToast(message, type = 'info') {
  const el = document.getElementById('app-toast');
  if (!el) return;
  el.textContent = message;
  el.className = `fixed top-4 right-4 left-4 sm:left-auto sm:max-w-md z-[60] px-4 py-3 rounded-2xl text-xs sm:text-sm font-black shadow-2xl transition-all ${
    type === 'error' ? 'bg-red-700 text-white' : 'bg-gray-900 text-white border-l-4 border-red-600'
  }`;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 4200);
}

function updateNavIndicators() {
  document.querySelectorAll('[data-nav-tab]').forEach((btn) => {
    const tab = btn.dataset.navTab;
    const isActive = tab === activeTab;
    if (btn.dataset.navDevice === 'desktop') {
      btn.className = `px-4 py-2 rounded-xl text-sm font-black transition ${
        isActive ? 'bg-red-600 text-white shadow' : 'text-gray-300 hover:text-white hover:bg-white/10'
      }`;
    } else {
      btn.className = `flex-1 flex flex-col items-center justify-center py-2 transition ${
        isActive ? 'text-red-600 font-black' : 'text-gray-500 font-bold'
      }`;
    }
  });
}

function updateSyncBadge(snapshot) {
  const badge = document.getElementById('sync-mode-badge');
  if (!badge) return;
  if (snapshot.mode === 'firebase') {
    badge.className = 'text-[11px] font-black px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30';
    badge.textContent = '☁️ 雲端同步';
  } else {
    badge.className = 'text-[11px] font-black px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30';
    badge.textContent = '💾 本機離線模式';
  }
}

function navigateTo(tab, roundNumber = null) {
  if (roundNumber !== null) selectedRound = roundNumber;
  activeTab = tab;
  updateNavIndicators();
  renderCurrentView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderCurrentView() {
  const root = document.getElementById('app-view-root');
  if (!root || !latestSnapshot) return;

  if (activeTab !== 'leaderboard') destroyLeaderboardChart();
  if (activeTab !== 'predict') clearPredictWindowTimer();
  if (activeTab !== 'map') destroyMapInstance();

  try {
    switch (activeTab) {
      case 'leaderboard':
        renderLeaderboardView(root, latestSnapshot, {
          onNavigateToPredict: (round) => navigateTo('predict', round)
        });
        break;
      case 'predict':
        renderPredictView(root, latestSnapshot, {
          selectedRound,
          onSelectRound: (round) => {
            selectedRound = round;
            renderCurrentView();
          },
          onSettledNavigate: () => navigateTo('leaderboard'),
          showToast
        });
        break;
      case 'map':
        renderMapScheduleView(root, latestSnapshot, {
          onNavigateToPredict: (round) => navigateTo('predict', round),
          showToast
        });
        break;
      case 'settings':
        renderSettingsView(root, latestSnapshot, {
          showToast,
          onNavigateToLeaderboard: () => navigateTo('leaderboard')
        });
        break;
      default:
        navigateTo('leaderboard');
    }
  } catch (err) {
    console.error('View render error:', err);
    root.innerHTML = `
      <div class="bg-white rounded-2xl p-6 border-2 border-red-500 text-center space-y-2">
        <div class="text-2xl">⚠️</div>
        <div class="font-black text-red-700">畫面渲染發生異常，已自動攔截避免白屏</div>
        <div class="text-xs text-gray-500 font-mono">${err?.message || 'Unknown error'}</div>
      </div>
    `;
  }
}

async function bootstrap() {
  document.querySelectorAll('[data-nav-tab]').forEach((btn) => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.navTab));
  });

  storageService.subscribe((snap) => {
    latestSnapshot = snap;
    updateSyncBadge(snap);
    renderCurrentView();
  });

  updateNavIndicators();
  await storageService.init();
}

bootstrap();
