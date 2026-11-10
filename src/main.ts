import { createApp } from 'vue';
import App from './App.vue';
import './styles.css';
import { initSettings } from './ui/settings';
import { initPersist } from './ui/persist';

// 先读设置（自动保存开关、PNG 倍率），再恢复现场 —— 否则关掉自动保存也会被写一次
initSettings();
// 把上次的现场（页签 / 缩放 / 9 份数据）套回来，再挂载 —— 否则首屏会闪一下示例
initPersist();

createApp(App).mount('#app');
