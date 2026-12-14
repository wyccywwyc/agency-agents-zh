<script setup>
import { nextTick, ref, toRef, watch } from 'vue';
import { usePrompt } from '../composables/usePrompt.js';

const props = defineProps({
  agent: { type: Object, required: true }
});
const emit = defineEmits(['back', 'edit']);

const {
  content,
  loading,
  loadError,
  renderedHtml,
  charCount,
  loadPrompt,
  copyPrompt
} = usePrompt(toRef(props, 'agent'));

const showRaw = ref(false);
const copied = ref(false);
const bodyRef = ref(null);

async function onCopy() {
  await copyPrompt();
  copied.value = true;
  setTimeout(() => (copied.value = false), 1800);
}

watch(
  () => props.agent.id,
  async () => {
    copied.value = false;
    showRaw.value = false;
    await nextTick();
    bodyRef.value?.scrollTo({ top: 0 });
    loadPrompt();
  },
  { immediate: true }
);
</script>

<template>
  <section class="detail" :style="{ '--agent-color': agent.color }">
    <header class="detail-header">
      <button class="btn ghost back-btn" @click="emit('back')">
        <span>←</span> 返回列表
      </button>
      <div class="detail-actions">
        <button v-if="agent.custom" class="btn ghost" @click="emit('edit')">✏️ 编辑</button>
        <template v-if="!loading && !loadError">
          <button
            class="btn ghost toggle-btn"
            :class="{ active: !showRaw }"
            @click="showRaw = false"
          >
            预览
          </button>
          <button
            class="btn ghost toggle-btn"
            :class="{ active: showRaw }"
            @click="showRaw = true"
          >
            Markdown 源码
          </button>
          <button class="btn primary copy-btn" :class="{ copied }" @click="onCopy">
            {{ copied ? '✓ 已复制' : '📋 复制提示词' }}
          </button>
        </template>
      </div>
    </header>

    <div ref="bodyRef" class="detail-body">
      <div class="detail-title-block">
        <div class="detail-avatar">{{ agent.emoji }}</div>
        <div class="detail-title-text">
          <h1>{{ agent.name }}</h1>
          <p class="detail-desc">{{ agent.description || '暂无描述' }}</p>
          <div class="detail-meta">
            <span class="tag cat-tag">{{ agent.categoryEmoji }} {{ agent.categoryName }}</span>
            <span v-if="agent.subCategory" class="tag sub-tag">{{ agent.subCategory }}</span>
            <code class="path-tag">{{ agent.path }}</code>
            <span v-if="!loading && !loadError" class="word-count">
              {{ charCount.toLocaleString() }} 字符
            </span>
          </div>
        </div>
      </div>

      <div v-if="loading" class="prompt-state">
        <div class="spinner"></div>
        <p>正在加载提示词…</p>
      </div>
      <div v-else-if="loadError" class="prompt-state">
        <div class="state-emoji">⚠️</div>
        <p>提示词加载失败，请稍后重试</p>
        <button class="btn primary" @click="loadPrompt">重新加载</button>
      </div>
      <template v-else>
        <div v-if="!showRaw" class="markdown-body" v-html="renderedHtml"></div>
        <pre v-else class="raw-prompt">{{ content }}</pre>
      </template>
    </div>
  </section>
</template>
