<script setup lang="ts">
/**
 * 「设置」弹窗：几个会影响导出与使用手感的小开关。
 * 偏好存在 localStorage 的 `carocall:settings`（和数据分开，清数据不影响设置）。
 */
import { computed, ref } from 'vue';
import { settings, saveSettings, resetSettings, localUsageKB } from './settings';
import { clearSavedWorkspace, saveState } from './persist';

const props = defineProps<{ modelValue: boolean }>();
const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void }>();

const usage = ref(localUsageKB());
const msg = ref('');

function close() {
  emit('update:modelValue', false);
  msg.value = '';
}

function pickScale(n: 1 | 2 | 3) {
  settings.pngScale = n;
  saveSettings();
}

function onToggle(key: 'autosave' | 'autoFit') {
  settings[key] = !settings[key];
  saveSettings();
  // 关掉自动保存时，把「已自动保存」那行也收掉，别让人以为还在存
  if (key === 'autosave' && !settings.autosave) saveState.at = 0;
}

function clearSaved() {
  clearSavedWorkspace();
  usage.value = localUsageKB();
  msg.value = '本机存档已清除（当前正在编辑的内容不受影响）';
}

function doReset() {
  resetSettings();
  msg.value = '已恢复默认设置';
}

const dpiHint = computed(() => ({
  1: '1 倍 · 约 96dpi，文件最小',
  2: '2 倍 · 约 192dpi，屏幕 / PPT 够用',
  3: '3 倍 · 约 288dpi，印论文用这个'
}[settings.pngScale]));
</script>

<template>
  <div class="mask" :class="{ show: modelValue }" @click.self="close">
    <div class="modal settings-modal">
      <div class="modal-head">
        <h3>设置</h3>
        <span class="sub">只存在这台电脑的这个浏览器里</span>
      </div>

      <div class="modal-body">
        <!-- PNG 倍率 -->
        <div class="set-row">
          <div class="set-label">
            <b>PNG 导出倍率</b>
            <span>导出、打包、复制出来的 PNG 都按这个倍率。</span>
          </div>
          <div class="seg">
            <button :class="{ on: settings.pngScale === 1 }" @click="pickScale(1)">1x</button>
            <button :class="{ on: settings.pngScale === 2 }" @click="pickScale(2)">2x</button>
            <button :class="{ on: settings.pngScale === 3 }" @click="pickScale(3)">3x</button>
          </div>
        </div>
        <div class="set-hint">{{ dpiHint }}</div>

        <!-- 自动保存 -->
        <div class="set-row">
          <div class="set-label">
            <b>自动保存现场</b>
            <span>改动自动存在本机浏览器，下次打开接着上次。关掉后关窗口就没了。</span>
          </div>
          <label class="chk">
            <input type="checkbox" :checked="settings.autosave" @change="onToggle('autosave')" />
            {{ settings.autosave ? '已开启' : '已关闭' }}
          </label>
        </div>
        <div class="set-hint">
          <template v-if="saveState.available">
            本机已用 {{ usage }} KB
            <button class="link-btn" @click="clearSaved">清除本机存档</button>
          </template>
          <template v-else>{{ saveState.error }}</template>
        </div>

        <!-- 适应宽度 -->
        <div class="set-row">
          <div class="set-label">
            <b>切换页签时自动适应宽度</b>
            <span>关掉后保持你手动调的缩放比例。</span>
          </div>
          <label class="chk">
            <input type="checkbox" :checked="settings.autoFit" @change="onToggle('autoFit')" />
            {{ settings.autoFit ? '已开启' : '已关闭' }}
          </label>
        </div>
      </div>

      <div class="modal-foot">
        <span class="msg good">{{ msg }}</span>
        <button class="btn" @click="doReset">恢复默认</button>
        <button class="btn primary" @click="close">关闭</button>
      </div>
    </div>
  </div>
</template>
