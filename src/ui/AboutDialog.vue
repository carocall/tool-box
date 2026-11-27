<script setup lang="ts">
/**
 * 「关于」弹窗。
 *
 * 内容区（`.about-body`）**留空**，主人自己往里写 HTML ——
 * 直接在这个文件里改就行，构建产物仍然是单个自包含 HTML。
 */
const props = defineProps<{ modelValue: boolean }>();
const emit = defineEmits<{ (e: 'update:modelValue', v: boolean): void }>();

function close() { emit('update:modelValue', false); }
</script>

<template>
  <div class="mask" :class="{ show: modelValue }" @click.self="close">
    <div class="modal about-modal">
      <div class="modal-head">
        <h3>关于 Carocall Tool Box</h3>
      </div>

      <div class="modal-body about-body">
        <!-- ↓↓↓ 从这里往下写内容（HTML 直接写） ↓↓↓ -->
        <p>该项目完全开源免费，但是本人不对代码质量做任何保证。若用于盈利，一切责任均与本人无关</p>
        <p>b站教学视频：（<a href="https://www.bilibili.com/video/BV1Bvnb6eEnW/" target="_blank" rel="noopener noreferrer">点击跳转</a>）</p>
        <p>
          github地址：
          <a href="https://github.com/carocall/tool-box" target="_blank" rel="noopener noreferrer">https://github.com/carocall/tool-box</a>
        </p>
        <p>问题反馈q群号：758760703</p>
        <p>此外，本人代接论文全包/修改（本科：计算机类/汉语言/金融。专科：计算机类/农林类以及所有文科）。非中介，本人直接。详情加Q咨询：3410019716</p>
        <!-- ↑↑↑ 到这里为止 ↑↑↑ -->
      </div>

      <div class="modal-foot">
        <button class="btn primary" @click="close">关闭</button>
      </div>
    </div>
  </div>
</template>
