import type {
  BonusIncome,
  FixedExpense,
  LoanExpense,
  PlannerScenario,
  SimulationMonth,
  WishlistItem,
} from './types'

const sum = (values: number[]) => values.reduce((acc, value) => acc + value, 0)

const totalFixedCost = (fixedExpenses: FixedExpense[]) =>
  sum(fixedExpenses.map((expense) => expense.amount))

const totalLoanMonthly = (loans: LoanExpense[]) =>
  sum(loans.map((loan) => loan.amount))

const totalBonus = (bonuses: BonusIncome[]) => sum(bonuses.map((bonus) => bonus.amount))

export const calculateTotals = (
  fixedExpenses: FixedExpense[],
  loans: LoanExpense[],
  bonuses: BonusIncome[],
  monthlyIncome: number
) => {
  const fixed = totalFixedCost(fixedExpenses)
  const loansMonthly = totalLoanMonthly(loans)
  const bonus = totalBonus(bonuses)
  const monthlyNetAfterFixed = monthlyIncome - fixed
  return {
    totalFixedCost: fixed,
    totalLoanMonthly: loansMonthly,
    totalBonusIncome: bonus,
    monthlyNetAfterFixed,
  }
}

export const simulatePlan = ({
  initialBalance,
  monthlyIncome,
  wishlistItems,
  fixedExpenses,
  loanExpenses,
  bonusIncomes,
  monthLabels,
}: PlannerScenario): SimulationMonth[] => {
  let runningBalance = initialBalance

  return monthLabels.map((label, index) => {
    const monthItems = wishlistItems.filter((item) => item.monthIndex === index)
    const wishlistSpending = sum(monthItems.map((item) => item.price))

    const fixedSpending = totalFixedCost(fixedExpenses)

    const loanEntries = loanExpenses.filter(
      (loan) => index >= loan.startMonthIndex && index <= loan.endMonthIndex
    )
    const loanSpending = sum(loanEntries.map((loan) => loan.amount))

    const bonusIncome = sum(
      bonusIncomes.filter((bonus) => bonus.monthIndex === index).map((bonus) => bonus.amount)
    )

    const startingBalance = runningBalance
    const endingBalance = startingBalance + monthlyIncome + bonusIncome - fixedSpending - loanSpending - wishlistSpending
    runningBalance = endingBalance

    return {
      index,
      label,
      startingBalance,
      baseIncome: monthlyIncome,
      bonusIncome,
      fixedSpending,
      loanSpending,
      wishlistSpending,
      endingBalance,
      monthItems,
      loanEntries,
    }
  })
}

export const calculateAnnualTakeHome = (
  monthlyIncome: number,
  bonuses: BonusIncome[]
) => monthlyIncome * 12 + totalBonus(bonuses)

export const extendHorizon = (
  wishlistItems: WishlistItem[],
  loanExpenses: LoanExpense[],
  bonusIncomes: BonusIncome[],
  baseMonths: number
) => {
  const maxWishlistMonth = wishlistItems.reduce(
    (acc, item) => Math.max(acc, item.monthIndex),
    0
  )
  const maxLoanMonth = loanExpenses.reduce(
    (acc, loan) => Math.max(acc, loan.endMonthIndex),
    0
  )
  const maxBonusMonth = bonusIncomes.reduce(
    (acc, bonus) => Math.max(acc, bonus.monthIndex),
    0
  )
  const dynamicMax = Math.max(maxWishlistMonth, maxLoanMonth, maxBonusMonth)
  return Math.max(baseMonths, dynamicMax + 1)
}
