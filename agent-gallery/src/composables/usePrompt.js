import { computed, ref } from 'vue';
import { renderMarkdown } from '../lib/markdown.js';
import { findPromptLoader } from '../lib/prompt-loaders.js';
import { findCustomAgent } from './useCustomAgents.js';

// 已渲染的 HTML 缓存，返回列表再进同一详情时无需重新解析 Markdown
const htmlCache = new Map();

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
}

/**
 * 加载单个智能体的提示词，并提供渲染、复制能力。
 * @param {import('vue').Ref<object>} agent 智能体元信息（需含 slug）
 */
export function usePrompt(agent) {
  const content = ref('');
  const renderedHtml = ref('');
  const loading = ref(true);
  const loadError = ref(false);

  const charCount = computed(() => content.value.length);

  async function loadPrompt() {
    loading.value = true;
    loadError.value = false;

    const slug = agent.value?.slug;

    // 自定义智能体的提示词存在本地，无需请求分片，也不做 HTML 缓存（可能被编辑）
    const custom = findCustomAgent(slug);
    if (custom) {
      content.value = custom.prompt || '';
      renderedHtml.value = renderMarkdown(content.value);
      loading.value = false;
      return;
    }

    const loader = findPromptLoader(slug);
    if (!loader) {
      loadError.value = true;
      loading.value = false;
      return;
    }

    try {
      const mod = await loader();
      content.value = mod.default.content;
      renderedHtml.value = htmlCache.get(slug) ?? renderMarkdown(content.value);
      htmlCache.set(slug, renderedHtml.value);
    } catch {
      loadError.value = true;
    } finally {
      loading.value = false;
    }
  }

  async function copyPrompt() {
    const text = content.value;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // 非安全上下文（http 非 localhost 等）下的兜底
      fallbackCopy(text);
    }
  }

  return { content, loading, loadError, renderedHtml, charCount, loadPrompt, copyPrompt };
}
