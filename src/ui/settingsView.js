import { storageService, getRuntimeConfig, saveRuntimeConfig } from '../services/storageService.js';
import {
  ANIMAL_AVATARS,
  FOOD_AVATARS,
  AVATAR_COLORS,
  generateRandomNickname,
  normalizeMembers,
  renderAvatarHtml,
  compressAvatarFile
} from '../data/familyData.js';
import { DEFAULT_DRIVERS_2027, DEFAULT_TEAMS_2027 } from '../data/driversData.js';
import { DEFAULT_CIRCUITS_2027 } from '../data/circuitsData.js';

// 記錄每位成員目前展開的頭像圖示分類（'animal' | 'food'）
const iconTabByMember = {};

export function renderSettingsView(container, snapshot, { showToast, onNavigateToLeaderboard }) {
  const { mode, user, initError, state } = snapshot;
  const cfg = getRuntimeConfig();
  const members = normalizeMembers(state.meta.members);
  const fbConfigStr = cfg.firebaseConfig ? JSON.stringify(cfg.firebaseConfig, null, 2) : '';

  const memberEditorsHtml = members
    .map((m, idx) => {
      const activeTab = iconTabByMember[m.id] || 'animal';
      const iconPool = activeTab === 'food' ? FOOD_AVATARS : ANIMAL_AVATARS;
      const hasPhoto = m.avatarType === 'image' && Boolean(m.avatarImage);
      const photoSizeKB = hasPhoto ? (m.avatarImage.length / 1024).toFixed(1) : null;

      return `
        <div class="rounded-2xl p-4 border border-gray-200 bg-gray-50/70 space-y-3" data-member-editor="${m.id}">
          <div class="flex items-center gap-3">
            ${renderAvatarHtml(m, 'lg')}
            <div class="flex-1 min-w-0 space-y-1.5">
              <div class="text-[11px] font-black text-gray-400 uppercase tracking-wider">車手席位 #${idx + 1}</div>
              <div class="flex items-center gap-1.5">
                <input type="text" maxlength="16" value="${m.nickname.replace(/"/g, '&quot;')}" data-nick-input="${m.id}"
                  placeholder="輸入匿名暱稱"
                  class="flex-1 min-w-0 text-sm font-black px-3 py-2 rounded-xl border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-red-500" />
                <button type="button" data-action="random-nick" data-member="${m.id}"
                  class="shrink-0 px-2.5 py-2 rounded-xl bg-gray-900 hover:bg-black text-white text-xs font-black active:scale-95 transition"
                  title="隨機匿名產生器">🎲 隨機</button>
              </div>
            </div>
          </div>

          <!-- 上傳大頭照 / 切換圖示模式 -->
          <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-200/80">
            <div class="flex items-center gap-1.5">
              <label class="cursor-pointer inline-flex items-center gap-1.5 text-xs font-black px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white active:scale-95 transition">
                <span>📷 上傳大頭照</span>
                <input type="file" accept="image/*" class="hidden" data-upload-avatar="${m.id}" />
              </label>
              ${
                hasPhoto
                  ? `<button type="button" data-action="clear-photo" data-member="${m.id}"
                      class="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 transition">
                      🗑️ 改回圖示
                    </button>`
                  : ''
              }
            </div>
            <span class="text-[11px] font-bold text-gray-400">
              ${hasPhoto ? `✅ 160×160 · ${photoSizeKB} KB` : '自動壓縮 ≤ 30KB 免費雲端同步'}
            </span>
          </div>

          <!-- 主題背景色選擇 -->
          <div class="flex items-center justify-between gap-2">
            <span class="text-[11px] font-black text-gray-500">頭像主題色</span>
            <div class="flex items-center gap-1.5">
              ${AVATAR_COLORS.map(
                (c) => `
                  <button type="button" data-action="pick-color" data-member="${m.id}" data-color="${c.hex}"
                    class="w-6 h-6 rounded-full border-2 transition ${m.color === c.hex ? 'border-gray-900 scale-110 shadow' : 'border-white opacity-80 hover:opacity-100'}"
                    style="background-color: ${c.hex};" title="${c.label}"></button>
                `
              ).join('')}
            </div>
          </div>

          <!-- 預設圖示庫：動物 / 食物雙分類 -->
          <div class="bg-white rounded-xl p-2.5 border border-gray-200 space-y-2">
            <div class="flex items-center gap-1.5">
              <button type="button" data-action="switch-icon-tab" data-member="${m.id}" data-tab="animal"
                class="text-xs font-black px-2.5 py-1 rounded-lg transition ${activeTab === 'animal' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}">
                🐾 動物 (${ANIMAL_AVATARS.length})
              </button>
              <button type="button" data-action="switch-icon-tab" data-member="${m.id}" data-tab="food"
                class="text-xs font-black px-2.5 py-1 rounded-lg transition ${activeTab === 'food' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}">
                🍔 食物 (${FOOD_AVATARS.length})
              </button>
            </div>
            <div class="grid grid-cols-10 gap-1">
              ${iconPool
                .map((emoji) => {
                  const isSelected = !hasPhoto && m.avatarIcon === emoji;
                  return `
                    <button type="button" data-action="pick-icon" data-member="${m.id}" data-icon="${emoji}"
                      class="h-8 rounded-lg flex items-center justify-center text-lg transition ${
                        isSelected ? 'bg-red-100 ring-2 ring-red-600 scale-105' : 'hover:bg-gray-100'
                      }">
                      ${emoji}
                    </button>
                  `;
                })
                .join('')}
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  container.innerHTML = `
    <div class="space-y-5">
      <!-- 成員身分與頭像設定 -->
      <section class="bg-white rounded-2xl p-5 shadow-sm border border-gray-200 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 class="font-f1 text-xl text-gray-900">🎭 成員身分與頭像設定</h2>
            <p class="text-xs text-gray-500 font-bold mt-0.5">
              自訂 4 位參賽者的匿名暱稱、動物／食物圖示或上傳大頭照（自動裁切壓縮至 160×160 ≤ 30KB，修改即時同步排行榜與預測盤）。
            </p>
          </div>
          <button type="button" id="btn-save-all-nicks" class="shrink-0 bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2 rounded-xl shadow active:scale-95 transition">
            💾 儲存暱稱變更
          </button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          ${memberEditorsHtml}
        </div>
      </section>

      <!-- 雲端同步與 Firebase 狀態 -->
      <section class="bg-white rounded-2xl p-5 shadow-sm border border-gray-200 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 class="font-f1 text-xl text-gray-900">⚙️ 系統設定與雲端連線</h2>
            <p class="text-xs text-gray-500 font-bold mt-0.5">
              目前模式：
              ${
                mode === 'firebase'
                  ? '<span class="text-emerald-600 font-black">☁️ Firebase Cloud Firestore 即時同步</span>'
                  : '<span class="text-amber-600 font-black">💾 本機離線模式 (localStorage 自動降級)</span>'
              }
            </p>
          </div>
          ${
            mode === 'firebase'
              ? user
                ? `<div class="flex items-center gap-2">
                    <span class="text-xs font-bold text-gray-700">👤 ${user.email || user.displayName}</span>
                    <button type="button" id="btn-fb-logout" class="text-xs font-black px-3 py-1.5 rounded-lg bg-gray-200 hover:bg-gray-300">登出</button>
                  </div>`
                : `<button type="button" id="btn-fb-login" class="text-xs font-black px-4 py-2 rounded-xl bg-gray-900 text-white hover:bg-black">🔑 Google 登入（白名單帳號）</button>`
              : ''
          }
        </div>

        <div class="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs font-bold text-blue-900 leading-relaxed">
          💡 <strong>全成員代填權限說明</strong>：Firestore 白名單只需填入「<strong>有 Gmail 且會負責登入操作的人（1～4 組皆可）</strong>」，沒有 Gmail 的成員不需填寫信箱！只要登入任一白名單帳號（或於本機離線模式），即可在「🏁 預測」頁面自由幫全部 4 位成員代填、隨機抽取、鎖單與解鎖。
        </div>

        ${initError ? `<div class="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs font-bold text-amber-800">⚠️ ${initError}</div>` : ''}

        <div class="pt-2 border-t border-gray-100 space-y-3">
          <div>
            <label class="block text-xs font-black text-gray-700 mb-1">🔥 Firebase Config JSON（留空即使用本機離線模式）</label>
            <textarea id="input-fb-config" rows="6" placeholder='{"apiKey":"...","authDomain":"...","projectId":"...","appId":"..."}'
              class="w-full font-mono text-xs p-3 rounded-xl border border-gray-300 bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-500">${fbConfigStr}</textarea>
          </div>
          <button type="button" id="btn-save-runtime-cfg" class="w-full sm:w-auto px-5 bg-gray-900 hover:bg-black text-white text-xs font-black py-2.5 rounded-xl active:scale-95 transition">
            💾 儲存 Firebase 連線設定並套用
          </button>
        </div>
      </section>

      <!-- 開發測試區 -->
      <section class="bg-white rounded-2xl p-5 shadow-sm border-2 border-indigo-200 space-y-3">
        <h3 class="font-black text-base text-gray-900">🧪 休賽期開發與預覽測試區</h3>
        <p class="text-xs text-gray-600 font-medium leading-relaxed">
          一鍵注入 R1、R2 完整測試預測與模擬賽果（含大滿貫、頒獎台全中、並列超車王、首退連環撞、🦄 獨中獎與名次升降歷史），立即體驗排行榜動畫、魔術數字與 Chart.js 期望值圖表。
        </p>
        <div class="flex flex-wrap gap-2.5">
          <button type="button" id="btn-inject-demo" class="bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-black px-4 py-2.5 rounded-xl shadow active:scale-95 transition">
            🧪 一鍵注入測試預測與模擬賽果
          </button>
          <a href="./tests/test-runner.html" target="_blank" class="bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs sm:text-sm font-black px-4 py-2.5 rounded-xl transition inline-flex items-center gap-1">
            ✅ 開啟算分引擎單元測試頁 ↗
          </a>
        </div>
      </section>

      <!-- 2027 車手陣容與賽程 JSON 快速編輯／匯入 -->
      <section class="bg-white rounded-2xl p-5 shadow-sm border border-gray-200 space-y-4">
        <div>
          <h3 class="font-black text-base text-gray-900">📝 2027 車手陣容 / 賽程 JSON 快速匯入與編輯</h3>
          <p class="text-xs text-gray-500 font-bold mt-0.5">開季前官方若有車手異動或賽程微調，可直接貼上 JSON 立即套用（同步寫入 Firestore 或 localStorage）。</p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="text-xs font-black text-gray-700">車手與車隊名單 JSON (drivers + teams)</label>
              <button type="button" id="btn-restore-drivers" class="text-[11px] font-bold text-red-600 hover:underline">還原 2027 預設</button>
            </div>
            <textarea id="input-drivers-json" rows="8" class="w-full font-mono text-[11px] p-3 rounded-xl border border-gray-300 bg-gray-50 focus:bg-white">${JSON.stringify({ teams: state.meta.teams, drivers: state.meta.drivers }, null, 2)}</textarea>
            <button type="button" id="btn-save-drivers" class="mt-2 w-full bg-gray-900 hover:bg-black text-white text-xs font-black py-2 rounded-xl">套用車手與車隊名單</button>
          </div>

          <div>
            <div class="flex items-center justify-between mb-1">
              <label class="text-xs font-black text-gray-700">2027 賽程表 JSON (circuits)</label>
              <button type="button" id="btn-restore-circuits" class="text-[11px] font-bold text-red-600 hover:underline">還原 2027 預設</button>
            </div>
            <textarea id="input-circuits-json" rows="8" class="w-full font-mono text-[11px] p-3 rounded-xl border border-gray-300 bg-gray-50 focus:bg-white">${JSON.stringify(state.meta.circuits, null, 2)}</textarea>
            <button type="button" id="btn-save-circuits" class="mt-2 w-full bg-gray-900 hover:bg-black text-white text-xs font-black py-2 rounded-xl">套用 2027 賽程表</button>
          </div>
        </div>
      </section>

      <!-- 安全重置區（雙重確認） -->
      <section class="bg-red-50 rounded-2xl p-5 border border-red-200 space-y-3">
        <h3 class="font-black text-base text-red-800">⚠️ 危險操作：安全重置賽季資料</h3>
        <p class="text-xs text-red-700 font-bold">清除所有分站的預測、已結算賽果與排名歷史（保留成員頭像暱稱、車手名單與賽程設定）。此動作需雙重確認。</p>
        <div class="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <input id="input-reset-confirm" type="text" placeholder="請輸入 RESET 2027 以啟用重置按鈕"
            class="text-xs font-mono font-bold px-3 py-2.5 rounded-xl border border-red-300 bg-white focus:outline-none focus:ring-2 focus:ring-red-600 sm:w-64" />
          <button type="button" id="btn-reset-season" class="bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2.5 rounded-xl active:scale-95 transition">
            🗑️ 重置所有 2027 預測與積分
          </button>
        </div>
      </section>
    </div>
  `;

  // 協助更新單一成員並同步至 Firestore / localStorage
  const updateMember = async (memberId, patch, toastMsg = '') => {
    const nextMembers = members.map((m) => (m.id === memberId ? { ...m, ...patch } : m));
    try {
      await storageService.updateSeasonMeta({ members: nextMembers });
      if (toastMsg) showToast(toastMsg);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // 儲存全部暱稱輸入框
  container.querySelector('#btn-save-all-nicks')?.addEventListener('click', async () => {
    const nextMembers = members.map((m) => {
      const input = container.querySelector(`[data-nick-input="${m.id}"]`);
      const val = input ? input.value.trim() : m.nickname;
      return { ...m, nickname: val || m.nickname };
    });
    try {
      await storageService.updateSeasonMeta({ members: nextMembers });
      showToast('✅ 成員匿名暱稱已儲存並即時同步！');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  // 暱稱失焦自動儲存
  container.querySelectorAll('[data-nick-input]').forEach((input) => {
    input.addEventListener('change', async () => {
      const memberId = input.dataset.nickInput;
      const val = input.value.trim();
      if (!val) return;
      await updateMember(memberId, { nickname: val }, `✅ 暱稱已更新為「${val}」`);
    });
  });

  // 成員卡片按鈕互動（隨機暱稱、切換動物/食物分類、選擇圖示、選擇主題色、清除照片）
  container.querySelectorAll('[data-action]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const action = btn.dataset.action;
      const memberId = btn.dataset.member;

      if (action === 'random-nick') {
        const nick = generateRandomNickname();
        await updateMember(memberId, { nickname: nick }, `🎲 隨機暱稱：「${nick}」`);
      } else if (action === 'switch-icon-tab') {
        iconTabByMember[memberId] = btn.dataset.tab;
        renderSettingsView(container, snapshot, { showToast, onNavigateToLeaderboard });
      } else if (action === 'pick-icon') {
        await updateMember(memberId, { avatarType: 'icon', avatarIcon: btn.dataset.icon });
      } else if (action === 'pick-color') {
        await updateMember(memberId, { color: btn.dataset.color });
      } else if (action === 'clear-photo') {
        await updateMember(memberId, { avatarType: 'icon', avatarImage: '' }, '🗑️ 已清除大頭照並切回圖示模式');
      }
    });
  });

  // 上傳大頭照（HTML5 Canvas 160x160 裁切壓縮 <= 30KB）
  container.querySelectorAll('[data-upload-avatar]').forEach((input) => {
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;
      const memberId = input.dataset.uploadAvatar;
      try {
        const { dataUrl, sizeKB } = await compressAvatarFile(file);
        await updateMember(
          memberId,
          { avatarType: 'image', avatarImage: dataUrl },
          `📷 大頭照已自動裁切壓縮 (${sizeKB} KB) 並同步完成！`
        );
      } catch (err) {
        showToast(err.message || '圖片處理失敗', 'error');
      }
    });
  });

  // Firebase 登入/登出
  container.querySelector('#btn-fb-login')?.addEventListener('click', async () => {
    try {
      await storageService.signInWithGoogle();
      showToast('✅ Google 登入成功！可自由為全部 4 位成員填寫與鎖單。');
    } catch (err) {
      showToast(`登入失敗：${err.message}`, 'error');
    }
  });

  container.querySelector('#btn-fb-logout')?.addEventListener('click', async () => {
    await storageService.signOutUser();
    showToast('已登出帳號');
  });

  // 儲存 Firebase 連線設定
  container.querySelector('#btn-save-runtime-cfg')?.addEventListener('click', async () => {
    const rawFb = container.querySelector('#input-fb-config').value.trim();

    let firebaseConfig = null;
    if (rawFb) {
      try {
        firebaseConfig = JSON.parse(rawFb);
      } catch {
        showToast('Firebase Config JSON 格式錯誤，請檢查引號與大括號！', 'error');
        return;
      }
    }

    saveRuntimeConfig({ firebaseConfig });
    await storageService.init();
    showToast('✅ Firebase 連線設定已儲存並重新套用！');
  });

  // 注入測試資料
  container.querySelector('#btn-inject-demo')?.addEventListener('click', async () => {
    await storageService.injectDemoTestData();
    showToast('🧪 已注入 R1/R2 測試賽果與 R3 隨機預測！前往排行榜檢視動畫。');
    onNavigateToLeaderboard();
  });

  // 車手/車隊 JSON 儲存與還原
  container.querySelector('#btn-restore-drivers')?.addEventListener('click', async () => {
    await storageService.updateSeasonMeta({ drivers: DEFAULT_DRIVERS_2027, teams: DEFAULT_TEAMS_2027 });
    showToast('已還原 2027 預設車手與車隊名單');
  });

  container.querySelector('#btn-save-drivers')?.addEventListener('click', async () => {
    try {
      const parsed = JSON.parse(container.querySelector('#input-drivers-json').value);
      if (!Array.isArray(parsed.drivers) || !Array.isArray(parsed.teams)) {
        throw new Error('JSON 必須包含 drivers 與 teams 陣列');
      }
      await storageService.updateSeasonMeta({ drivers: parsed.drivers, teams: parsed.teams });
      showToast(`✅ 已更新 ${parsed.teams.length} 支車隊與 ${parsed.drivers.length} 位車手！`);
    } catch (err) {
      showToast(`套用失敗：${err.message}`, 'error');
    }
  });

  // 賽程 JSON 儲存與還原
  container.querySelector('#btn-restore-circuits')?.addEventListener('click', async () => {
    await storageService.updateSeasonMeta({ circuits: DEFAULT_CIRCUITS_2027 });
    showToast('已還原 2027 預設 24 站賽程表');
  });

  container.querySelector('#btn-save-circuits')?.addEventListener('click', async () => {
    try {
      const parsed = JSON.parse(container.querySelector('#input-circuits-json').value);
      if (!Array.isArray(parsed) || !parsed.length) {
        throw new Error('JSON 必須為非空的賽程陣列');
      }
      await storageService.updateSeasonMeta({ circuits: parsed });
      showToast(`✅ 已更新 ${parsed.length} 站 2027 賽程表！`);
    } catch (err) {
      showToast(`套用失敗：${err.message}`, 'error');
    }
  });

  // 雙重確認安全重置
  container.querySelector('#btn-reset-season')?.addEventListener('click', async () => {
    const val = container.querySelector('#input-reset-confirm').value.trim();
    if (val !== 'RESET 2027') {
      showToast('請先在輸入框完整輸入 RESET 2027 以進行第一層確認！', 'error');
      return;
    }
    const ok = window.confirm('【最後確認】確定要清空所有 2027 賽季預測、已結算積分與排名歷史嗎？此操作無法復原！');
    if (!ok) return;
    await storageService.resetAllSeasonData();
    showToast('🗑️ 已安全重置 2027 賽季預測與積分資料');
  });
}
