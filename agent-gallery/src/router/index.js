import { createRouter, createWebHashHistory } from 'vue-router';
import AgentListView from '../views/AgentListView.vue';

// 详情页按需加载：marked + highlight.js 体积较大，放到首屏之后再取
const AgentDetailView = () => import('../views/AgentDetailView.vue');
// 编辑器仅在有新建/编辑需求时加载
const AgentEditorView = () => import('../views/AgentEditorView.vue');

const routes = [
  {
    path: '/',
    name: 'agent-list',
    component: AgentListView
  },
  {
    path: '/agent/:id',
    name: 'agent-detail',
    component: AgentDetailView,
    props: true
  },
  {
    path: '/new',
    name: 'agent-new',
    component: AgentEditorView
  },
  {
    path: '/edit/:id',
    name: 'agent-edit',
    component: AgentEditorView,
    props: true
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: { name: 'agent-list' }
  }
];

const router = createRouter({
  // 纯静态托管（GitHub Pages 等）无需服务端 rewrite，沿用 hash 路由
  history: createWebHashHistory(),
  routes
});

// 导航被中断（分片加载失败、服务已停止等）时留痕，避免“点击无反应”无从排查
router.onError((error) => {
  console.error('[router] 导航失败：', error);
});

export default router;
