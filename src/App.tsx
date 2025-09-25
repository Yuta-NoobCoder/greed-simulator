import { useMemo, useState } from 'react'
import DashboardLayout from './components/layout/DashboardLayout'
import BasicSettingsCard from './components/cards/BasicSettingsCard'
import FixedExpenseCard from './components/cards/FixedExpenseCard'
import LoanExpenseCard from './components/cards/LoanExpenseCard'
import BonusIncomeCard from './components/cards/BonusIncomeCard'
import WishlistCard from './components/cards/WishlistCard'
import SummaryCard from './components/summary/SummaryCard'
import WishlistModal from './components/modals/WishlistModal'
import {
  defaultBonuses,
  defaultFixedExpenses,
  defaultLoans,
  defaultWishlist,
  MAX_SELECTABLE_MONTHS,
} from './lib/constants'
import { createMonthLabels } from './lib/format'
import { usePlannerSimulation } from './hooks/usePlannerSimulation'
import type {
  BonusIncome,
  FixedExpense,
  LoanExpense,
  WishlistItem,
} from './lib/types'
import './App.css'

function App() {
  const [initialBalance, setInitialBalance] = useState(320_000)
  const [monthlyIncome, setMonthlyIncome] = useState(280_000)
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>(defaultWishlist)
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpense[]>(defaultFixedExpenses)
  const [loanExpenses, setLoanExpenses] = useState<LoanExpense[]>(defaultLoans)
  const [bonusIncomes, setBonusIncomes] = useState<BonusIncome[]>(defaultBonuses)

  const [nextItemId, setNextItemId] = useState(defaultWishlist.length + 1)
  const [nextFixedId, setNextFixedId] = useState(defaultFixedExpenses.length + 1)
  const [nextLoanId, setNextLoanId] = useState(defaultLoans.length + 1)
  const [nextBonusId, setNextBonusId] = useState(defaultBonuses.length + 1)

  const [isWishlistModalOpen, setWishlistModalOpen] = useState(false)

  const selectableMonths = useMemo(
    () => createMonthLabels(MAX_SELECTABLE_MONTHS),
    []
  )

  const {
    simulation,
    totals,
    annualTakeHome,
    peakBalance,
    firstNegativeMonth,
    simulateWithWishlist,
  } = usePlannerSimulation({
    initialBalance,
    monthlyIncome,
    wishlistItems,
    fixedExpenses,
    loanExpenses,
    bonusIncomes,
  })

  const totalWishlistCost = useMemo(
    () => wishlistItems.reduce((sum, item) => sum + item.price, 0),
    [wishlistItems]
  )

  const handleWishlistChange = <Key extends keyof WishlistItem>(
    id: number,
    key: Key,
    value: WishlistItem[Key]
  ) => {
    setWishlistItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [key]: value } : item))
    )
  }

  const handleFixedExpenseChange = <Key extends keyof FixedExpense>(
    id: number,
    key: Key,
    value: FixedExpense[Key]
  ) => {
    setFixedExpenses((prev) =>
      prev.map((expense) =>
        expense.id === id ? { ...expense, [key]: value } : expense
      )
    )
  }

  const handleLoanExpenseChange = <Key extends keyof LoanExpense>(
    id: number,
    key: Key,
    value: LoanExpense[Key]
  ) => {
    setLoanExpenses((prev) =>
      prev.map((loan) => {
        if (loan.id !== id) return loan
        const updated: LoanExpense = { ...loan, [key]: value }
        if (key === 'startMonthIndex' && updated.endMonthIndex < updated.startMonthIndex) {
          updated.endMonthIndex = updated.startMonthIndex
        }
        if (key === 'endMonthIndex' && updated.endMonthIndex < updated.startMonthIndex) {
          updated.startMonthIndex = updated.endMonthIndex
        }
        return updated
      })
    )
  }

  const handleBonusChange = <Key extends keyof BonusIncome>(
    id: number,
    key: Key,
    value: BonusIncome[Key]
  ) => {
    setBonusIncomes((prev) =>
      prev.map((bonus) => (bonus.id === id ? { ...bonus, [key]: value } : bonus))
    )
  }

  const addFixedExpense = () => {
    setFixedExpenses((prev) => [
      ...prev,
      { id: nextFixedId, name: `固定費${nextFixedId}`, amount: 10_000 },
    ])
    setNextFixedId((prevId) => prevId + 1)
  }

  const removeFixedExpense = (id: number) => {
    setFixedExpenses((prev) => prev.filter((expense) => expense.id !== id))
  }

  const addLoanExpense = () => {
    setLoanExpenses((prev) => [
      ...prev,
      {
        id: nextLoanId,
        name: `ローン${nextLoanId}`,
        amount: 20_000,
        startMonthIndex: 0,
        endMonthIndex: Math.min(11, MAX_SELECTABLE_MONTHS - 1),
      },
    ])
    setNextLoanId((prevId) => prevId + 1)
  }

  const removeLoanExpense = (id: number) => {
    setLoanExpenses((prev) => prev.filter((loan) => loan.id !== id))
  }

  const addBonusIncome = () => {
    setBonusIncomes((prev) => [
      ...prev,
      {
        id: nextBonusId,
        name: `ボーナス${nextBonusId}`,
        amount: 100_000,
        monthIndex: prev.length
          ? Math.min(prev[prev.length - 1].monthIndex, MAX_SELECTABLE_MONTHS - 1)
          : 0,
      },
    ])
    setNextBonusId((prevId) => prevId + 1)
  }

  const removeBonusIncome = (id: number) => {
    setBonusIncomes((prev) => prev.filter((bonus) => bonus.id !== id))
  }

  const removeWishlistItem = (id: number) => {
    setWishlistItems((prev) => prev.filter((item) => item.id !== id))
  }

  const handleWishlistModalSubmit = (item: Omit<WishlistItem, 'id'>) => {
    setWishlistItems((prev) => [...prev, { id: nextItemId, ...item }])
    setNextItemId((prevId) => prevId + 1)
    setWishlistModalOpen(false)
  }

  return (
    <>
      <DashboardLayout
        header=
          {
            <header>
              <h1>欲しいものシミュレーター</h1>
              <p>
                預金残高、月収、固定費、ローン、ボーナス、欲しいものの購入タイミングを入力すると、月ごとの残高
                推移がわかります。
              </p>
            </header>
          }
      >
        <SummaryCard
          simulation={simulation}
          firstNegativeMonth={firstNegativeMonth}
          peakBalance={peakBalance}
        />

        <BasicSettingsCard
          initialBalance={initialBalance}
          monthlyIncome={monthlyIncome}
          onInitialBalanceChange={setInitialBalance}
          onMonthlyIncomeChange={setMonthlyIncome}
          totals={totals}
        />

        <FixedExpenseCard
          expenses={fixedExpenses}
          hasExpenses={fixedExpenses.length > 0}
          onAdd={addFixedExpense}
          onRemove={removeFixedExpense}
          onChange={handleFixedExpenseChange}
          total={totals.totalFixedCost}
        />

        <LoanExpenseCard
          loans={loanExpenses}
          hasLoans={loanExpenses.length > 0}
          onAdd={addLoanExpense}
          onRemove={removeLoanExpense}
          onChange={handleLoanExpenseChange}
          monthLabels={selectableMonths}
          total={totals.totalLoanMonthly}
        />

        <BonusIncomeCard
          bonuses={bonusIncomes}
          hasBonuses={bonusIncomes.length > 0}
          onAdd={addBonusIncome}
          onRemove={removeBonusIncome}
          onChange={handleBonusChange}
          monthLabels={selectableMonths}
          total={totals.totalBonusIncome}
        />

        <WishlistCard
          items={wishlistItems}
          hasItems={wishlistItems.length > 0}
          monthLabels={selectableMonths}
          onChange={handleWishlistChange}
          onRemove={removeWishlistItem}
          onOpenModal={() => setWishlistModalOpen(true)}
          total={totalWishlistCost}
        />
      </DashboardLayout>

      <WishlistModal
        open={isWishlistModalOpen}
        onClose={() => setWishlistModalOpen(false)}
        onSubmit={handleWishlistModalSubmit}
        monthLabels={selectableMonths}
        annualTakeHome={annualTakeHome}
        simulatePreview={simulateWithWishlist}
        currentItems={wishlistItems}
      />
    </>
  )
}

export default App
