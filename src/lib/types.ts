export type WishlistItem = {
  id: number
  name: string
  price: number
  monthIndex: number
}

export type FixedExpense = {
  id: number
  name: string
  amount: number
}

export type LoanExpense = {
  id: number
  name: string
  amount: number
  startMonthIndex: number
  endMonthIndex: number
}

export type BonusIncome = {
  id: number
  name: string
  amount: number
  monthIndex: number
}

export type SimulationMonth = {
  index: number
  label: string
  startingBalance: number
  baseIncome: number
  bonusIncome: number
  fixedSpending: number
  loanSpending: number
  wishlistSpending: number
  endingBalance: number
  monthItems: WishlistItem[]
  loanEntries: LoanExpense[]
}

export type PlannerScenario = {
  initialBalance: number
  monthlyIncome: number
  wishlistItems: WishlistItem[]
  fixedExpenses: FixedExpense[]
  loanExpenses: LoanExpense[]
  bonusIncomes: BonusIncome[]
  monthLabels: string[]
}
