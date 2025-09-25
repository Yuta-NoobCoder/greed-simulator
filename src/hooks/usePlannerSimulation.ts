import { useMemo } from 'react'
import { createMonthLabels } from '../lib/format'
import { DEFAULT_MONTHS } from '../lib/constants'
import {
  calculateAnnualTakeHome,
  calculateTotals,
  extendHorizon,
  simulatePlan,
} from '../lib/simulation'
import type { BonusIncome, FixedExpense, LoanExpense, SimulationMonth, WishlistItem } from '../lib/types'

type PlannerInputs = {
  initialBalance: number
  monthlyIncome: number
  wishlistItems: WishlistItem[]
  fixedExpenses: FixedExpense[]
  loanExpenses: LoanExpense[]
  bonusIncomes: BonusIncome[]
}

type PlannerSimulation = {
  monthLabels: string[]
  simulation: SimulationMonth[]
  totals: {
    totalFixedCost: number
    totalLoanMonthly: number
    totalBonusIncome: number
    monthlyNetAfterFixed: number
  }
  annualTakeHome: number
  peakBalance: number
  firstNegativeMonth: SimulationMonth | undefined
  simulateWithWishlist: (items: WishlistItem[]) => SimulationMonth[]
}

export const usePlannerSimulation = ({
  initialBalance,
  monthlyIncome,
  wishlistItems,
  fixedExpenses,
  loanExpenses,
  bonusIncomes,
}: PlannerInputs): PlannerSimulation => {
  const horizon = useMemo(
    () => extendHorizon(wishlistItems, loanExpenses, bonusIncomes, DEFAULT_MONTHS),
    [bonusIncomes, loanExpenses, wishlistItems]
  )

  const monthLabels = useMemo(() => createMonthLabels(horizon), [horizon])

  const totals = useMemo(
    () => calculateTotals(fixedExpenses, loanExpenses, bonusIncomes, monthlyIncome),
    [bonusIncomes, fixedExpenses, loanExpenses, monthlyIncome]
  )

  const annualTakeHome = useMemo(
    () => calculateAnnualTakeHome(monthlyIncome, bonusIncomes),
    [bonusIncomes, monthlyIncome]
  )

  const simulation = useMemo(
    () =>
      simulatePlan({
        initialBalance,
        monthlyIncome,
        wishlistItems,
        fixedExpenses,
        loanExpenses,
        bonusIncomes,
        monthLabels,
      }),
    [bonusIncomes, fixedExpenses, initialBalance, loanExpenses, monthLabels, monthlyIncome, wishlistItems]
  )

  const peakBalance = useMemo(() => {
    const balances = simulation.map((month) => month.endingBalance)
    const maxAbs = Math.max(...balances.map((value) => Math.abs(value)), 1)
    return maxAbs || 1
  }, [simulation])

  const firstNegativeMonth = useMemo(
    () => simulation.find((month) => month.endingBalance < 0),
    [simulation]
  )

  const simulateWithWishlist = (items: WishlistItem[]) => {
    const extendedHorizon = extendHorizon(items, loanExpenses, bonusIncomes, DEFAULT_MONTHS)
    const extendedLabels = createMonthLabels(extendedHorizon)
    return simulatePlan({
      initialBalance,
      monthlyIncome,
      wishlistItems: items,
      fixedExpenses,
      loanExpenses,
      bonusIncomes,
      monthLabels: extendedLabels,
    })
  }

  return {
    monthLabels,
    simulation,
    totals,
    annualTakeHome,
    peakBalance,
    firstNegativeMonth,
    simulateWithWishlist,
  }
}
