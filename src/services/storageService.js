import { FAMILY_MEMBERS, MEMBER_IDS, EMPTY_PREDICTION, SEASON_YEAR, normalizeMembers } from '../data/familyData.js';
import { DEFAULT_DRIVERS_2027, DEFAULT_TEAMS_2027 } from '../data/driversData.js';
import { DEFAULT_CIRCUITS_2027, formatRoundId } from '../data/circuitsData.js';
import { fillRandomPrediction } from '../engine/randomPicker.js';

const LOCAL_STATE_KEY = 'f1_family_2027_state_v6';
const RUNTIME_CONFIG_KEY = 'f1_family_2027_runtime_config_v1';

const FIREBASE_SDK_VERSION = '10.14.1';

function createEmptyPredictions() {
  const preds = {};
  for (const id of MEMBER_IDS) {
    preds[id] = { ...EMPTY_PREDICTION };
  }
  return preds;
}

export function createDefaultState() {
  const races = {};
  for (const c of DEFAULT_CIRCUITS_2027) {
    const roundId = formatRoundId(c.round);
    races[roundId] = {
      roundNumber: c.round,
      status: 'upcoming',
      actuals: null,
      predictions: createEmptyPredictions(),
      updatedAt: null
    };
  }

  return {
    meta: {
      season: SEASON_YEAR,
      members: FAMILY_MEMBERS,
      drivers: DEFAULT_DRIVERS_2027,
      teams: DEFAULT_TEAMS_2027,
      circuits: DEFAULT_CIRCUITS_2027
    },
    rankHistory: null,
    races
  };
}

export function getRuntimeConfig() {
  let saved = {};
  try {
    const raw = localStorage.getItem(RUNTIME_CONFIG_KEY);
    if (raw) saved = JSON.parse(raw);
  } catch {
    saved = {};
  }
  const fileConfig = (typeof window !== 'undefined' && window.__F1_CONFIG__) || {};
  return {
    firebaseConfig: saved.firebaseConfig || fileConfig.firebaseConfig || null
  };
}

export function saveRuntimeConfig(partial) {
  const current = getRuntimeConfig();
  const next = {
    firebaseConfig: partial.firebaseConfig !== undefined ? partial.firebaseConfig : current.firebaseConfig
  };
  try {
    localStorage.setItem(RUNTIME_CONFIG_KEY, JSON.stringify(next));
  } catch (err) {
    console.warn('無法寫入 runtime config:', err);
  }
  return next;
}

function hasValidFirebaseConfig(cfg) {
  return Boolean(cfg && cfg.apiKey && cfg.projectId && cfg.appId && !String(cfg.apiKey).includes('YOUR_'));
}

class StorageService {
  constructor() {
    this.mode = 'local'; // 'local' | 'firebase'
    this.state = createDefaultState();
    this.listeners = new Set();
    this.unsubscribers = [];
    this.fb = null;
    this.user = null;
    this.initError = '';
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => this.listeners.delete(listener);
  }

  emit() {
    const snap = this.getSnapshot();
    for (const fn of this.listeners) {
      try {
        fn(snap);
      } catch (err) {
        console.error('State listener error:', err);
      }
    }
  }

  getSnapshot() {
    return {
      mode: this.mode,
      user: this.user,
      initError: this.initError,
      state: this.state
    };
  }

  loadLocalState() {
    try {
      const raw = localStorage.getItem(LOCAL_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const defaults = createDefaultState();
        this.state = {
          meta: {
            ...defaults.meta,
            ...(parsed.meta || {}),
            members: normalizeMembers(parsed.meta?.members),
            drivers: parsed.meta?.drivers?.length ? parsed.meta.drivers : defaults.meta.drivers,
            teams: parsed.meta?.teams?.length ? parsed.meta.teams : defaults.meta.teams,
            circuits: parsed.meta?.circuits?.length ? parsed.meta.circuits : defaults.meta.circuits
          },
          rankHistory: parsed.rankHistory || null,
          races: { ...defaults.races, ...(parsed.races || {}) }
        };
        return;
      }
    } catch (err) {
      console.warn('讀取本機快取失敗，改用預設資料:', err);
    }
    this.state = createDefaultState();
  }

  persistLocalState() {
    try {
      localStorage.setItem(LOCAL_STATE_KEY, JSON.stringify(this.state));
    } catch (err) {
      console.warn('寫入 localStorage 失敗:', err);
    }
  }

  async init() {
    this.loadLocalState();
    const cfg = getRuntimeConfig();

    if (!hasValidFirebaseConfig(cfg.firebaseConfig)) {
      this.mode = 'local';
      this.initError = '';
      this.emit();
      return;
    }

    try {
      const [appMod, fsMod, authMod] = await Promise.all([
        import(`https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-app.js`),
        import(`https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-firestore.js`),
        import(`https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-auth.js`)
      ]);

      const app = appMod.getApps().length
        ? appMod.getApps()[0]
        : appMod.initializeApp(cfg.firebaseConfig);
      const db = fsMod.getFirestore(app);
      const auth = authMod.getAuth(app);

      this.fb = { db, auth, fsMod, authMod };
      this.mode = 'firebase';
      this.initError = '';

      authMod.onAuthStateChanged(auth, (user) => {
        this.user = user
          ? { uid: user.uid, email: user.email, displayName: user.displayName, photoURL: user.photoURL }
          : null;
        this.emit();
      });

      this.attachFirestoreListeners();
      this.emit();
    } catch (err) {
      console.warn('Firebase 初始化失敗，已自動降級為 localStorage 離線模式:', err);
      this.mode = 'local';
      this.initError = `Firebase 連線失敗，已自動降級為本機離線模式 (${err?.message || '未知錯誤'})`;
      this.emit();
    }
  }

  attachFirestoreListeners() {
    if (!this.fb) return;
    this.detachListeners();
    const { db, fsMod } = this.fb;

    const metaRef = fsMod.doc(db, 'seasons', String(SEASON_YEAR), 'config', 'meta');
    const rankRef = fsMod.doc(db, 'seasons', String(SEASON_YEAR), 'meta', 'rankHistory');
    const racesCol = fsMod.collection(db, 'seasons', String(SEASON_YEAR), 'races');

    const onErr = (err) => {
      console.warn('Firestore 監聽權限或連線異常:', err);
      this.initError = `Firestore 同步提示：${err?.message || '請確認已登入家族白名單帳號或檢查 Rules'}`;
      this.emit();
    };

    this.unsubscribers.push(
      fsMod.onSnapshot(
        metaRef,
        (snap) => {
          if (snap.exists()) {
            const data = snap.data();
            this.state = {
              ...this.state,
              meta: {
                ...this.state.meta,
                ...data,
                members: normalizeMembers(data.members || this.state.meta.members)
              }
            };
            this.persistLocalState();
            this.emit();
          }
        },
        onErr
      )
    );

    this.unsubscribers.push(
      fsMod.onSnapshot(
        rankRef,
        (snap) => {
          if (snap.exists()) {
            this.state = {
              ...this.state,
              rankHistory: snap.data()
            };
            this.persistLocalState();
            this.emit();
          }
        },
        onErr
      )
    );

    this.unsubscribers.push(
      fsMod.onSnapshot(
        racesCol,
        (querySnap) => {
          const nextRaces = { ...this.state.races };
          querySnap.forEach((docSnap) => {
            const d = docSnap.data();
            const existing = nextRaces[docSnap.id] || {
              roundNumber: d.roundNumber,
              status: 'upcoming',
              actuals: null,
              predictions: createEmptyPredictions()
            };
            nextRaces[docSnap.id] = {
              ...existing,
              ...d,
              predictions: {
                ...createEmptyPredictions(),
                ...(d.predictions || {})
              }
            };
          });
          this.state = { ...this.state, races: nextRaces };
          this.persistLocalState();
          this.emit();
        },
        onErr
      )
    );
  }

  detachListeners() {
    for (const unsub of this.unsubscribers) {
      try {
        unsub();
      } catch {
        // ignore
      }
    }
    this.unsubscribers = [];
  }

  async signInWithGoogle() {
    if (!this.fb) throw new Error('目前為本機離線模式，尚未設定 Firebase');
    const provider = new this.fb.authMod.GoogleAuthProvider();
    await this.fb.authMod.signInWithPopup(this.fb.auth, provider);
  }

  async signOutUser() {
    if (!this.fb) return;
    await this.fb.authMod.signOut(this.fb.auth);
  }

  async writeRaceDoc(roundNumber, raceData) {
    const roundId = formatRoundId(roundNumber);
    this.state = {
      ...this.state,
      races: {
        ...this.state.races,
        [roundId]: raceData
      }
    };
    this.persistLocalState();
    this.emit();

    if (this.mode === 'firebase' && this.fb) {
      try {
        const ref = this.fb.fsMod.doc(this.fb.db, 'seasons', String(SEASON_YEAR), 'races', roundId);
        await this.fb.fsMod.setDoc(ref, raceData, { merge: true });
      } catch (err) {
        console.error('Firestore 寫入分站失敗:', err);
        throw new Error(`雲端同步失敗（本機已暫存）：${err.message}`);
      }
    }
  }

  async savePrediction(roundNumber, memberId, prediction) {
    const roundId = formatRoundId(roundNumber);
    const currentRace = this.state.races[roundId] || {
      roundNumber,
      status: 'upcoming',
      actuals: null,
      predictions: createEmptyPredictions()
    };
    const editorLabel =
      this.mode === 'firebase' && this.user
        ? this.user.email || this.user.displayName || '已登入帳號'
        : '';

    const nextRace = {
      ...currentRace,
      predictions: {
        ...currentRace.predictions,
        [memberId]: {
          ...EMPTY_PREDICTION,
          ...prediction,
          updatedBy: editorLabel || prediction.updatedBy || ''
        }
      },
      updatedAt: new Date().toISOString()
    };
    await this.writeRaceDoc(roundNumber, nextRace);
  }

  async saveRankHistory(rankHistory) {
    this.state = {
      ...this.state,
      rankHistory
    };
    this.persistLocalState();
    this.emit();

    if (this.mode === 'firebase' && this.fb) {
      try {
        const ref = this.fb.fsMod.doc(this.fb.db, 'seasons', String(SEASON_YEAR), 'meta', 'rankHistory');
        await this.fb.fsMod.setDoc(ref, rankHistory, { merge: true });
      } catch (err) {
        console.warn('寫入 rankHistory 失敗:', err);
      }
    }
  }

  async settleRace(roundNumber, actuals, preSettlementRankHistory) {
    if (preSettlementRankHistory) {
      await this.saveRankHistory(preSettlementRankHistory);
    }

    const roundId = formatRoundId(roundNumber);
    const currentRace = this.state.races[roundId];
    const lockedPredictions = {};
    for (const id of MEMBER_IDS) {
      lockedPredictions[id] = {
        ...EMPTY_PREDICTION,
        ...(currentRace?.predictions?.[id] || {}),
        locked: true
      };
    }

    const nextRace = {
      ...(currentRace || { roundNumber }),
      roundNumber,
      status: 'completed',
      actuals,
      predictions: lockedPredictions,
      settledAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await this.writeRaceDoc(roundNumber, nextRace);
  }

  async unlockRaceForEdit(roundNumber) {
    const roundId = formatRoundId(roundNumber);
    const currentRace = this.state.races[roundId];
    if (!currentRace) return;
    const nextRace = {
      ...currentRace,
      status: 'upcoming',
      manualOverride: 'unlocked',
      updatedAt: new Date().toISOString()
    };
    await this.writeRaceDoc(roundNumber, nextRace);
  }

  /**
   * 因應因雨延賽、提早填寫或測試：手動切換該站臨時解鎖 / 恢復自動時間鎖定
   */
  async setRaceManualOverride(roundNumber, manualOverride = 'none') {
    const roundId = formatRoundId(roundNumber);
    const currentRace = this.state.races[roundId] || {
      roundNumber,
      status: 'upcoming',
      actuals: null,
      predictions: createEmptyPredictions()
    };
    await this.writeRaceDoc(roundNumber, {
      ...currentRace,
      manualOverride,
      updatedAt: new Date().toISOString()
    });
  }

  /**
   * 批次寫入逾時自動鎖單與電腦隨機補單結果
   */
  async applyAutoLockPredictions(roundNumber, nextPredictions) {
    const roundId = formatRoundId(roundNumber);
    const currentRace = this.state.races[roundId] || {
      roundNumber,
      status: 'upcoming',
      actuals: null,
      predictions: createEmptyPredictions()
    };
    await this.writeRaceDoc(roundNumber, {
      ...currentRace,
      predictions: nextPredictions,
      autoLockedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }

  async updateSeasonMeta(partialMeta) {
    const nextMeta = {
      ...this.state.meta,
      ...partialMeta
    };
    this.state = {
      ...this.state,
      meta: nextMeta
    };
    this.persistLocalState();
    this.emit();

    if (this.mode === 'firebase' && this.fb) {
      try {
        const ref = this.fb.fsMod.doc(this.fb.db, 'seasons', String(SEASON_YEAR), 'config', 'meta');
        await this.fb.fsMod.setDoc(ref, nextMeta, { merge: true });
      } catch (err) {
        throw new Error(`更新雲端賽季設定失敗：${err.message}`);
      }
    }
  }

  async injectDemoTestData() {
    const defaults = createDefaultState();
    const { drivers, teams } = this.state.meta;

    // 建立前 2 站已完成 + 第 3 站已填寫好預測待結算，充分展示大滿貫、獨中獎、升降動畫與魔術數字
    const round1Actuals = {
      p1: 'ANT', p2: 'VER', p3: 'NOR',
      p8: 'GAS', p9: 'ALO', p10: 'ALB', p11: 'HUL', p12: 'CAM',
      biggestMovers: ['HAM'],
      topTeam: 'mercedes',
      fl: 'ANT',
      dnfs: ['STR', 'COL', 'BOT'],
      firstDnfs: ['STR', 'COL'],
      sc: 2,
      dnfTotal: 3
    };
    const round1Preds = {
      dad: { p1: 'ANT', p2: 'VER', p3: 'NOR', p10: 'ALB', mover: 'HAM', topTeam: 'mercedes', fl: 'ANT', dnf1: 'STR', sc: 2, dnfTotal: 3, locked: true },
      mom: { p1: 'VER', p2: 'ANT', p3: 'NOR', p10: 'ALO', mover: 'SAI', topTeam: 'ferrari', fl: 'VER', dnf1: 'BOT', sc: 1, dnfTotal: 2, locked: true },
      bro: { p1: 'LEC', p2: 'ANT', p3: 'PIA', p10: 'HUL', mover: 'RUS', topTeam: 'mercedes', fl: 'LEC', dnf1: 'PER', sc: 2, dnfTotal: 4, locked: true },
      lilbro: { p1: 'ANT', p2: 'PIA', p3: 'VER', p10: 'GAS', mover: 'BEA', topTeam: 'red_bull', fl: 'PIA', dnf1: 'COL', sc: 0, dnfTotal: 1, locked: true }
    };

    const round2Actuals = {
      p1: 'LEC', p2: 'HAM', p3: 'NOR',
      p8: 'LAW', p9: 'SAI', p10: 'ALO', p11: 'GAS', p12: 'BEA',
      biggestMovers: ['RUS', 'ANT'],
      topTeam: 'ferrari',
      fl: 'HAM',
      dnfs: ['PER', 'HUL'],
      firstDnfs: ['PER'],
      sc: 1,
      dnfTotal: 2
    };
    const round2Preds = {
      dad: { p1: 'NOR', p2: 'VER', p3: 'PIA', p10: 'GAS', mover: 'SAI', topTeam: 'mclaren', fl: 'NOR', dnf1: 'STR', sc: 0, dnfTotal: 4, locked: true },
      mom: { p1: 'LEC', p2: 'HAM', p3: 'NOR', p10: 'ALO', mover: 'RUS', topTeam: 'ferrari', fl: 'HAM', dnf1: 'PER', sc: 1, dnfTotal: 2, locked: true },
      bro: { p1: 'LEC', p2: 'NOR', p3: 'HAM', p10: 'SAI', mover: 'ANT', topTeam: 'ferrari', fl: 'LEC', dnf1: 'HUL', sc: 1, dnfTotal: 3, locked: true },
      lilbro: { p1: 'HAM', p2: 'LEC', p3: 'RUS', p10: 'LAW', mover: 'VER', topTeam: 'mercedes', fl: 'VER', dnf1: 'BOT', sc: 2, dnfTotal: 2, locked: true }
    };

    // 第 3 站預填隨機預測（尚未結算）
    const round3Preds = {};
    for (const id of MEMBER_IDS) {
      round3Preds[id] = {
        ...fillRandomPrediction({}, drivers, teams, 'all'),
        locked: false
      };
    }

    defaults.races.round_01 = {
      ...defaults.races.round_01,
      status: 'completed',
      actuals: round1Actuals,
      predictions: round1Preds,
      settledAt: new Date(Date.now() - 86400000 * 14).toISOString()
    };
    defaults.races.round_02 = {
      ...defaults.races.round_02,
      status: 'completed',
      actuals: round2Actuals,
      predictions: round2Preds,
      settledAt: new Date().toISOString()
    };
    defaults.races.round_03 = {
      ...defaults.races.round_03,
      status: 'upcoming',
      actuals: null,
      predictions: round3Preds
    };

    // 記錄第 2 站結算前的排名（讓排行榜立即觸發名次升降動畫：例如媽媽超車、爸爸/弟弟變動）
    defaults.rankHistory = {
      updatedAt: new Date().toISOString(),
      lastSettledRound: 2,
      ranks: { dad: 1, lilbro: 2, mom: 3, bro: 4 },
      probabilities: { dad: 62.4, lilbro: 15.8, mom: 12.6, bro: 9.2 }
    };

    this.state = {
      ...defaults,
      meta: this.state.meta
    };
    this.persistLocalState();
    this.emit();

    if (this.mode === 'firebase' && this.fb) {
      await Promise.all([
        this.writeRaceDoc(1, defaults.races.round_01),
        this.writeRaceDoc(2, defaults.races.round_02),
        this.writeRaceDoc(3, defaults.races.round_03),
        this.saveRankHistory(defaults.rankHistory)
      ]);
    }
  }

  async resetAllSeasonData() {
    const fresh = createDefaultState();
    fresh.meta = this.state.meta;
    this.state = fresh;
    this.persistLocalState();
    this.emit();

    if (this.mode === 'firebase' && this.fb) {
      const writes = Object.values(fresh.races).map((r) => this.writeRaceDoc(r.roundNumber, r));
      writes.push(this.saveRankHistory({ ranks: {}, probabilities: {}, lastSettledRound: 0 }));
      await Promise.allSettled(writes);
    }
  }
}

export const storageService = new StorageService();
