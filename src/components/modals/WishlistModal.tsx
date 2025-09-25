import { useEffect, useMemo, useState } from 'react'
import { formatCurrency } from '../../lib/format'
import type { SimulationMonth, WishlistItem } from '../../lib/types'

type WishlistModalProps = {
  open: boolean
  onClose: () => void
  onSubmit: (item: Omit<WishlistItem, 'id'>) => void
  monthLabels: string[]
  annualTakeHome: number
  simulatePreview: (items: WishlistItem[]) => SimulationMonth[]
  currentItems: WishlistItem[]
}

const emptyDraft: Omit<WishlistItem, 'id'> = {
  name: '',
  price: 10_000,
  monthIndex: 0,
}

const WishlistModal = ({
  open,
  onClose,
  onSubmit,
  monthLabels,
  annualTakeHome,
  simulatePreview,
  currentItems,
}: WishlistModalProps) => {
  const [draft, setDraft] = useState(emptyDraft)

  useEffect(() => {
    if (open) {
      setDraft(emptyDraft)
    }
  }, [open])

  const handleInputChange = (key: keyof typeof draft, value: string | number) => {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  const previewSimulation = useMemo(() => {
    if (!open) return []
    const tempItem: WishlistItem = { id: Number.MAX_SAFE_INTEGER, ...draft }
    return simulatePreview([...currentItems, tempItem])
  }, [currentItems, draft, open, simulatePreview])

  const previewMonth = previewSimulation[draft.monthIndex]

  const annualRatio = useMemo(() => {
    if (annualTakeHome <= 0) return 0
    return (draft.price / annualTakeHome) * 100
  }, [annualTakeHome, draft.price])

  const canSubmit = draft.name.trim().length > 0 && draft.price > 0

  const handleSubmit = () => {
    if (!canSubmit) return
    onSubmit({ ...draft, name: draft.name.trim() })
  }

  if (!open) return null

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <header className="modal-header">
          <h3>欲しいものを追加</h3>
          <button type="button" className="ghost" onClick={onClose}>
            閉じる
          </button>
        </header>
        <div className="modal-body">
          <div className="modal-form">
            <label>
              <span>名称</span>
              <input
                type="text"
                value={draft.name}
                onChange={(event) => handleInputChange('name', event.target.value)}
              />
            </label>
            <label>
              <span>価格</span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                step={1000}
                value={draft.price}
                onChange={(event) => handleInputChange('price', Number(event.target.value) || 0)}
              />
            </label>
            <label>
              <span>購入予定</span>
              <select
                value={draft.monthIndex}
                onChange={(event) => handleInputChange('monthIndex', Number(event.target.value))}
              >
                {monthLabels.map((label, index) => (
                  <option key={label} value={index}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <aside className="modal-preview">
            <div className="preview-card">
              <h4>年間収入に対する割合</h4>
              <p className="preview-highlight">
                {annualTakeHome > 0
                  ? `約 ${annualRatio.toFixed(1)}% (${formatCurrency(draft.price)})`
                  : '年間収入が設定されていません'}
              </p>
            </div>
            {previewMonth ? (
              <div className="preview-card">
                <h4>{previewMonth.label}の見通し</h4>
                <p>
                  月末残高:{' '}
                  <strong className={previewMonth.endingBalance < 0 ? 'negative' : 'positive'}>
                    {formatCurrency(previewMonth.endingBalance)}
                  </strong>
                </p>
                <p>
                  欲しいもの支出合計: {formatCurrency(previewMonth.wishlistSpending)}
                </p>
                <p>
                  ローン支出合計: {formatCurrency(previewMonth.loanSpending)}
                </p>
                {previewMonth.endingBalance < 0 ? (
                  <p className="preview-warning">この月は残高がマイナスになります。</p>
                ) : null}
              </div>
            ) : null}
          </aside>
        </div>
        <footer className="modal-footer">
          <button type="button" className="ghost" onClick={onClose}>
            キャンセル
          </button>
          <button type="button" onClick={handleSubmit} disabled={!canSubmit}>
            シミュレーションに追加
          </button>
        </footer>
      </div>
    </div>
  )
}

export default WishlistModal
