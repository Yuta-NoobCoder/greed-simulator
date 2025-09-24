import type { ChangeEvent } from 'react'
import { useMemo, useState } from 'react'
import './App.css'

type WishlistItem = {
  id: number
  name: string
  price: number
  monthIndex: number
}

type FixedExpense = {
  id: number
  name: string
  amount: number
}

type LoanExpense = {
  id: number
  name: string
  amount: number
  startMonthIndex: number
  endMonthIndex: number
}

type BonusIncome = {
  id: number
  name: string
  amount: number
  monthIndex: number
}

const DEFAULT_MONTHS = 12
const MAX_SELECTABLE_MONTHS = 24
const currencyFormatter = new Intl.NumberFormat('ja-JP', {
  style: 'currency',
  currency: 'JPY',
  maximumFractionDigits: 0,
})

const createMonthLabels = (count: number) => {
  const base = new Date()
  return Array.from({ length: count }, (_, idx) => {
    const date = new Date(base.getFullYear(), base.getMonth() + idx, 1)
    return `${date.getFullYear()}年${date.getMonth() + 1}月`
  })
}

const defaultFixedExpenses: FixedExpense[] = [
  { id: 1, name: '家賃', amount: 90_000 },
  { id: 2, name: '食費', amount: 50_000 },
  { id: 3, name: '光熱費・通信費', amount: 18_000 },
]

const defaultWishlist: WishlistItem[] = [
  { id: 1, name: '新しいノートPC', price: 180_000, monthIndex: 1 },
  { id: 2, name: '旅行資金', price: 120_000, monthIndex: 5 },
  { id: 3, name: 'スピーカー', price: 35_000, monthIndex: 0 },
]

const defaultLoans: LoanExpense[] = [
  { id: 1, name: '家具ローン', amount: 25_000, startMonthIndex: 0, endMonthIndex: 11 },
]

const defaultBonuses: BonusIncome[] = [
  { id: 1, name: '夏のボーナス', amount: 220_000, monthIndex: 5 },
  { id: 2, name: '冬のボーナス', amount: 250_000, monthIndex: 11 },
]

function App() {
  const [initialBalance, setInitialBalance] = useState(320_000)
  const [monthlyIncome, setMonthlyIncome] = useState(280_000)
  const [items, setItems] = useState<WishlistItem[]>(defaultWishlist)
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpense[]>(defaultFixedExpenses)
  const [loanExpenses, setLoanExpenses] = useState<LoanExpense[]>(defaultLoans)
  const [bonusIncomes, setBonusIncomes] = useState<BonusIncome[]>(defaultBonuses)
  const [nextItemId, setNextItemId] = useState(defaultWishlist.length + 1)
  const [nextFixedId, setNextFixedId] = useState(defaultFixedExpenses.length + 1)
  const [nextLoanId, setNextLoanId] = useState(defaultLoans.length + 1)
  const [nextBonusId, setNextBonusId] = useState(defaultBonuses.length + 1)

  const selectableMonths = useMemo(
    () => createMonthLabels(MAX_SELECTABLE_MONTHS),
    []
  )

  const horizon = useMemo(() => {
    const maxWishlistMonth = items.reduce(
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
    const dynamicMax = Math.max(maxWishlistMonth, maxBonusMonth, maxLoanMonth)
    return Math.max(DEFAULT_MONTHS, dynamicMax + 1)
  }, [bonusIncomes, items, loanExpenses])

  const monthLabels = useMemo(() => createMonthLabels(horizon), [horizon])

  const totalWishlistCost = useMemo(
    () => items.reduce((sum, item) => sum + item.price, 0),
    [items]
  )

  const totalFixedCost = useMemo(
    () => fixedExpenses.reduce((sum, expense) => sum + expense.amount, 0),
    [fixedExpenses]
  )

  const totalLoanMonthly = useMemo(
    () => loanExpenses.reduce((sum, loan) => sum + loan.amount, 0),
    [loanExpenses]
  )

  const totalBonusIncome = useMemo(
    () => bonusIncomes.reduce((sum, bonus) => sum + bonus.amount, 0),
    [bonusIncomes]
  )

  const monthlyNetAfterFixed = useMemo(
    () => monthlyIncome - totalFixedCost,
    [monthlyIncome, totalFixedCost]
  )

  const simulation = useMemo(() => {
    let runningBalance = initialBalance

    return monthLabels.map((label, index) => {
      const monthItems = items.filter((item) => item.monthIndex === index)
      const wishlistSpending = monthItems.reduce(
        (sum, item) => sum + item.price,
        0
      )
      const fixedSpending = totalFixedCost
      const loanEntries = loanExpenses.filter(
        (loan) => index >= loan.startMonthIndex && index <= loan.endMonthIndex
      )
      const loanSpending = loanEntries.reduce((sum, loan) => sum + loan.amount, 0)
      const bonusIncome = bonusIncomes
        .filter((bonus) => bonus.monthIndex === index)
        .reduce((sum, bonus) => sum + bonus.amount, 0)
      const startingBalance = runningBalance
      const income = monthlyIncome + bonusIncome
      const endingBalance =
        startingBalance + income - fixedSpending - loanSpending - wishlistSpending
      runningBalance = endingBalance

      return {
        index,
        label,
        startingBalance,
        income,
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
  }, [bonusIncomes, initialBalance, items, loanExpenses, monthLabels, monthlyIncome, totalFixedCost])

  const firstNegativeMonth = simulation.find((month) => month.endingBalance < 0)
  const hasWishlistItems = items.length > 0
  const hasFixedExpenses = fixedExpenses.length > 0
  const hasLoanExpenses = loanExpenses.length > 0
  const hasBonusIncomes = bonusIncomes.length > 0

  const peakBalance = useMemo(() => {
    const allBalances = simulation.map((month) => month.endingBalance)
    const peak = Math.max(...allBalances.map((value) => Math.abs(value)), 1)
    return peak || 1
  }, [simulation])

  const handleNumberChange = (
    setter: (value: number) => void
  ) => (event: ChangeEvent<HTMLInputElement>) => {
    const numericValue = Number(event.target.value)
    setter(Number.isNaN(numericValue) ? 0 : numericValue)
  }

  const handleItemChange = <Key extends keyof WishlistItem>(
    id: number,
    key: Key,
    value: WishlistItem[Key]
  ) => {
    setItems((prev) =>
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

  const handleBonusIncomeChange = <Key extends keyof BonusIncome>(
    id: number,
    key: Key,
    value: BonusIncome[Key]
  ) => {
    setBonusIncomes((prev) =>
      prev.map((bonus) => (bonus.id === id ? { ...bonus, [key]: value } : bonus))
    )
  }

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: nextItemId,
        name: `欲しいもの${nextItemId}`,
        price: 10_000,
        monthIndex: Math.min(prev.length, MAX_SELECTABLE_MONTHS - 1),
      },
    ])
    setNextItemId((prevId) => prevId + 1)
  }

  const removeItem = (id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  const addFixedExpense = () => {
    setFixedExpenses((prev) => [
      ...prev,
      {
        id: nextFixedId,
        name: `固定費${nextFixedId}`,
        amount: 10_000,
      },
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
        monthIndex: Math.min(prev.length ? prev[prev.length - 1].monthIndex : 0, MAX_SELECTABLE_MONTHS - 1),
      },
    ])
    setNextBonusId((prevId) => prevId + 1)
  }

  const removeBonusIncome = (id: number) => {
    setBonusIncomes((prev) => prev.filter((bonus) => bonus.id !== id))
  }

  const formatCurrency = (value: number) => currencyFormatter.format(Math.round(value))

  return (
    <div className="app">
      <header>
        <h1>欲しいものシミュレーター</h1>
        <p>
          預金残高、月収、固定費、ボーナス、欲しいものの購入タイミングを入力すると、月ごとの残高
          推移がわかります。
        </p>
      </header>

      <section className="cards">
        <div className="card compact">
          <h2>基本設定</h2>
          <div className="field-grid">
            <label>
              <span>現在の預金残高</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                step={1000}
                value={initialBalance}
                onChange={handleNumberChange(setInitialBalance)}
              />
            </label>
            <label>
              <span>月収（手取り）</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                step={1000}
                value={monthlyIncome}
                onChange={handleNumberChange(setMonthlyIncome)}
              />
            </label>
          </div>
          <div className="inline-stats">
            <span>
              固定費合計: <strong>{formatCurrency(totalFixedCost)}</strong>
            </span>
            <span>
              手取りからの残り: {' '}
              <strong className={monthlyNetAfterFixed >= 0 ? 'positive' : 'negative'}>
                {formatCurrency(monthlyNetAfterFixed)}
              </strong>
            </span>
            <span>
              ローン月額合計: <strong>{formatCurrency(totalLoanMonthly)}</strong>
            </span>
            <span>
              ボーナス合計: <strong>{formatCurrency(totalBonusIncome)}</strong>
            </span>
          </div>
        </div>

        <div className="card compact">
          <div className="card-header">
            <h2>固定費（月額）</h2>
            <button type="button" onClick={addFixedExpense}>
              固定費を追加
            </button>
          </div>
          <div className="table-wrapper sheet">
            <table className="sheet-table">
              <thead>
                <tr>
                  <th>項目</th>
                  <th>月額</th>
                  <th className="actions">操作</th>
                </tr>
              </thead>
              <tbody>
                {hasFixedExpenses ? (
                  fixedExpenses.map((expense) => (
                    <tr key={expense.id}>
                      <td>
                        <input
                          type="text"
                          value={expense.name}
                          onChange={(event) =>
                            handleFixedExpenseChange(
                              expense.id,
                              'name',
                              event.target.value
                            )
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          step={1000}
                          value={expense.amount}
                          onChange={(event) =>
                            handleFixedExpenseChange(
                              expense.id,
                              'amount',
                              Number(event.target.value) || 0
                            )
                          }
                        />
                      </td>
                      <td className="actions">
                        <button
                          type="button"
                          className="ghost"
                          onClick={() => removeFixedExpense(expense.id)}
                        >
                          削除
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="empty">
                      まずは固定費を入力して毎月のベース支出を確認しましょう。
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <footer className="card-summary">
            <span>登録した固定費合計: {formatCurrency(totalFixedCost)} / 月</span>
          </footer>
        </div>

        <div className="card compact">
          <div className="card-header">
            <h2>ローン・期間限定支出</h2>
            <button type="button" onClick={addLoanExpense}>
              ローンを追加
            </button>
          </div>
          <div className="table-wrapper sheet">
            <table className="sheet-table">
              <thead>
                <tr>
                  <th>名称</th>
                  <th>月額</th>
                  <th>開始</th>
                  <th>終了</th>
                  <th className="actions">操作</th>
                </tr>
              </thead>
              <tbody>
                {hasLoanExpenses ? (
                  loanExpenses.map((loan) => (
                    <tr key={loan.id}>
                      <td>
                        <input
                          type="text"
                          value={loan.name}
                          onChange={(event) =>
                            handleLoanExpenseChange(loan.id, 'name', event.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          step={1000}
                          value={loan.amount}
                          onChange={(event) =>
                            handleLoanExpenseChange(
                              loan.id,
                              'amount',
                              Number(event.target.value) || 0
                            )
                          }
                        />
                      </td>
                      <td>
                        <select
                          value={loan.startMonthIndex}
                          onChange={(event) =>
                            handleLoanExpenseChange(
                              loan.id,
                              'startMonthIndex',
                              Number(event.target.value)
                            )
                          }
                        >
                          {selectableMonths.map((label, optionIndex) => (
                            <option key={`${loan.id}-start-${label}`} value={optionIndex}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <select
                          value={loan.endMonthIndex}
                          onChange={(event) =>
                            handleLoanExpenseChange(
                              loan.id,
                              'endMonthIndex',
                              Number(event.target.value)
                            )
                          }
                        >
                          {selectableMonths.map((label, optionIndex) => (
                            <option
                              key={`${loan.id}-end-${label}`}
                              value={optionIndex}
                              disabled={optionIndex < loan.startMonthIndex}
                            >
                              {label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="actions">
                        <button
                          type="button"
                          className="ghost"
                          onClick={() => removeLoanExpense(loan.id)}
                        >
                          削除
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="empty">
                      家具ローンやサブスクなど期間限定の支出を追加できます。
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <footer className="card-summary">
            <span>登録したローン月額合計: {formatCurrency(totalLoanMonthly)}</span>
          </footer>
        </div>

        <div className="card compact">
          <div className="card-header">
            <h2>ボーナス・臨時収入</h2>
            <button type="button" onClick={addBonusIncome}>
              ボーナスを追加
            </button>
          </div>
          <div className="table-wrapper sheet">
            <table className="sheet-table">
              <thead>
                <tr>
                  <th>名称</th>
                  <th>金額</th>
                  <th>入金予定</th>
                  <th className="actions">操作</th>
                </tr>
              </thead>
              <tbody>
                {hasBonusIncomes ? (
                  bonusIncomes.map((bonus) => (
                    <tr key={bonus.id}>
                      <td>
                        <input
                          type="text"
                          value={bonus.name}
                          onChange={(event) =>
                            handleBonusIncomeChange(bonus.id, 'name', event.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          step={1000}
                          value={bonus.amount}
                          onChange={(event) =>
                            handleBonusIncomeChange(
                              bonus.id,
                              'amount',
                              Number(event.target.value) || 0
                            )
                          }
                        />
                      </td>
                      <td>
                        <select
                          value={bonus.monthIndex}
                          onChange={(event) =>
                            handleBonusIncomeChange(
                              bonus.id,
                              'monthIndex',
                              Number(event.target.value)
                            )
                          }
                        >
                          {selectableMonths.map((label, optionIndex) => (
                            <option key={label} value={optionIndex}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="actions">
                        <button
                          type="button"
                          className="ghost"
                          onClick={() => removeBonusIncome(bonus.id)}
                        >
                          削除
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="empty">
                      夏冬などのボーナスや臨時収入を追加すると、残高予測に反映されます。
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <footer className="card-summary">
            <span>登録したボーナス合計: {formatCurrency(totalBonusIncome)}</span>
          </footer>
        </div>

        <div className="card compact">
          <div className="card-header">
            <h2>欲しいものリスト</h2>
            <button type="button" onClick={addItem}>
              アイテムを追加
            </button>
          </div>
          <div className="table-wrapper sheet">
            <table className="sheet-table">
              <thead>
                <tr>
                  <th>名称</th>
                  <th>価格</th>
                  <th>購入予定</th>
                  <th className="actions">操作</th>
                </tr>
              </thead>
              <tbody>
                {hasWishlistItems ? (
                  items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(event) =>
                            handleItemChange(item.id, 'name', event.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          inputMode="numeric"
                          min={0}
                          step={1000}
                          value={item.price}
                          onChange={(event) =>
                            handleItemChange(
                              item.id,
                              'price',
                              Number(event.target.value) || 0
                            )
                          }
                        />
                      </td>
                      <td>
                        <select
                          value={item.monthIndex}
                          onChange={(event) =>
                            handleItemChange(
                              item.id,
                              'monthIndex',
                              Number(event.target.value)
                            )
                          }
                        >
                          {selectableMonths.map((label, optionIndex) => (
                            <option key={label} value={optionIndex}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="actions">
                        <button
                          type="button"
                          className="ghost"
                          onClick={() => removeItem(item.id)}
                        >
                          削除
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="empty">
                      アイテムを追加してシミュレーションを始めましょう。
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <footer className="card-summary">
            <span>
              登録した欲しいもの合計: {formatCurrency(totalWishlistCost)}
            </span>
          </footer>
        </div>
      </section>

      <section className="card">
        <h2>残高の見通し</h2>
        <div className="notice">
          {firstNegativeMonth ? (
            <span className="warning">
              {firstNegativeMonth.label}に残高がマイナスになります（固定費・ローン・欲しいもの・ボーナスを反映した残高{' '}
              {formatCurrency(firstNegativeMonth.endingBalance)}）。
            </span>
          ) : (
            <span className="ok">全期間、残高はプラスです。</span>
          )}
        </div>

        <div className="table-wrapper">
          <table className="summary">
            <thead>
              <tr>
                <th>月</th>
                <th>月初の残高</th>
                <th>手取り収入</th>
                <th>ボーナス</th>
                <th>ローン</th>
                <th>固定費</th>
                <th>欲しいもの</th>
                <th>月末残高</th>
                <th>購入したもの</th>
              </tr>
            </thead>
            <tbody>
              {simulation.map((month) => (
                <tr key={month.index}>
                  <td>{month.label}</td>
                  <td className="numeric">{formatCurrency(month.startingBalance)}</td>
                  <td className="numeric">{formatCurrency(month.baseIncome)}</td>
                  <td className="numeric bonus">
                    {month.bonusIncome ? formatCurrency(month.bonusIncome) : '―'}
                  </td>
                  <td className="numeric spending">
                    {month.loanSpending ? formatCurrency(month.loanSpending) : '―'}
                  </td>
                  <td className="numeric spending">
                    {month.fixedSpending ? formatCurrency(month.fixedSpending) : '―'}
                  </td>
                  <td className="numeric spending">
                    {month.wishlistSpending ? formatCurrency(month.wishlistSpending) : '―'}
                  </td>
                  <td
                    className={`numeric ${
                      month.endingBalance < 0 ? 'negative' : 'positive'
                    }`}
                  >
                    {formatCurrency(month.endingBalance)}
                  </td>
                  <td>
                    {(() => {
                      const wishlistNames = month.monthItems.map((item) => item.name)
                      const loanNames = month.loanEntries.map((loan) => loan.name)
                      if (!wishlistNames.length && !loanNames.length) return 'なし'
                      if (!loanNames.length) return wishlistNames.join('、')
                      if (!wishlistNames.length) return `ローン: ${loanNames.join('、')}`
                      return `${wishlistNames.join('、')} / ローン: ${loanNames.join('、')}`
                    })()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="chart">
          {simulation.map((month) => {
            const width = Math.min(
              100,
              Math.max(
                5,
                Math.round((Math.abs(month.endingBalance) / peakBalance) * 100)
              )
            )

            return (
              <div key={month.index} className="chart-row">
                <span className="chart-label">{month.label}</span>
                <div className="chart-bar-container">
                  <div
                    className={`chart-bar ${
                      month.endingBalance >= 0 ? 'positive' : 'negative'
                    }`}
                    style={{ width: `${width}%` }}
                  >
                    <span className="chart-value">
                      {formatCurrency(month.endingBalance)}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

export default App
