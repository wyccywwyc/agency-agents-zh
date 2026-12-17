import { computed, ref } from 'vue';
import data from '../data/index.json';
import { customAgents } from './useCustomAgents.js';

const { agents: builtInAgents, categories: baseCategories } = data;

// 自定义专家角色排在最前，其余沿用构建期生成的内置数据
const allAgents = computed(() => [...customAgents.value, ...builtInAgents]);

// 分类计数随自定义专家角色动态变化，避免侧边栏数量与列表不一致
const categories = computed(() =>
  baseCategories.map((c) => ({
    ...c,
    count: allAgents.value.filter((a) => a.category === c.id).length
  }))
);

const total = computed(() => allAgents.value.length);

/**
 * 搜索词与分类筛选放在模块级单例里，
 * 路由从列表切到详情再返回时状态不会丢失。
 */
const search = ref('');
const activeCategory = ref('all');

const filteredAgents = computed(() => {
  const kw = search.value.trim().toLowerCase();
  return allAgents.value.filter((a) => {
    if (activeCategory.value !== 'all' && a.category !== activeCategory.value) return false;
    if (!kw) return true;
    return (
      a.name.toLowerCase().includes(kw) ||
      (a.description || '').toLowerCase().includes(kw) ||
      a.id.toLowerCase().includes(kw) ||
      a.categoryName.toLowerCase().includes(kw)
    );
  });
});

const activeCategoryName = computed(() => {
  if (activeCategory.value === 'all') return '全部专家角色';
  return categories.value.find((c) => c.id === activeCategory.value)?.name || '';
});

export function useAgents() {
  function selectCategory(id) {
    activeCategory.value = id;
  }

  function clearFilters() {
    search.value = '';
    activeCategory.value = 'all';
  }

  function findAgentById(id) {
    return allAgents.value.find((a) => a.id === id) || null;
  }

  return {
    agents: allAgents,
    categories,
    total,
    search,
    activeCategory,
    filteredAgents,
    activeCategoryName,
    selectCategory,
    clearFilters,
    findAgentById
  };
}
