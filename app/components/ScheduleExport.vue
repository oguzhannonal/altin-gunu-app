<template>
  <div ref="exportRef" class="export-container bg-white p-6">
    <!-- Header -->
    <div class="text-center mb-6">
      <h1 class="text-2xl font-bold text-amber-600 mb-2">Altın Günü Takvimi</h1>
      <div class="text-gray-600">
        {{ formatDateTR(schedule[0]?.dateISO || '') }} - {{ formatDateTR(schedule[schedule.length - 1]?.dateISO || '') }}
      </div>
    </div>

    <!-- Settings Summary -->
    <div class="bg-amber-50 rounded-lg p-4 mb-4 text-sm">
      <div class="grid grid-cols-2 gap-2">
        <div><span class="text-gray-500">Sıklık:</span> <span class="font-medium">{{ FREQUENCY_LABELS[settings.frequency] }}</span></div>
        <div><span class="text-gray-500">Katkı:</span> <span class="font-medium">{{ formatContribution(settings) }}</span></div>
        <div><span class="text-gray-500">Kişi Sayısı:</span> <span class="font-medium">{{ totals.participantCount }}</span></div>
        <div><span class="text-gray-500">Etkinlik Potu:</span> <span class="font-medium">{{ formatPot(totals.potPerEvent, settings) }}</span></div>
      </div>
    </div>

    <!-- Schedule Table -->
    <table class="w-full text-sm mb-4">
      <thead class="bg-amber-500 text-white">
        <tr>
          <th class="text-left px-3 py-2">Sıra</th>
          <th class="text-left px-3 py-2">Tarih</th>
          <th class="text-left px-3 py-2">Kişi</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(item, index) in schedule"
          :key="item.turnNumber"
          :class="index % 2 === 0 ? 'bg-white' : 'bg-gray-50'"
        >
          <td class="px-3 py-2 font-medium">{{ item.turnNumber }}</td>
          <td class="px-3 py-2">{{ formatDateTR(item.dateISO) }}</td>
          <td class="px-3 py-2">{{ item.participantName }}</td>
        </tr>
      </tbody>
    </table>

    <!-- Footer -->
    <div class="text-center text-xs text-gray-400 mt-4">
      Altın Günü Planlama Uygulaması
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ScheduleItem, Settings } from '~/utils/types'
import { FREQUENCY_LABELS } from '~/utils/types'
import { formatDateTR } from '~/utils/date'

interface Totals {
  participantCount: number
  eventCount: number
  contributionPerPerson: number
  potPerEvent: number
  totalCollected: number
  perParticipant: { name: string; turnCount: number; totalReceived: number }[]
}

defineProps<{
  schedule: ScheduleItem[]
  settings: Settings
  totals: Totals
}>()

const exportRef = ref<HTMLElement | null>(null)

const { formatContribution, formatPot } = useSchedule()

defineExpose({
  exportRef
})
</script>

<style scoped>
.export-container {
  width: 600px;
  max-width: 100%;
}
</style>
