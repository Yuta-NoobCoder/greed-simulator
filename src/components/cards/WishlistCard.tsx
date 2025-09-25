import type { WishlistItem } from '../../lib/types'
import { formatCurrency } from '../../lib/format'

type WishlistCardProps = {
  items: WishlistItem[]
  hasItems: boolean
  monthLabels: string[]
  onRemove: (id: number) => void
  onChange: <Key extends keyof WishlistItem>(id: number, key: Key, value: WishlistItem[Key]) => void
  onOpenModal: () => void
  total: number
}

const WishlistCard = ({
  items,
  hasItems,
  monthLabels,
  onChange,
  onRemove,
  onOpenModal,
  total,
}: WishlistCardProps) => (
  <div className="card compact">
    <div className="card-header">
      <h2>欲しいものリスト</h2>
      <button type="button" onClick={onOpenModal}>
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
          {hasItems ? (
            items.map((item) => (
              <tr key={item.id}>
                <td>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(event) => onChange(item.id, 'name', event.target.value)}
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
                      onChange(item.id, 'price', Number(event.target.value) || 0)
                    }
                  />
                </td>
                <td>
                  <select
                    value={item.monthIndex}
                    onChange={(event) =>
                      onChange(item.id, 'monthIndex', Number(event.target.value))
                    }
                  >
                    {monthLabels.map((label, optionIndex) => (
                      <option key={`${item.id}-${label}`} value={optionIndex}>
                        {label}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="actions">
                  <button type="button" className="ghost" onClick={() => onRemove(item.id)}>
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
      <span>登録した欲しいもの合計: {formatCurrency(total)}</span>
    </footer>
  </div>
)

export default WishlistCard
