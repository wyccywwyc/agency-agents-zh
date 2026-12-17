<script setup>
import AgentCard from '../components/AgentCard.vue';
import CategoryChips from '../components/CategoryChips.vue';
import SearchBox from '../components/SearchBox.vue';
import { useAgents } from '../composables/useAgents.js';

// 供 App.vue 的 <keep-alive include="AgentListView"> 命中
defineOptions({ name: 'AgentListView' });

const {
  search,
  categories,
  total,
  activeCategory,
  activeCategoryName,
  filteredAgents,
  selectCategory,
  clearFilters
} = useAgents();
</script>

<template>
  <div class="list-view">
    <header class="topbar">
      <SearchBox v-model="search" />
    </header>

    <!-- 移动端横向分类 -->
    <CategoryChips
      :categories="categories"
      :total="total"
      :active-category="activeCategory"
      @select="selectCategory"
    />

    <div class="list-header">
      <h2>
        {{ activeCategoryName }}
        <span class="result-count">{{ filteredAgents.length }}</span>
      </h2>
      <div class="list-header-actions">
        <button
          v-if="search || activeCategory !== 'all'"
          class="btn ghost clear-btn"
          @click="clearFilters"
        >
          清除筛选
        </button>
        <RouterLink class="btn primary new-btn" :to="{ name: 'agent-new' }">
          ＋ 新建专家角色
        </RouterLink>
      </div>
    </div>

    <div v-if="filteredAgents.length" class="card-grid">
      <AgentCard v-for="agent in filteredAgents" :key="agent.id" :agent="agent" />
    </div>
    <div v-else class="empty-state">
      <div class="empty-emoji">🫥</div>
      <p>没有找到匹配的专家角色</p>
      <button class="btn primary" @click="clearFilters">清除筛选条件</button>
    </div>
  </div>
</template>
