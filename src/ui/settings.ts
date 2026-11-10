/**
 * 用户偏好（设置弹窗里能改的那几个）。
 *
 * 和「现场」分开存：现场是数据（`carocall:workspace`），这里是偏好（`carocall:settings`）——
 * 清空数据不该把设置一起清掉。
 * 同样沿用 `carocall:` 前缀：file:// 下所有本地页面共用一个存储域。
 */
import { reactive } from 'vue';

const KEY = 'carocall:settings';
const VER = 1;

export interface Prefs {
  /** PNG 导出倍率：1x / 2x / 3x（3x ≈ 288dpi，印论文够用） */
  pngScale: 1 | 2 | 3;
  /** 是否自动把现场存到本机浏览器 */
  autosave: boolean;
  /** 切换页签时是否自动「适应宽度」 */
  autoFit: boolean;
}

const DEFAULTS: Prefs = { pngScale: 2, autosave: true, autoFit: true };

export const settings = reactive<Prefs>({ ...DEFAULTS });

function read(): Partial<Prefs> {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {};
    const o = JSON.parse(raw);
    return o && o.v === VER && o.prefs && typeof o.prefs === 'object' ? o.prefs : {};
  } catch {
    return {};
  }
}

/** 启动时读一次（main.ts 里、挂载前） */
export function initSettings() {
  const p = read();
  if (p.pngScale === 1 || p.pngScale === 2 || p.pngScale === 3) settings.pngScale = p.pngScale;
  if (typeof p.autosave === 'boolean') settings.autosave = p.autosave;
  if (typeof p.autoFit === 'boolean') settings.autoFit = p.autoFit;
}

export function saveSettings() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: VER, prefs: { ...settings } }));
  } catch {
    /* 无痕/禁用：设置只在本次会话有效，不值得打扰用户 */
  }
}

export function resetSettings() {
  Object.assign(settings, DEFAULTS);
  saveSettings();
}

/** 设置弹窗里显示「本机已用多少」 */
export function localUsageKB(): number {
  try {
    let n = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || '';
      if (!k.startsWith('carocall:')) continue;
      n += k.length + (localStorage.getItem(k) || '').length;
    }
    return Math.round((n * 2) / 1024);   // localStorage 按 UTF-16 存，1 字符 ≈ 2 字节
  } catch {
    return 0;
  }
}
