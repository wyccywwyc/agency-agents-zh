<script setup>
defineProps({
  categories: { type: Array, required: true },
  total: { type: Number, required: true },
  activeCategory: { type: String, required: true }
});
const emit = defineEmits(['select']);
</script>

<template>
  <div class="chip-row">
    <button
      type="button"
      class="chip"
      :class="{ active: activeCategory === 'all' }"
      :aria-pressed="activeCategory === 'all'"
      @click="emit('select', 'all')"
    >
      🏛️ 全部 <em>{{ total }}</em>
    </button>
    <button
      v-for="c in categories"
      :key="c.id"
      type="button"
      class="chip"
      :class="{ active: activeCategory === c.id }"
      :aria-pressed="activeCategory === c.id"
      @click="emit('select', c.id)"
    >
      {{ c.emoji }} {{ c.name }} <em>{{ c.count }}</em>
    </button>
  </div>
</template>
