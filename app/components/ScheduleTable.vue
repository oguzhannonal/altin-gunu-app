<template>
  <div class="card">
    <div class="flex items-center justify-between mb-4">
      <h2 class="section-title mb-0">Takvim</h2>

      <div class="flex gap-2">
        <button class="btn btn-success" @click="$emit('export-png')">
          Görsel Olarak İndir (PNG)
        </button>
        <button class="btn btn-primary" style="background-color: #25D366; border-color: #25D366;" @click="$emit('share-whatsapp')">
          WhatsApp'ta Paylaş
        </button>
      </div>
    </div>

    <!-- Settings Summary Header -->
    <div class="bg-gray-100 rounded-lg p-4 mb-4 text-sm">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-2">
        <div>
          <span class="text-gray-500">Başlangıç:</span>
          <span class="font-medium ml-1">{{ formatDateTR(schedule[0]?.dateISO || '') }}</span>
        </div>
        <div>
          <span class="text-gray-500">Sıklık:</span>
          <span class="font-medium ml-1">{{ FREQUENCY_LABELS[settings.frequency] }}</span>
        </div>
        <div>
          <span class="text-gray-500">Katkı:</span>
          <span class="font-medium ml-1">{{ formatContribution(settings) }}</span>
        </div>
        <div>
          <span class="text-gray-500">Etkinlik:</span>
          <span class="font-medium ml-1">{{ schedule.length }} adet</span>
        </div>
      </div>
    </div>

    <!-- Show more / pagination -->
    <div v-if="schedule.length > displayLimit && !showAll" class="mb-4">
      <button class="btn btn-secondary w-full" @click="showAll = true">
        Tümünü Göster ({{ schedule.length }} etkinlik)
      </button>
    </div>

    <!-- Schedule Table -->
    <div class="overflow-x-auto">
      <table class="w-full">
        <thead class="bg-amber-500 text-white">
          <tr>
            <th class="text-left px-4 py-3 rounded-tl-lg">Sıra</th>
            <th class="text-left px-4 py-3">Tarih</th>
            <th class="text-left px-4 py-3 rounded-tr-lg">Kişi</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, index) in displayedSchedule"
            :key="item.turnNumber"
            :class="[
              'border-b border-gray-100 hover:bg-amber-50 transition-colors',
              index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
            ]"
          >
            <td class="px-4 py-3">
              <span class="inline-flex items-center justify-center w-8 h-8 bg-amber-100 text-amber-800 rounded-full text-sm font-medium">
                {{ item.turnNumber }}
              </span>
            </td>
            <td class="px-4 py-3">{{ formatDateWithDayTR(item.dateISO) }}</td>
            <td class="px-4 py-3 font-medium">{{ item.participantName }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Show less button -->
    <div v-if="showAll && schedule.length > displayLimit" class="mt-4">
      <button class="btn btn-secondary w-full" @click="showAll = false">
        Daha Az Göster
      </button>
    </div>

    <!-- Empty state -->
    <div v-if="schedule.length === 0" class="text-center py-8 text-gray-500">
      Takvim oluşturmak için en az 2 katılımcı ekleyin ve "Takvim Oluştur" butonuna tıklayın.
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ScheduleItem, Settings } from '~/utils/types'
import { FREQUENCY_LABELS } from '~/utils/types'
import { formatDateTR, formatDateWithDayTR } from '~/utils/date'

const props = defineProps<{
  schedule: ScheduleItem[]
  settings: Settings
}>()

defineEmits<{
  (e: 'export-png'): void
  (e: 'share-whatsapp'): void
}>()

const { formatContribution } = useSchedule()

const displayLimit = 20
const showAll = ref(false)

const displayedSchedule = computed(() => {
  if (showAll.value) {
    return props.schedule
  }
  return props.schedule.slice(0, displayLimit)
})
</script>
