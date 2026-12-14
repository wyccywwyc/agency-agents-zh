// 提示词分片索引：只含路径与动态 import，不引入 marked / highlight.js，
// 这样列表页（卡片预取）引用它也不会把渲染库带进首屏包。
const promptLoaders = import.meta.glob('../data/prompts/*.json');

export function findPromptLoader(slug) {
  const key = Object.keys(promptLoaders).find((path) => path.endsWith(`/${slug}.json`));
  return key ? promptLoaders[key] : null;
}

/** 预取提示词分片（卡片悬停/聚焦时调用），命中浏览器模块缓存后正式加载几乎无延迟 */
export function prefetchPrompt(slug) {
  const loader = findPromptLoader(slug);
  if (loader) loader().catch(() => {});
}
