<script setup>
defineProps({
  categories: { type: Array, required: true },
  total: { type: Number, required: true },
  activeCategory: { type: String, required: true }
});
const emit = defineEmits(['select', 'home']);
</script>

<template>
  <aside class="sidebar">
    <div class="logo" @click="emit('home')">
      <span class="logo-emoji">🤖</span>
      <div class="logo-text">
        <strong>AI 专家角色库</strong>
        <small>为你的任务，找到合适的 AI 专家</small>
      </div>
    </div>

    <nav class="category-nav">
      <button
        class="cat-item"
        :class="{ active: activeCategory === 'all' }"
        @click="emit('select', 'all')"
      >
        <span class="cat-emoji">🏛️</span>
        <span class="cat-name">全部</span>
        <span class="cat-count">{{ total }}</span>
      </button>
      <button
        v-for="c in categories"
        :key="c.id"
        class="cat-item"
        :class="{ active: activeCategory === c.id }"
        @click="emit('select', c.id)"
      >
        <span class="cat-emoji">{{ c.emoji }}</span>
        <span class="cat-name">{{ c.name }}</span>
        <span class="cat-count">{{ c.count }}</span>
      </button>
    </nav>

    <div class="sidebar-footer">
      共 {{ total }} 个专家角色 · {{ categories.length }} 个分类
    </div>
  </aside>
</template>
