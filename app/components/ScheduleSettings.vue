<template>
  <div class="card">
    <h2 class="section-title">Ayarlar</h2>

    <div class="space-y-6">
      <!-- Start Date Section -->
      <div>
        <h3 class="text-sm font-semibold text-gray-600 mb-3">Başlangıç Tarihi</h3>
        <div class="grid grid-cols-3 gap-3">
          <!-- Year -->
          <div>
            <label class="block text-sm text-gray-500 mb-1">Yıl</label>
            <select v-model.number="localSettings.startYear" class="input-field" @change="emitUpdate">
              <option v-for="year in yearRange" :key="year" :value="year">
                {{ year }}
              </option>
            </select>
          </div>

          <!-- Month -->
          <div>
            <label class="block text-sm text-gray-500 mb-1">Ay</label>
            <select v-model.number="localSettings.startMonth" class="input-field" @change="handleMonthChange">
              <option v-for="(month, index) in MONTH_NAMES" :key="index" :value="index + 1">
                {{ month }}
              </option>
            </select>
          </div>

          <!-- Day -->
          <div>
            <label class="block text-sm text-gray-500 mb-1">Gün</label>
            <select v-model.number="localSettings.startDay" class="input-field" @change="emitUpdate">
              <option v-for="day in daysInMonth" :key="day" :value="day">
                {{ day }}
              </option>
            </select>
          </div>
        </div>
      </div>

      <!-- Frequency Section -->
      <div>
        <label class="block text-sm font-semibold text-gray-600 mb-2">Sıklık</label>
        <div class="grid grid-cols-3 gap-2">
          <button
            v-for="(label, key) in FREQUENCY_LABELS"
            :key="key"
            class="btn text-sm"
            :class="localSettings.frequency === key ? 'btn-primary' : 'btn-secondary'"
            @click="localSettings.frequency = key; emitUpdate()"
          >
            {{ label }}
          </button>
        </div>
      </div>

      <!-- Contribution Section -->
      <div>
        <h3 class="text-sm font-semibold text-gray-600 mb-3">Katkı</h3>

        <!-- Contribution Type -->
        <div class="flex gap-2 mb-3">
          <button
            v-for="(label, key) in CONTRIBUTION_TYPE_LABELS"
            :key="key"
            class="btn flex-1"
            :class="localSettings.contributionType === key ? 'btn-primary' : 'btn-secondary'"
            @click="localSettings.contributionType = key; emitUpdate()"
          >
            {{ label }}
          </button>
        </div>

        <!-- Amount and Unit -->
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-sm text-gray-500 mb-1">Miktar</label>
            <input
              v-model.number="localSettings.amount"
              type="number"
              min="0"
              step="0.01"
              class="input-field"
              @change="emitUpdate"
            />
          </div>

          <div v-if="localSettings.contributionType === 'money'">
            <label class="block text-sm text-gray-500 mb-1">Para Birimi</label>
            <input type="text" class="input-field bg-gray-100" value="TRY" disabled />
          </div>

          <div v-else>
            <label class="block text-sm text-gray-500 mb-1">Altın Birimi</label>
            <select v-model="localSettings.goldUnit" class="input-field" @change="emitUpdate">
              <option v-for="unit in GOLD_UNIT_OPTIONS" :key="unit" :value="unit">
                {{ unit }}
              </option>
            </select>
          </div>
        </div>
      </div>

      <!-- Horizon Section -->
      <div>
        <label class="block text-sm font-semibold text-gray-600 mb-2">Takvim Süresi</label>
        <div class="space-y-2">
          <label
            v-for="(label, key) in HORIZON_MODE_LABELS"
            :key="key"
            class="flex items-center gap-2 p-2 rounded hover:bg-gray-50 cursor-pointer"
          >
            <input
              v-model="localSettings.horizonMode"
              type="radio"
              :value="key"
              class="text-amber-500 focus:ring-amber-500"
              @change="emitUpdate"
            />
            <span>{{ label }}</span>
          </label>

          <!-- Event Count Input -->
          <div v-if="localSettings.horizonMode === 'eventCount'" class="ml-6 mt-2">
            <input
              v-model.number="localSettings.eventCount"
              type="number"
              min="1"
              class="input-field w-32"
              placeholder="Etkinlik sayısı"
              @change="emitUpdate"
            />
          </div>

          <!-- End Month Inputs -->
          <div v-if="localSettings.horizonMode === 'endMonth'" class="ml-6 mt-2 flex gap-3">
            <div>
              <label class="block text-sm text-gray-500 mb-1">Bitiş Yılı</label>
              <select v-model.number="localSettings.endYear" class="input-field" @change="emitUpdate">
                <option v-for="year in yearRange" :key="year" :value="year">
                  {{ year }}
                </option>
              </select>
            </div>
            <div>
              <label class="block text-sm text-gray-500 mb-1">Bitiş Ayı</label>
              <select v-model.number="localSettings.endMonth" class="input-field" @change="emitUpdate">
                <option v-for="(month, index) in MONTH_NAMES" :key="index" :value="index + 1">
                  {{ month }}
                </option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Settings, Frequency, ContributionType, HorizonMode } from '~/utils/types'
import {
  FREQUENCY_LABELS,
  CONTRIBUTION_TYPE_LABELS,
  GOLD_UNIT_OPTIONS,
  HORIZON_MODE_LABELS,
  MONTH_NAMES
} from '~/utils/types'
import { getYearRange, getDaysArray, clampDay } from '~/utils/date'

function getDefaultSettings(): Settings {
  const now = new Date()
  return {
    startYear: now.getFullYear(),
    startMonth: now.getMonth() + 1,
    startDay: 1,
    frequency: 'monthly',
    contributionType: 'gold',
    amount: 1,
    currency: 'TRY',
    goldUnit: 'Çeyrek',
    horizonMode: 'oneCycle',
    eventCount: 12,
    endYear: now.getFullYear() + 1,
    endMonth: now.getMonth() + 1
  }
}

const props = defineProps<{
  settings: Settings
}>()

const emit = defineEmits<{
  (e: 'update', settings: Partial<Settings>): void
}>()

const yearRange = getYearRange()

const localSettings = reactive<Settings>({ ...getDefaultSettings(), ...props.settings })

// Watch for external changes
watch(
  () => props.settings,
  (newSettings) => {
    if (newSettings) {
      Object.assign(localSettings, newSettings)
    }
  },
  { deep: true, immediate: true }
)

const daysInMonth = computed(() => getDaysArray(localSettings.startYear, localSettings.startMonth))

function handleMonthChange() {
  // Clamp day when month changes
  localSettings.startDay = clampDay(localSettings.startDay, localSettings.startYear, localSettings.startMonth)
  emitUpdate()
}

function emitUpdate() {
  emit('update', { ...localSettings })
}
</script>
