import type { FixedExpense } from '../../lib/types'
import { formatCurrency } from '../../lib/format'

type FixedExpenseCardProps = {
  expenses: FixedExpense[]
  hasExpenses: boolean
  onAdd: () => void
  onRemove: (id: number) => void
  onChange: <Key extends keyof FixedExpense>(id: number, key: Key, value: FixedExpense[Key]) => void
  total: number
}

const FixedExpenseCard = ({ expenses, hasExpenses, onAdd, onRemove, onChange, total }: FixedExpenseCardProps) => {
  return (
    <div className="card compact">
      <div className="card-header">
        <h2>固定費（月額）</h2>
        <button type="button" onClick={onAdd}>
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
            {hasExpenses ? (
              expenses.map((expense) => (
                <tr key={expense.id}>
                  <td>
                    <input
                      type="text"
                      value={expense.name}
                      onChange={(event) => onChange(expense.id, 'name', event.target.value)}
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
                        onChange(expense.id, 'amount', Number(event.target.value) || 0)
                      }
                    />
                  </td>
                  <td className="actions">
                    <button type="button" className="ghost" onClick={() => onRemove(expense.id)}>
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
        <span>登録した固定費合計: {formatCurrency(total)} / 月</span>
      </footer>
    </div>
  )
}

export default FixedExpenseCard
