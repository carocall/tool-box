import { createApp } from 'vue';
import App from './App.vue';
import './styles.css';
import { initPersist } from './ui/persist';

// 先把上次的现场（页签 / 缩放 / 9 份数据）套回来，再挂载 —— 否则首屏会闪一下示例
initPersist();

createApp(App).mount('#app');
