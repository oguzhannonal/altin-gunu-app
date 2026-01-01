import type { Participant, Settings, ScheduleItem } from '~/utils/types'
import { makeDate, addInterval, toISO } from '~/utils/date'
import { differenceInMonths } from 'date-fns'

export function useSchedule() {
  /**
   * Fisher-Yates shuffle algorithm for randomizing array
   */
  function shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array]
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    return shuffled
  }

  /**
   * Calculate the number of events based on horizon mode
   */
  function resolveEventCount(settings: Settings, participantCount: number): number {
    switch (settings.horizonMode) {
      case 'oneCycle':
        return participantCount

      case 'eventCount':
        return settings.eventCount || participantCount

      case 'endMonth': {
        if (!settings.endYear || !settings.endMonth) {
          return participantCount
        }
        const startDate = makeDate(settings.startYear, settings.startMonth, settings.startDay)
        const endDate = makeDate(settings.endYear, settings.endMonth, 1)
        const monthsDiff = differenceInMonths(endDate, startDate)

        if (settings.frequency === 'monthly') {
          return Math.max(1, monthsDiff + 1)
        } else if (settings.frequency === 'biweekly') {
          // Approximately 2 events per month
          return Math.max(1, (monthsDiff + 1) * 2)
        } else {
          // Weekly - approximately 4 events per month
          return Math.max(1, (monthsDiff + 1) * 4)
        }
      }

      default:
        return participantCount
    }
  }

  /**
   * Generate schedule based on participants and settings
   * Participants order is randomized for each cycle
   */
  function generateSchedule(participants: Participant[], settings: Settings): ScheduleItem[] {
    if (participants.length < 2) {
      return []
    }

    const N = participants.length
    const M = resolveEventCount(settings, N)
    const startDate = makeDate(settings.startYear, settings.startMonth, settings.startDay)

    const schedule: ScheduleItem[] = []
    
    // Shuffle participants for random order
    let shuffledParticipants = shuffleArray(participants)
    let cycleIndex = 0

    for (let i = 0; i < M; i++) {
      // Start a new cycle with fresh shuffle when we've gone through all participants
      if (cycleIndex >= N) {
        shuffledParticipants = shuffleArray(participants)
        cycleIndex = 0
      }

      const eventDate = addInterval(startDate, settings.frequency, i)
      const participant = shuffledParticipants[cycleIndex]

      schedule.push({
        dateISO: toISO(eventDate),
        participantId: participant.id,
        participantName: participant.name,
        turnNumber: i + 1
      })

      cycleIndex++
    }

    return schedule
  }

  /**
   * Calculate totals for the schedule
   */
  function calculateTotals(schedule: ScheduleItem[], settings: Settings | undefined | null, participantCount: number) {
    const defaultTotals = {
      participantCount: 0,
      eventCount: 0,
      contributionPerPerson: 0,
      potPerEvent: 0,
      totalCollected: 0,
      perParticipant: [] as { name: string; turnCount: number; totalReceived: number }[]
    }

    if (!settings || !schedule.length) {
      return defaultTotals
    }

    const eventCount = schedule.length
    const potPerEvent = settings.amount * participantCount
    const totalCollected = potPerEvent * eventCount

    // Per-participant breakdown
    const perParticipant: Record<
      string,
      {
        name: string
        turnCount: number
        totalReceived: number
      }
    > = {}

    for (const item of schedule) {
      if (!perParticipant[item.participantId]) {
        perParticipant[item.participantId] = {
          name: item.participantName,
          turnCount: 0,
          totalReceived: 0
        }
      }
      perParticipant[item.participantId].turnCount++
      perParticipant[item.participantId].totalReceived += potPerEvent
    }

    return {
      participantCount,
      eventCount,
      contributionPerPerson: settings.amount,
      potPerEvent,
      totalCollected,
      perParticipant: Object.values(perParticipant)
    }
  }

  /**
   * Format contribution amount with unit
   */
  function formatContribution(settings: Settings | undefined | null): string {
    if (!settings) return ''
    if (settings.contributionType === 'money') {
      return `${settings.amount.toLocaleString('tr-TR')} ${settings.currency}`
    } else {
      return `${settings.amount} ${settings.goldUnit || 'Adet'}`
    }
  }

  /**
   * Format pot amount with unit
   */
  function formatPot(amount: number, settings: Settings | undefined | null): string {
    if (!settings) return ''
    if (settings.contributionType === 'money') {
      return `${amount.toLocaleString('tr-TR')} ${settings.currency}`
    } else {
      return `${amount} ${settings.goldUnit || 'Adet'}`
    }
  }

  return {
    generateSchedule,
    calculateTotals,
    formatContribution,
    formatPot
  }
}
