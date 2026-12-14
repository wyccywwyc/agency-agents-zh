<script setup>
import { computed, onBeforeUnmount, onMounted, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import AgentDetail from '../components/AgentDetail.vue';
import { useAgents } from '../composables/useAgents.js';

const props = defineProps({
  id: { type: String, required: true }
});

const router = useRouter();
const { findAgentById } = useAgents();

const agent = computed(() => findAgentById(props.id));

const BASE_TITLE = 'Agency Agents 智能体展览馆';

// 标题随详情同步，便于多标签与读屏识别
watchEffect(() => {
  if (agent.value) document.title = `${agent.value.name} · 智能体展览馆`;
});

// 非法或已下线的 id 直接回列表
watchEffect(() => {
  if (!agent.value) router.replace({ name: 'agent-list' });
});

function backToList() {
  router.push({ name: 'agent-list' });
}

function editAgent() {
  router.push({ name: 'agent-edit', params: { id: props.id } });
}

function onGlobalKeydown(e) {
  if (e.key === 'Escape') backToList();
}

onMounted(() => window.addEventListener('keydown', onGlobalKeydown));
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown);
  document.title = BASE_TITLE;
});
</script>

<template>
  <AgentDetail v-if="agent" :agent="agent" @back="backToList" @edit="editAgent" />
</template>
