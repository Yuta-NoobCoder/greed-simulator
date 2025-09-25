import type { LoanExpense } from '../../lib/types'
import { formatCurrency } from '../../lib/format'

type LoanExpenseCardProps = {
  loans: LoanExpense[]
  monthLabels: string[]
  hasLoans: boolean
  onAdd: () => void
  onRemove: (id: number) => void
  onChange: <Key extends keyof LoanExpense>(id: number, key: Key, value: LoanExpense[Key]) => void
  total: number
}

const LoanExpenseCard = ({
  loans,
  monthLabels,
  hasLoans,
  onAdd,
  onRemove,
  onChange,
  total,
}: LoanExpenseCardProps) => (
  <div className="card compact">
    <div className="card-header">
      <h2>ローン・期間限定支出</h2>
      <button type="button" onClick={onAdd}>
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
          {hasLoans ? (
            loans.map((loan) => (
              <tr key={loan.id}>
                <td>
                  <input
                    type="text"
                    value={loan.name}
                    onChange={(event) => onChange(loan.id, 'name', event.target.value)}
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
                      onChange(loan.id, 'amount', Number(event.target.value) || 0)
                    }
                  />
                </td>
                <td>
                  <select
                    value={loan.startMonthIndex}
                    onChange={(event) =>
                      onChange(loan.id, 'startMonthIndex', Number(event.target.value))
                    }
                  >
                    {monthLabels.map((label, optionIndex) => (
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
                      onChange(loan.id, 'endMonthIndex', Number(event.target.value))
                    }
                  >
                    {monthLabels.map((label, optionIndex) => (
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
                  <button type="button" className="ghost" onClick={() => onRemove(loan.id)}>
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
      <span>登録したローン月額合計: {formatCurrency(total)}</span>
    </footer>
  </div>
)

export default LoanExpenseCard
