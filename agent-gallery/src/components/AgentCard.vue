<script setup>
import { RouterLink } from 'vue-router';

const props = defineProps({
  agent: { type: Object, required: true }
});

// 悬停/聚焦即预取详情分片与提示词分片，点击后基本瞬时打开
let prefetched = false;
function prefetch() {
  if (prefetched) return;
  prefetched = true;
  import('../views/AgentDetailView.vue').catch(() => {});
  // 动态引用，避免分片索引进首屏包
  import('../lib/prompt-loaders.js')
    .then((m) => m.prefetchPrompt(props.agent.slug))
    .catch(() => {});
}
</script>

<template>
  <RouterLink
    class="agent-card"
    :style="{ '--agent-color': agent.color }"
    :to="{ name: 'agent-detail', params: { id: agent.id } }"
    @mouseenter="prefetch"
    @focus="prefetch"
  >
    <div class="card-top">
      <div class="agent-avatar">{{ agent.emoji }}</div>
      <div class="card-tags">
        <span class="tag cat-tag">{{ agent.categoryEmoji }} {{ agent.categoryName }}</span>
        <span v-if="agent.subCategory" class="tag sub-tag">{{ agent.subCategory }}</span>
      </div>
    </div>
    <h3 class="agent-name">{{ agent.name }}</h3>
    <p class="agent-desc">{{ agent.description || '暂无描述' }}</p>
    <div class="card-footer">
      <span class="view-hint">查看提示词</span>
      <span class="arrow">→</span>
    </div>
  </RouterLink>
</template>
