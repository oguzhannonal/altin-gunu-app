<template>
  <div class="card">
    <h2 class="section-title">Katılımcılar</h2>

    <!-- Add new participant -->
    <div class="flex gap-2 mb-4">
      <input
        v-model="newName"
        type="text"
        class="input-field flex-1"
        placeholder="İsim girin"
        @keyup.enter="handleAdd"
      />
      <button class="btn btn-primary" :disabled="!newName.trim()" @click="handleAdd">Ekle</button>
    </div>

    <!-- Validation message -->
    <p v-if="participants.length < 2 && participants.length > 0" class="text-amber-600 text-sm mb-4">
      En az 2 katılımcı gereklidir.
    </p>

    <!-- Participants list -->
    <div v-if="participants.length === 0" class="text-gray-500 text-center py-4">
      Henüz katılımcı eklenmedi.
    </div>

    <ul class="space-y-2">
      <li
        v-for="(participant, index) in participants"
        :key="participant.id"
        class="flex items-center gap-2 p-3 bg-gray-50 rounded-lg"
      >
        <span class="w-8 h-8 flex items-center justify-center bg-amber-100 text-amber-800 rounded-full text-sm font-medium">
          {{ index + 1 }}
        </span>

        <input
          v-if="editingId === participant.id"
          v-model="editingName"
          type="text"
          class="input-field flex-1"
          @keyup.enter="saveEdit"
          @keyup.escape="cancelEdit"
          @blur="saveEdit"
        />
        <span v-else class="flex-1 font-medium">{{ participant.name }}</span>

        <div class="flex gap-1">
          <!-- Move up -->
          <button
            class="btn btn-secondary btn-sm"
            :disabled="index === 0"
            title="Yukarı"
            @click="$emit('move', participant.id, 'up')"
          >
            ↑
          </button>

          <!-- Move down -->
          <button
            class="btn btn-secondary btn-sm"
            :disabled="index === participants.length - 1"
            title="Aşağı"
            @click="$emit('move', participant.id, 'down')"
          >
            ↓
          </button>

          <!-- Edit -->
          <button
            v-if="editingId !== participant.id"
            class="btn btn-secondary btn-sm"
            title="Düzenle"
            @click="startEdit(participant)"
          >
            ✎
          </button>

          <!-- Delete -->
          <button class="btn btn-danger btn-sm" title="Sil" @click="$emit('remove', participant.id)">
            ✕
          </button>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import type { Participant } from '~/utils/types'

const props = defineProps<{
  participants: Participant[]
}>()

const emit = defineEmits<{
  (e: 'add', name: string): void
  (e: 'remove', id: string): void
  (e: 'update', id: string, name: string): void
  (e: 'move', id: string, direction: 'up' | 'down'): void
}>()

const newName = ref('')
const editingId = ref<string | null>(null)
const editingName = ref('')

function handleAdd() {
  if (newName.value.trim()) {
    emit('add', newName.value.trim())
    newName.value = ''
  }
}

function startEdit(participant: Participant) {
  editingId.value = participant.id
  editingName.value = participant.name
}

function saveEdit() {
  if (editingId.value && editingName.value.trim()) {
    emit('update', editingId.value, editingName.value.trim())
  }
  cancelEdit()
}

function cancelEdit() {
  editingId.value = null
  editingName.value = ''
}
</script>
