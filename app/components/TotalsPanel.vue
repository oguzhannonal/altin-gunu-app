<template>
  <div class="card bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200">
    <h2 class="section-title text-amber-800">Özet Bilgiler</h2>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div class="text-center p-3 bg-white rounded-lg shadow-sm">
        <div class="text-2xl font-bold text-amber-600">{{ totals.participantCount }}</div>
        <div class="text-sm text-gray-600">Kişi Sayısı</div>
      </div>

      <div class="text-center p-3 bg-white rounded-lg shadow-sm">
        <div class="text-2xl font-bold text-amber-600">{{ totals.eventCount }}</div>
        <div class="text-sm text-gray-600">Etkinlik Sayısı</div>
      </div>

      <div class="text-center p-3 bg-white rounded-lg shadow-sm">
        <div class="text-2xl font-bold text-amber-600">{{ formattedPot }}</div>
        <div class="text-sm text-gray-600">Etkinlik Potu</div>
      </div>

      <div class="text-center p-3 bg-white rounded-lg shadow-sm">
        <div class="text-2xl font-bold text-amber-600">{{ formattedTotal }}</div>
        <div class="text-sm text-gray-600">Toplam Toplanan</div>
      </div>
    </div>

    <!-- Per-participant breakdown -->
    <div v-if="totals.perParticipant.length > 0">
      <h3 class="text-sm font-semibold text-amber-800 mb-3">Kişi Bazlı Özet</h3>
      <div class="bg-white rounded-lg overflow-hidden shadow-sm">
        <table class="w-full text-sm">
          <thead class="bg-amber-100">
            <tr>
              <th class="text-left px-4 py-2">Kişi</th>
              <th class="text-center px-4 py-2">Tur Sayısı</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(person, index) in totals.perParticipant"
              :key="index"
              class="border-t border-amber-100"
            >
              <td class="px-4 py-2">{{ person.name }}</td>
              <td class="text-center px-4 py-2">{{ person.turnCount }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Settings } from '~/utils/types'

interface ParticipantSummary {
  name: string
  turnCount: number
  totalReceived: number
}

interface Totals {
  participantCount: number
  eventCount: number
  contributionPerPerson: number
  potPerEvent: number
  totalCollected: number
  perParticipant: ParticipantSummary[]
}

const props = defineProps<{
  totals: Totals
  settings: Settings
}>()

const { formatPot } = useSchedule()

const formattedPot = computed(() => formatPot(props.totals.potPerEvent, props.settings))
const formattedTotal = computed(() => formatPot(props.totals.totalCollected, props.settings))
</script>
