<script setup>
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppSidebar from './components/AppSidebar.vue';
import { useAgents } from './composables/useAgents.js';

const { categories, total, activeCategory, selectCategory } = useAgents();

const route = useRoute();
const router = useRouter();

const isDetail = computed(() => route.name === 'agent-detail');

// 详情分片加载失败（如服务已停止）时给出可见提示，而不是点了没反应
const navError = ref(false);
router.onError(() => (navError.value = true));

function backToList() {
  if (route.name === 'agent-list') return;
  router.push({ name: 'agent-list' });
}

function onSelectCategory(id) {
  selectCategory(id);
  // 详情页里点分类直接回到列表
  backToList();
}

function reload() {
  window.location.reload();
}
</script>

<template>
  <div class="app" :class="{ 'is-detail': isDetail }">
    <AppSidebar
      :categories="categories"
      :total="total"
      :active-category="activeCategory"
      @home="backToList"
      @select="onSelectCategory"
    />

    <main class="main">
      <router-view v-slot="{ Component }">
        <!-- 列表页缓存：返回时保留滚动位置 -->
        <keep-alive include="AgentListView">
          <component :is="Component" />
        </keep-alive>
      </router-view>
    </main>

    <div v-if="navError" class="nav-error" role="alert">
      <span>页面资源加载失败，请刷新后重试</span>
      <button class="btn ghost" @click="reload">刷新</button>
    </div>
  </div>
</template>
