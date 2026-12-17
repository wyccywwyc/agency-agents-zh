<script setup>
import { onActivated, onBeforeUnmount, onDeactivated, onMounted, ref } from 'vue';

defineProps({
  modelValue: { type: String, default: '' }
});
const emit = defineEmits(['update:modelValue']);

const inputRef = ref(null);

/* 快捷键：/ 聚焦搜索，Esc 清空并失焦 */
function onGlobalKeydown(e) {
  const el = inputRef.value;
  if (!el) return;
  const focused = document.activeElement === el;
  if (e.key === '/' && !focused) {
    e.preventDefault();
    el.focus();
  } else if (e.key === 'Escape' && focused) {
    emit('update:modelValue', '');
    el.blur();
  }
}

// 列表页被 keep-alive 缓存时，失活后不应继续抢占全局快捷键
onMounted(() => window.addEventListener('keydown', onGlobalKeydown));
onActivated(() => window.addEventListener('keydown', onGlobalKeydown));
onDeactivated(() => window.removeEventListener('keydown', onGlobalKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onGlobalKeydown));
</script>

<template>
  <div class="search-box">
    <span class="search-icon">🔍</span>
    <input
      ref="inputRef"
      :value="modelValue"
      type="text"
      aria-label="搜索专家角色"
      placeholder="搜索专家角色名称、描述、文件路径…"
      @input="emit('update:modelValue', $event.target.value)"
    />
    <kbd v-if="!modelValue" class="search-kbd">/</kbd>
    <button v-else type="button" class="search-clear" aria-label="清空搜索" @click="emit('update:modelValue', '')">✕</button>
  </div>
</template>
