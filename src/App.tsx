import { ChangeEvent, useMemo, useState } from 'react'
import './App.css'

type WishlistItem = {
  id: number
  name: string
  price: number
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

const defaultItems: WishlistItem[] = [
  { id: 1, name: '新しいノートPC', price: 180_000, monthIndex: 1 },
  { id: 2, name: '旅行資金', price: 120_000, monthIndex: 5 },
  { id: 3, name: 'スピーカー', price: 35_000, monthIndex: 0 },
]

function App() {
  const [initialBalance, setInitialBalance] = useState(320_000)
  const [monthlyIncome, setMonthlyIncome] = useState(280_000)
  const [items, setItems] = useState<WishlistItem[]>(defaultItems)
  const [nextId, setNextId] = useState(defaultItems.length + 1)

  const selectableMonths = useMemo(
    () => createMonthLabels(MAX_SELECTABLE_MONTHS),
    []
  )

  const horizon = useMemo(() => {
    const maxConfiguredMonth = items.reduce(
      (acc, item) => Math.max(acc, item.monthIndex),
      0
    )
    return Math.max(DEFAULT_MONTHS, maxConfiguredMonth + 1)
  }, [items])

  const monthLabels = useMemo(() => createMonthLabels(horizon), [horizon])

  const simulation = useMemo(() => {
    let runningBalance = initialBalance

    return monthLabels.map((label, index) => {
      const monthItems = items.filter((item) => item.monthIndex === index)
      const spending = monthItems.reduce((sum, item) => sum + item.price, 0)
      const startingBalance = runningBalance
      const income = monthlyIncome
      const endingBalance = startingBalance + income - spending
      runningBalance = endingBalance

      return {
        index,
        label,
        startingBalance,
        income,
        spending,
        endingBalance,
        monthItems,
      }
    })
  }, [initialBalance, items, monthLabels, monthlyIncome])

  const totalWishlistCost = useMemo(
    () => items.reduce((sum, item) => sum + item.price, 0),
    [items]
  )

  const lowestBalance = useMemo(
    () =>
      simulation.reduce(
        (min, month) => Math.min(min, month.endingBalance),
        initialBalance
      ),
    [initialBalance, simulation]
  )

  const firstNegativeMonth = simulation.find((month) => month.endingBalance < 0)
  const hasWishlistItems = items.length > 0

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

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: nextId,
        name: `欲しいもの${nextId}`,
        price: 10_000,
        monthIndex: Math.min(prev.length, MAX_SELECTABLE_MONTHS - 1),
      },
    ])
    setNextId((prevId) => prevId + 1)
  }

  const removeItem = (id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  const formatCurrency = (value: number) => currencyFormatter.format(Math.round(value))

  return (
    <div className="app">
      <header>
        <h1>欲しいものシミュレーター</h1>
        <p>
          預金残高、月収、欲しいものの購入タイミングを入力すると、各月の残高推移が
          わかります。
        </p>
      </header>

      <section className="cards">
        <div className="card">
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
        </div>

        <div className="card">
          <div className="card-header">
            <h2>欲しいものリスト</h2>
            <button type="button" onClick={addItem}>
              アイテムを追加
            </button>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>名称</th>
                  <th>価格</th>
                  <th>購入予定</th>
                  <th></th>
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
                      <td>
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
          <footer className="wishlist-summary">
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
              {firstNegativeMonth.label}に残高がマイナスになります（残高{' '}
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
                <th>収入</th>
                <th>支出（欲しいもの）</th>
                <th>月末残高</th>
                <th>購入したもの</th>
              </tr>
            </thead>
            <tbody>
              {simulation.map((month) => (
                <tr key={month.index}>
                  <td>{month.label}</td>
                  <td className="numeric">{formatCurrency(month.startingBalance)}</td>
                  <td className="numeric">{formatCurrency(month.income)}</td>
                  <td className="numeric spending">
                    {month.spending ? formatCurrency(month.spending) : '―'}
                  </td>
                  <td
                    className={`numeric ${
                      month.endingBalance < 0 ? 'negative' : 'positive'
                    }`}
                  >
                    {formatCurrency(month.endingBalance)}
                  </td>
                  <td>
                    {month.monthItems.length
                      ? month.monthItems.map((item) => item.name).join('、')
                      : 'なし'}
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
              Math.max(5, Math.round((Math.abs(month.endingBalance) / peakBalance) * 100))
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
