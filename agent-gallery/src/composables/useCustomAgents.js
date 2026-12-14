import { ref } from 'vue';

const STORAGE_KEY = 'agent-gallery:custom-agents';

function loadStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

// 模块级单例：列表、详情、编辑器共用同一份自定义智能体
export const customAgents = ref(loadStored());

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customAgents.value));
  } catch {
    // 隐私模式等写入失败场景下仅保留内存态
  }
}

export function findCustomAgent(slug) {
  return customAgents.value.find((a) => a.slug === slug) || null;
}

export function findCustomAgentById(id) {
  return customAgents.value.find((a) => a.id === id) || null;
}

/** 由名称生成不重复的 slug，作为稳定的详情路由标识 */
export function createCustomSlug(name) {
  const base =
    (name || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `agent-${Date.now().toString(36)}`;
  let slug = base;
  let seq = 2;
  while (customAgents.value.some((a) => a.slug === slug)) slug = `${base}-${seq++}`;
  return slug;
}

/**
 * 新增或更新自定义智能体（按 id 判断），返回保存后的记录。
 * @param {{ id?: string|null, name: string, emoji: string, description: string, prompt: string, category: string, categoryName: string, categoryEmoji: string }} draft
 */
export function saveCustomAgent(draft) {
  const current = draft.id ? findCustomAgentById(draft.id) : null;
  const slug = current?.slug || createCustomSlug(draft.name);
  const record = {
    ...draft,
    id: current?.id || `custom/${slug}`,
    slug,
    path: `自定义/${slug}.md`,
    subCategory: '自定义',
    color: current?.color || '#6ea8fe',
    custom: true
  };

  const index = current ? customAgents.value.findIndex((a) => a.id === current.id) : -1;
  if (index >= 0) customAgents.value.splice(index, 1, record);
  else customAgents.value.unshift(record);
  persist();
  return record;
}

export function removeCustomAgent(id) {
  const index = customAgents.value.findIndex((a) => a.id === id);
  if (index < 0) return;
  customAgents.value.splice(index, 1);
  persist();
}

export function useCustomAgents() {
  return {
    customAgents,
    findCustomAgent,
    findCustomAgentById,
    saveCustomAgent,
    removeCustomAgent
  };
}
