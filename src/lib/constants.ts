import type { BonusIncome, FixedExpense, LoanExpense, WishlistItem } from './types'

export const DEFAULT_MONTHS = 12
export const MAX_SELECTABLE_MONTHS = 24

export const defaultFixedExpenses: FixedExpense[] = [
  { id: 1, name: '家賃', amount: 90_000 },
  { id: 2, name: '食費', amount: 50_000 },
  { id: 3, name: '光熱費・通信費', amount: 18_000 },
]

export const defaultWishlist: WishlistItem[] = [
  { id: 1, name: '新しいノートPC', price: 180_000, monthIndex: 1 },
  { id: 2, name: '旅行資金', price: 120_000, monthIndex: 5 },
  { id: 3, name: 'スピーカー', price: 35_000, monthIndex: 0 },
]

export const defaultLoans: LoanExpense[] = [
  { id: 1, name: '家具ローン', amount: 25_000, startMonthIndex: 0, endMonthIndex: 11 },
]

export const defaultBonuses: BonusIncome[] = [
  { id: 1, name: '夏のボーナス', amount: 220_000, monthIndex: 5 },
  { id: 2, name: '冬のボーナス', amount: 250_000, monthIndex: 11 },
]
