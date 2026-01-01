import type { Participant, Settings, ScheduleItem, AppState } from '~/utils/types'

const STORAGE_KEY = 'altin-gunu-state'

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

function getDefaultState(): AppState {
  return {
    participants: [],
    settings: getDefaultSettings(),
    schedule: []
  }
}

// Create shared state outside the composable to ensure singleton behavior
const participants = ref<Participant[]>([])
const settings = ref<Settings>(getDefaultSettings())
const schedule = ref<ScheduleItem[]>([])
const isLoaded = ref<boolean>(false)

export function useLocalState() {
  function loadFromStorage() {
    if (import.meta.client) {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) {
          const state: AppState = JSON.parse(stored)
          participants.value = state.participants || []
          settings.value = { ...getDefaultSettings(), ...state.settings }
          schedule.value = state.schedule || []
        }
      } catch (e) {
        console.error('Failed to load state from localStorage:', e)
      }
      isLoaded.value = true
    }
  }

  function saveToStorage() {
    if (import.meta.client) {
      try {
        const state: AppState = {
          participants: participants.value,
          settings: settings.value,
          schedule: schedule.value
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      } catch (e) {
        console.error('Failed to save state to localStorage:', e)
      }
    }
  }

  function generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 9)
  }

  function addParticipant(name: string) {
    if (name.trim()) {
      participants.value.push({
        id: generateId(),
        name: name.trim()
      })
      saveToStorage()
    }
  }

  function removeParticipant(id: string) {
    const index = participants.value.findIndex((p) => p.id === id)
    if (index > -1) {
      participants.value.splice(index, 1)
      saveToStorage()
    }
  }

  function updateParticipant(id: string, name: string) {
    const participant = participants.value.find((p) => p.id === id)
    if (participant) {
      participant.name = name.trim()
      saveToStorage()
    }
  }

  function moveParticipant(id: string, direction: 'up' | 'down') {
    const index = participants.value.findIndex((p) => p.id === id)
    if (index === -1) return

    if (direction === 'up' && index > 0) {
      const temp = participants.value[index]
      participants.value[index] = participants.value[index - 1]
      participants.value[index - 1] = temp
      saveToStorage()
    } else if (direction === 'down' && index < participants.value.length - 1) {
      const temp = participants.value[index]
      participants.value[index] = participants.value[index + 1]
      participants.value[index + 1] = temp
      saveToStorage()
    }
  }

  function updateSettings(newSettings: Partial<Settings>) {
    settings.value = { ...settings.value, ...newSettings }
    saveToStorage()
  }

  function setSchedule(newSchedule: ScheduleItem[]) {
    schedule.value = newSchedule
    saveToStorage()
  }

  function clearAll() {
    participants.value = []
    settings.value = getDefaultSettings()
    schedule.value = []
    saveToStorage()
  }

  return {
    participants,
    settings,
    schedule,
    isLoaded,
    loadFromStorage,
    saveToStorage,
    addParticipant,
    removeParticipant,
    updateParticipant,
    moveParticipant,
    updateSettings,
    setSchedule,
    clearAll
  }
}
