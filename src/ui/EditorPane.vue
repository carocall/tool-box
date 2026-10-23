<script setup lang="ts">
/** 左侧：可视化编辑器（表单 + 可编辑 JSON 面板 + 提示词） */
import { computed, ref } from 'vue';
import ERForm from './forms/ERForm.vue';
import UsecaseForm from './forms/UsecaseForm.vue';
import FunctionalForm from './forms/FunctionalForm.vue';
import ArchForm from './forms/ArchForm.vue';
import SequenceForm from './forms/SequenceForm.vue';
import FlowForm from './forms/FlowForm.vue';
import SwimForm from './forms/SwimForm.vue';
import ClassForm from './forms/ClassForm.vue';
import StateForm from './forms/StateForm.vue';
import JsonPanel from './JsonPanel.vue';
import PromptDialog from './PromptDialog.vue';
import { HINTS } from '../core/samples';
import type { DiagramType } from '../core/types';
import {
  state, renderResult, foldAllOn, TYPE_LABEL,
  loadSample, clearCurrent, toggleFoldAll
} from './store';
import { saveState } from './persist';

const FORMS: Record<DiagramType, any> = {
  er: ERForm,
  usecase: UsecaseForm,
  functional: FunctionalForm,
  arch: ArchForm,
  sequence: SequenceForm,
  flow: FlowForm,
  swim: SwimForm,
  class: ClassForm,
  state: StateForm
};
const formComp = computed(() => FORMS[state.type]);

const jsonOpen = ref(false);
const promptOpen = ref(false);
/**
 * 「清空」要二次确认。
 * 改动是自动保存的 —— 点一下清空，几百毫秒后本机存档也被空数据覆盖，**没法撤销**。
 */
const askClear = ref(false);
function doClear() {
  askClear.value = false;
  clearCurrent();
}

const status = computed(() => {
  const r = renderResult.value;
  if (r.empty) return { text: '等待输入…', cls: '' };
  if (r.error) return { text: '渲染失败：' + r.error, cls: 'bad' };
  return { text: `渲染完成 · 共 ${r.list.length} 张图`, cls: 'good' };
});

const hint = computed(() => HINTS[state.type] ?? '');

/** 自动保存提示：不打扰，只在状态栏右侧挂一行小字 */
const saveText = computed(() => {
  if (!saveState.available) return saveState.error || '本机存储不可用';
  if (!saveState.at) return '';
  const d = new Date(saveState.at);
  const now = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  // 不是今天的就带上日期，免得「已自动保存 21:04」让人以为是刚才
  if (d.toDateString() === now.toDateString()) return `已自动保存 ${hh}:${mm}`;
  return `上次保存 ${d.getMonth() + 1}-${d.getDate()} ${hh}:${mm}`;
});
const saveTitle = computed(() => (saveState.available
  ? '改动会自动存在这台电脑的这个浏览器里；换电脑或清浏览器数据就没了，要长期留着请导出 JSON'
  : saveState.error));
</script>

<template>
  <section class="pane editor-pane">
    <div class="pane-head">
      <div class="title"><span class="ico">▤</span>可视化编辑</div>
      <button class="btn" @click="toggleFoldAll">{{ foldAllOn ? '全部展开' : '全部折叠' }}</button>
      <button class="btn" @click="loadSample">示例</button>
      <button class="btn" @click="askClear = true">清空</button>
      <button class="btn" :class="{ primary: jsonOpen }" @click="jsonOpen = !jsonOpen">JSON</button>
      <button class="btn ai" title="复制该图类型的 JSON 书写规范，贴给网页版 AI 生成数据" @click="promptOpen = true">复制提示词</button>
    </div>

    <div class="form-wrap">
      <component :is="formComp" :key="state.type" />
    </div>

    <JsonPanel v-if="jsonOpen" :key="'json-' + state.type" />

    <div class="statusbar">
      <span :class="status.cls">{{ status.text }}</span>
      <span v-if="saveText" class="save" :class="{ bad: !saveState.available }" :title="saveTitle">{{ saveText }}</span>
    </div>
    <!-- HINTS 是本项目自带的静态文案，内含 <b> 标签 -->
    <div class="hintbox" v-html="hint"></div>

    <PromptDialog v-model="promptOpen" :type="state.type" />

    <!-- 清空确认：数据是自动保存的，清了就真没了 -->
    <div class="mask" :class="{ show: askClear }" @click.self="askClear = false">
      <div class="modal confirm-modal">
        <div class="modal-head">
          <h3>清空「{{ TYPE_LABEL[state.type] }}」？</h3>
        </div>
        <div class="modal-body">
          <p>会把当前这张图的全部内容清空（标题会保留默认值）。</p>
          <p class="warn">改动是自动保存的，清空后本机存档也会被覆盖，<b>不能撤销</b>。</p>
          <p>想留个底的话，先「导出 drawio」或到 JSON 面板复制一份，再回来清空。</p>
        </div>
        <div class="modal-foot">
          <button class="btn" @click="askClear = false">取消</button>
          <button class="btn danger" @click="doClear">确定清空</button>
        </div>
      </div>
    </div>
  </section>
</template>
