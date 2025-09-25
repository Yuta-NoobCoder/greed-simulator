import type { BonusIncome } from '../../lib/types'
import { formatCurrency } from '../../lib/format'

type BonusIncomeCardProps = {
  bonuses: BonusIncome[]
  hasBonuses: boolean
  onAdd: () => void
  onRemove: (id: number) => void
  onChange: <Key extends keyof BonusIncome>(id: number, key: Key, value: BonusIncome[Key]) => void
  monthLabels: string[]
  total: number
}

const BonusIncomeCard = ({
  bonuses,
  hasBonuses,
  onAdd,
  onRemove,
  onChange,
  monthLabels,
  total,
}: BonusIncomeCardProps) => (
  <div className="card compact">
    <div className="card-header">
      <h2>ボーナス・臨時収入</h2>
      <button type="button" onClick={onAdd}>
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
          {hasBonuses ? (
            bonuses.map((bonus) => (
              <tr key={bonus.id}>
                <td>
                  <input
                    type="text"
                    value={bonus.name}
                    onChange={(event) => onChange(bonus.id, 'name', event.target.value)}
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
                      onChange(bonus.id, 'amount', Number(event.target.value) || 0)
                    }
                  />
                </td>
                <td>
                  <select
                    value={bonus.monthIndex}
                    onChange={(event) =>
                      onChange(bonus.id, 'monthIndex', Number(event.target.value))
                    }
                  >
                    {monthLabels.map((label, optionIndex) => (
                      <option key={`${bonus.id}-${label}`} value={optionIndex}>
                        {label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="actions">
                  <button type="button" className="ghost" onClick={() => onRemove(bonus.id)}>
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
      <span>登録したボーナス合計: {formatCurrency(total)}</span>
    </footer>
  </div>
)

export default BonusIncomeCard
