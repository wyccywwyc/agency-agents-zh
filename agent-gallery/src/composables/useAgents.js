import { computed, ref } from 'vue';
import data from '../data/index.json';

const { agents, categories, total } = data;

/**
 * 搜索词与分类筛选放在模块级单例里，
 * 路由从列表切到详情再返回时状态不会丢失。
 */
const search = ref('');
const activeCategory = ref('all');

const filteredAgents = computed(() => {
  const kw = search.value.trim().toLowerCase();
  return agents.filter((a) => {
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
  if (activeCategory.value === 'all') return '全部智能体';
  return categories.find((c) => c.id === activeCategory.value)?.name || '';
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
    return agents.find((a) => a.id === id) || null;
  }

  return {
    agents,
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
