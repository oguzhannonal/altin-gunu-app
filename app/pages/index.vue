<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="container mx-auto px-4 max-w-6xl">
      <!-- Header -->
      <header class="text-center mb-8">
        <h1 class="text-3xl md:text-4xl font-bold text-amber-600 mb-2">Altın Günü</h1>
        <p class="text-gray-600">Altın günü etkinliklerinizi kolayca planlayın ve paylaşın</p>
      </header>

      <!-- Main Content Grid -->
      <div v-if="isLoaded" class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <!-- Left Column: Participants and Settings -->
        <div class="space-y-6">
          <ParticipantsEditor
            :participants="participants"
            @add="addParticipant"
            @remove="removeParticipant"
            @update="updateParticipant"
            @move="moveParticipant"
          />

          <ScheduleSettings :settings="settings" @update="updateSettings" />
        </div>

        <!-- Right Column: Schedule Preview -->
        <div class="space-y-6">
          <!-- Generate Button -->
          <div class="card">
            <button
              class="btn btn-primary w-full text-lg py-3"
              :disabled="participants.length < 2"
              @click="handleGenerateSchedule"
            >
              Takvim Oluştur
            </button>
            <p v-if="participants.length < 2" class="text-center text-amber-600 text-sm mt-2">
              En az 2 katılımcı gereklidir
            </p>
            <p v-if="needsRegeneration" class="text-center text-amber-600 text-sm mt-2">
              Ayarlar değişti, takvimi yeniden oluşturun
            </p>
            
            <!-- Reset Button -->
            <button
              class="btn btn-danger w-full mt-3"
              @click="handleReset"
            >
              Sıfırla
            </button>
          </div>

          <!-- Totals Panel -->
          <TotalsPanel v-if="schedule.length > 0" :totals="totals" :settings="settings" />
        </div>
      </div>

      <!-- Loading state -->
      <div v-else class="flex justify-center items-center py-20">
        <div class="text-gray-500">Yükleniyor...</div>
      </div>

      <!-- Schedule Table (Full Width) -->
      <div v-if="isLoaded && schedule.length > 0">
        <ScheduleTable
          :schedule="schedule"
          :settings="settings"
          @export-png="handleExportPng"
          @share-whatsapp="handleShareWhatsApp"
        />
      </div>

      <!-- Hidden Export Container - positioned off-screen but rendered -->
      <div class="fixed -left-[9999px] top-0" aria-hidden="true">
        <ScheduleExport
          v-if="isLoaded && schedule.length > 0"
          ref="scheduleExportRef"
          :schedule="schedule"
          :settings="settings"
          :totals="totals"
        />
      </div>
    </div>
    
    <!-- Reset Confirm Modal -->
    <ConfirmModal
      v-model:show="showResetModal"
      title="Sıfırla"
      message="Tüm katılımcılar, ayarlar ve takvim silinecek. Bu işlemi geri alamazsınız. Devam etmek istiyor musunuz?"
      confirm-text="Evet, Sıfırla"
      cancel-text="İptal"
      type="danger"
      @confirm="confirmReset"
    />
  </div>
</template>

<script setup lang="ts">
import type { Settings } from '~/utils/types'
import { FREQUENCY_LABELS, MONTH_NAMES } from '~/utils/types'
import { formatDateTR } from '~/utils/date'

const {
  participants,
  settings,
  schedule,
  isLoaded,
  loadFromStorage,
  addParticipant,
  removeParticipant,
  updateParticipant,
  moveParticipant,
  updateSettings,
  setSchedule,
  clearAll
} = useLocalState()

const { generateSchedule, calculateTotals, formatContribution } = useSchedule()

const scheduleExportRef = ref<{ exportRef: HTMLElement | null } | null>(null)
const needsRegeneration = ref(false)
const showResetModal = ref(false)

// Load state on mount
onMounted(() => {
  loadFromStorage()
})

// Mark as needing regeneration when settings or participants change
watch(
  [() => participants.value, () => settings.value],
  () => {
    if (schedule.value.length > 0) {
      needsRegeneration.value = true
    }
  },
  { deep: true }
)

// Calculate totals
const totals = computed(() => {
  return calculateTotals(schedule.value, settings.value, participants.value.length)
})

function handleGenerateSchedule() {
  const newSchedule = generateSchedule(participants.value, settings.value)
  setSchedule(newSchedule)
  needsRegeneration.value = false
}

function handleReset() {
  showResetModal.value = true
}

function confirmReset() {
  clearAll()
  needsRegeneration.value = false
}

async function handleExportPng() {
  const exportElement = scheduleExportRef.value?.exportRef
  
  if (!exportElement) {
    console.error('Export element not found', scheduleExportRef.value)
    alert('Export elementi bulunamadı. Lütfen önce takvim oluşturun.')
    return
  }

  try {
    const { toPng } = await import('html-to-image')
    
    // Clone the element and make it visible for rendering
    const clone = exportElement.cloneNode(true) as HTMLElement
    clone.style.position = 'absolute'
    clone.style.left = '0'
    clone.style.top = '0'
    document.body.appendChild(clone)
    
    const dataUrl = await toPng(clone, {
      quality: 1,
      backgroundColor: '#ffffff',
      pixelRatio: 2
    })
    
    // Remove the clone
    document.body.removeChild(clone)

    // Download the image
    const link = document.createElement('a')
    link.download = `altin-gunu-takvim-${new Date().toISOString().split('T')[0]}.png`
    link.href = dataUrl
    link.click()
  } catch (error) {
    console.error('Failed to export PNG:', error)
    alert('Görsel oluşturulurken bir hata oluştu: ' + (error as Error).message)
  }
}

function handleShareWhatsApp() {
  const s = settings.value
  const contribution = formatContribution(s)

  let message = `*Altın Günü Takvimi*\n\n`
  message += `Başlangıç: ${s.startDay} ${MONTH_NAMES[s.startMonth - 1]} ${s.startYear}\n`
  message += `Sıklık: ${FREQUENCY_LABELS[s.frequency]}\n`
  message += `Katkı: ${contribution}\n\n`
  message += `*Takvim:*\n`

  // Add first 10 items
  const itemsToShow = schedule.value.slice(0, 10)
  for (const item of itemsToShow) {
    message += `${item.turnNumber}. ${formatDateTR(item.dateISO)} - ${item.participantName}\n`
  }

  if (schedule.value.length > 10) {
    message += `\n... ve ${schedule.value.length - 10} etkinlik daha\n`
  }

  message += `\nGörseli indirip WhatsApp'tan ek olarak gönderebilirsiniz.`

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`
  window.open(whatsappUrl, '_blank')
}
</script>
