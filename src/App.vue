<script setup lang="ts">
/** 应用外壳：顶栏（品牌 + 外链 + 页签）+ 左右两栏 */
import { ref } from 'vue';
import { state, switchType } from './ui/store';
import EditorPane from './ui/EditorPane.vue';
import PreviewPane from './ui/PreviewPane.vue';
import AboutDialog from './ui/AboutDialog.vue';
import SettingsDialog from './ui/SettingsDialog.vue';
import type { DiagramType } from './core/types';

const TABS: { type: DiagramType; label: string }[] = [
  { type: 'er', label: 'ER 图' },
  { type: 'usecase', label: '用例图' },
  { type: 'functional', label: '功能模块图' },
  { type: 'arch', label: '系统架构图' },
  { type: 'sequence', label: '时序图' },
  { type: 'flow', label: '流程图' },
  { type: 'swim', label: '泳道图' },
  { type: 'class', label: '类图' },
  { type: 'state', label: '状态图' }
];

/**
 * 顶栏右侧的外链区（以后还会加，往这个数组里追加就行）。
 * 纯文字按钮，不引外部图片 —— 构建产物仍是单个自包含 HTML。
 */
const LINKS: { href: string; title: string; label: string }[] = [
  {
    href: 'https://app.diagrams.net/',
    title: '打开 draw.io 官网（app.diagrams.net）',
    label: 'draw.io 官网'
  }
];

const aboutOpen = ref(false);
const settingsOpen = ref(false);
</script>

<template>
  <header>
    <div class="logo">Carocall Tool Box</div>

    <div class="tabs">
      <button
        v-for="t in TABS"
        :key="t.type"
        :class="{ on: state.type === t.type }"
        @click="switchType(t.type)"
      >{{ t.label }}</button>
    </div>

    <div class="spacer"></div>

    <!-- 顶栏右侧：文字按钮区（外链 + 关于 + 设置；以后还可以放主人的 Bilibili 主页） -->
    <nav class="top-links">
      <a
        v-for="l in LINKS"
        :key="l.href"
        class="btn top-btn"
        :href="l.href"
        :title="l.title"
        target="_blank"
        rel="noopener noreferrer"
      >{{ l.label }}<span class="ext">↗</span></a>
      <button class="btn top-btn" title="关于这个工具" @click="aboutOpen = true">关于</button>
      <button class="btn top-btn" title="导出倍率、自动保存等" @click="settingsOpen = true">设置</button>
    </nav>
  </header>

  <AboutDialog v-model="aboutOpen" />
  <SettingsDialog v-model="settingsOpen" />

  <main>
    <EditorPane />
    <PreviewPane />
  </main>
</template>
