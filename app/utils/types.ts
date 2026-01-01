export interface Participant {
  id: string
  name: string
}

export type Frequency = 'weekly' | 'biweekly' | 'monthly'
export type ContributionType = 'money' | 'gold'
export type GoldUnit = 'Gram' | 'Çeyrek' | 'Yarım' | 'Tam' | 'Bilezik'
export type HorizonMode = 'oneCycle' | 'eventCount' | 'endMonth'

export interface Settings {
  // Start date
  startYear: number
  startMonth: number // 1-12
  startDay: number // 1-31

  // Interval
  frequency: Frequency

  // Contribution
  contributionType: ContributionType
  amount: number
  currency: 'TRY'
  goldUnit?: GoldUnit

  // Horizon
  horizonMode: HorizonMode
  eventCount?: number
  endYear?: number
  endMonth?: number
}

export interface ScheduleItem {
  dateISO: string
  participantId: string
  participantName: string
  turnNumber: number
}

export interface AppState {
  participants: Participant[]
  settings: Settings
  schedule: ScheduleItem[]
}

// Turkish labels
export const FREQUENCY_LABELS: Record<Frequency, string> = {
  weekly: 'Haftada 1',
  biweekly: '2 Haftada 1',
  monthly: 'Ayda 1'
}

export const CONTRIBUTION_TYPE_LABELS: Record<ContributionType, string> = {
  money: 'Para',
  gold: 'Altın'
}

export const GOLD_UNIT_OPTIONS: GoldUnit[] = ['Gram', 'Çeyrek', 'Yarım', 'Tam', 'Bilezik']

export const HORIZON_MODE_LABELS: Record<HorizonMode, string> = {
  oneCycle: '1 Tur (Herkes 1 kez)',
  eventCount: 'Etkinlik Sayısı',
  endMonth: 'Bitiş Ayına Kadar'
}

export const MONTH_NAMES: string[] = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık'
]
