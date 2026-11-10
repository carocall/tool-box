/**
 * 现场自动保存（localStorage）。
 *
 * 交付物是双击打开的单文件 HTML，页面来源是 `file://` —— 实测 Edge 里
 * localStorage 可用、刷新与**关掉浏览器再打开都还在**。
 * 但有两个坑：
 *   1. **所有 file:// 页面共用一个存储域**，键名必须带前缀，否则和别的本地小工具打架；
 *   2. 清浏览器数据 / 换浏览器 / 换电脑就没了 —— 所以这只是「临时记忆」，
 *      真正的存档出口是「导出 JSON」，别跟用户承诺这就是存文件。
 *
 * 存的是「现场」：当前页签 + 缩放 + 9 种图各自的数据。
 * 折叠状态是按对象引用记的（Map<对象, boolean>），序列化不了，不存。
 */
import { reactive, watch } from 'vue';
import { state, normalizeData } from './store';
import type { DiagramType } from '../core/types';
import { settings } from './settings';

const KEY = 'carocall:workspace';
const VER = 1;
const DEBOUNCE = 600;

const TYPES: DiagramType[] = [
  'er', 'usecase', 'functional', 'arch', 'sequence', 'flow', 'swim', 'class', 'state'
];

/** 自动保存的对外状态（状态栏显示用） */
export const saveState = reactive({
  /** 浏览器是否允许本机存储 */
  available: true,
  /** 上次写入成功的时间戳（0 = 还没写过） */
  at: 0,
  /** 写不进去时的原因（超配额 / 被禁用） */
  error: ''
});

/** 能不能写：真写一次再删掉，别只判断 typeof localStorage */
function probe(): boolean {
  try {
    const k = KEY + ':probe';
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

function readRaw(): any {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const o = JSON.parse(raw);
    return o && typeof o === 'object' && o.v === VER ? o : null;
  } catch {
    return null;
  }
}

/**
 * 开局把上次的现场套回去。返回是否真的恢复到了东西。
 * 单张图的数据坏了就丢掉那一张（回落到内置示例），不影响其它。
 */
export function restoreWorkspace(): boolean {
  saveState.available = probe();
  if (!saveState.available) {
    saveState.error = '本机存储被禁用，改动只在本次会话有效';
    return false;
  }
  const saved = readRaw();
  if (!saved) return false;

  let hit = false;
  for (const t of TYPES) {
    const d = saved.data?.[t];
    if (!d) continue;
    try {
      state.data[t] = normalizeData(t, d);
      hit = true;
    } catch {
      /* 结构对不上（老版本数据）→ 保留内置示例 */
    }
  }
  const z = Number(saved.zoom);
  if (Number.isFinite(z) && z >= 0.2 && z <= 4) state.zoom = z;
  if (TYPES.includes(saved.type)) state.type = saved.type;
  if (hit) saveState.at = Number(saved.at) || 0;
  return hit;
}

let timer: ReturnType<typeof setTimeout> | 0 = 0;

/** 立刻写一次（离开页面 / 切后台时用，别等防抖） */
export function flushSave() {
  if (timer) {
    clearTimeout(timer);
    timer = 0;
  }
  if (!saveState.available || !settings.autosave) return;
  const payload = { v: VER, at: Date.now(), type: state.type, zoom: state.zoom, data: state.data };
  try {
    localStorage.setItem(KEY, JSON.stringify(payload));
    saveState.at = payload.at;
    saveState.error = '';
  } catch {
    // 多半是 5MB 配额满了；提示一次，之后不再反复打扰
    saveState.available = false;
    saveState.error = '本机存储写满或被禁用，改动只在本次会话有效';
  }
}

/** 防抖保存：连着敲字只在停下来 0.6 秒后写一次 */
export function scheduleSave() {
  if (!saveState.available || !settings.autosave) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(flushSave, DEBOUNCE);
}

/**
 * 在 main.ts 里、挂载之前调用：
 * 先恢复现场（避免首屏闪一下示例再跳变），再挂上监听。
 */
export function initPersist() {
  restoreWorkspace();
  // 整个 state 一起看：页签、缩放、9 份数据里任何一处改动都算「现场变了」
  watch(state, scheduleSave, { deep: true });
  window.addEventListener('beforeunload', flushSave);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushSave();
  });
}

/** 供测试与「清空本机数据」使用 */
export function clearSavedWorkspace() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  saveState.at = 0;
}
