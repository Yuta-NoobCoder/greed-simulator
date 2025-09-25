import type { ChangeEvent } from 'react'
import { formatCurrency } from '../../lib/format'

type BasicSettingsCardProps = {
  initialBalance: number
  monthlyIncome: number
  onInitialBalanceChange: (value: number) => void
  onMonthlyIncomeChange: (value: number) => void
  totals: {
    totalFixedCost: number
    totalLoanMonthly: number
    totalBonusIncome: number
    monthlyNetAfterFixed: number
  }
}

const BasicSettingsCard = ({
  initialBalance,
  monthlyIncome,
  onInitialBalanceChange,
  onMonthlyIncomeChange,
  totals,
}: BasicSettingsCardProps) => {
  const handleChange = (
    handler: (value: number) => void
  ) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      const numericValue = Number(event.target.value)
      handler(Number.isNaN(numericValue) ? 0 : numericValue)
    }

  return (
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
            onChange={handleChange(onInitialBalanceChange)}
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
            onChange={handleChange(onMonthlyIncomeChange)}
          />
        </label>
      </div>
      <div className="inline-stats">
        <span>
          固定費合計: <strong>{formatCurrency(totals.totalFixedCost)}</strong>
        </span>
        <span>
          手取りからの残り:{' '}
          <strong className={totals.monthlyNetAfterFixed >= 0 ? 'positive' : 'negative'}>
            {formatCurrency(totals.monthlyNetAfterFixed)}
          </strong>
        </span>
        <span>
          ローン月額合計: <strong>{formatCurrency(totals.totalLoanMonthly)}</strong>
        </span>
        <span>
          ボーナス合計: <strong>{formatCurrency(totals.totalBonusIncome)}</strong>
        </span>
      </div>
    </div>
  )
}

export default BasicSettingsCard
