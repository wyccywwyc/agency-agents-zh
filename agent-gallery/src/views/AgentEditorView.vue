<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue';
import { onBeforeRouteLeave, useRouter } from 'vue-router';
import { useAgents } from '../composables/useAgents.js';
import {
  findCustomAgentById,
  removeCustomAgent,
  saveCustomAgent
} from '../composables/useCustomAgents.js';

const props = defineProps({
  id: { type: String, default: '' }
});

const router = useRouter();
const { categories, activeCategory } = useAgents();

const isEditing = computed(() => !!props.id);
const target = computed(() => (props.id ? findCustomAgentById(props.id) : null));

const error = ref('');
const confirmingDelete = ref(false);
let confirmTimer = null;

// 离开确认：表单有改动且未保存时，先弹窗确认
const initialForm = ref(null);
const allowLeave = ref(false);
const showLeaveDialog = ref(false);
let pendingPath = '';

const form = ref({
  name: '',
  emoji: '🧩',
  category: '',
  description: '',
  prompt: ''
});

const isDirty = computed(
  () => !!initialForm.value && JSON.stringify(form.value) !== JSON.stringify(initialForm.value)
);

onBeforeRouteLeave((to) => {
  if (allowLeave.value || !isDirty.value) return true;
  pendingPath = to.fullPath;
  showLeaveDialog.value = true;
  return false;
});

function confirmLeave() {
  allowLeave.value = true;
  showLeaveDialog.value = false;
  router.push(pendingPath || { name: 'agent-list' });
}

function cancelLeave() {
  showLeaveDialog.value = false;
}

function onGlobalKeydown(e) {
  if (e.key === 'Escape' && showLeaveDialog.value) cancelLeave();
}

onMounted(() => window.addEventListener('keydown', onGlobalKeydown));
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown);
  clearTimeout(confirmTimer);
});

function resetForm() {
  error.value = '';
  confirmingDelete.value = false;
  showLeaveDialog.value = false;
  allowLeave.value = false;
  const agent = target.value;
  if (agent) {
    form.value = {
      name: agent.name,
      emoji: agent.emoji,
      category: agent.category,
      description: agent.description || '',
      prompt: agent.prompt || ''
    };
  } else {
    form.value = {
      name: '',
      emoji: '🧩',
      category: activeCategory.value !== 'all' ? activeCategory.value : categories.value[0]?.id || '',
      description: '',
      prompt: ''
    };
  }
  // 记录初始值，用于判断是否已填写/修改过
  initialForm.value = { ...form.value };
}

resetForm();
watch(() => props.id, resetForm);

// 非自定义（或已删除）的 id 不允许进入编辑
watchEffect(() => {
  if (props.id && !target.value) router.replace({ name: 'agent-list' });
});

function onSave() {
  const name = form.value.name.trim();
  const prompt = form.value.prompt;

  if (!name) {
    error.value = '请填写专家角色名称';
    return;
  }
  if (!prompt.trim()) {
    error.value = '请填写提示词内容';
    return;
  }

  const category = categories.value.find((c) => c.id === form.value.category);
  if (!category) {
    error.value = '请选择所属分类';
    return;
  }

  const record = saveCustomAgent({
    id: target.value?.id || null,
    name,
    emoji: form.value.emoji.trim() || '🧩',
    description: form.value.description.trim(),
    prompt,
    category: category.id,
    categoryName: category.name,
    categoryEmoji: category.emoji
  });

  allowLeave.value = true;
  router.replace({ name: 'agent-detail', params: { id: record.id } });
}

function onCancel() {
  router.push({ name: 'agent-list' });
}

function onDelete() {
  if (!target.value) return;
  // 二次确认，避免误删（原生 confirm 在部分内嵌浏览器里会被拦截）
  if (!confirmingDelete.value) {
    confirmingDelete.value = true;
    clearTimeout(confirmTimer);
    confirmTimer = setTimeout(() => (confirmingDelete.value = false), 3000);
    return;
  }
  clearTimeout(confirmTimer);
  removeCustomAgent(target.value.id);
  allowLeave.value = true;
  router.replace({ name: 'agent-list' });
}
</script>

<template>
  <section class="editor">
    <header class="editor-header">
      <button class="btn ghost" @click="onCancel">
        <span>←</span> 返回列表
      </button>
      <h1>{{ isEditing ? '编辑专家角色' : '新建专家角色' }}</h1>
    </header>

    <form class="editor-form" @submit.prevent="onSave">
      <div class="field-row">
        <div class="field">
          <label for="agent-name">名称 *</label>
          <input id="agent-name" v-model="form.name" type="text" placeholder="例如：增长实验设计师" />
        </div>
        <div class="field field-emoji">
          <label for="agent-emoji">图标</label>
          <input id="agent-emoji" v-model="form.emoji" type="text" maxlength="4" placeholder="🧩" />
        </div>
      </div>

      <div class="field">
        <label for="agent-category">所属分类 *</label>
        <select id="agent-category" v-model="form.category">
          <option v-for="c in categories" :key="c.id" :value="c.id">
            {{ c.emoji }} {{ c.name }}
          </option>
        </select>
      </div>

      <div class="field">
        <label for="agent-desc">简介</label>
        <textarea
          id="agent-desc"
          v-model="form.description"
          rows="2"
          placeholder="一句话说明这个专家角色擅长什么"
        ></textarea>
      </div>

      <div class="field">
        <label for="agent-prompt">提示词（Markdown）*</label>
        <textarea
          id="agent-prompt"
          v-model="form.prompt"
          class="prompt-input"
          rows="18"
          spellcheck="false"
          placeholder="# 角色&#10;&#10;你是一位……&#10;&#10;## 目标&#10;…"
        ></textarea>
        <span class="editor-hint">支持 Markdown 语法，保存后可在详情页预览与复制。</span>
      </div>

      <p v-if="error" class="field-error" role="alert">{{ error }}</p>

      <div class="editor-actions">
        <button v-if="isEditing" type="button" class="btn ghost danger-btn" @click="onDelete">
          {{ confirmingDelete ? '再次点击确认删除' : '删除' }}
        </button>
        <button type="button" class="btn ghost" @click="onCancel">取消</button>
        <button type="submit" class="btn primary">保存</button>
      </div>
    </form>

    <div v-if="showLeaveDialog" class="modal-mask" @click.self="cancelLeave">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="leave-title">
        <h2 id="leave-title">{{ isEditing ? '放弃未保存的修改？' : '关闭新建专家角色页面？' }}</h2>
        <p>当前填写的内容还没有保存，离开后不会保留。</p>
        <div class="modal-actions">
          <button type="button" class="btn ghost" @click="cancelLeave">继续编辑</button>
          <button type="button" class="btn primary" @click="confirmLeave">离开并丢弃</button>
        </div>
      </div>
    </div>
  </section>
</template>
