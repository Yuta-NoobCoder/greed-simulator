import { formatCurrency } from '../../lib/format'
import type { SimulationMonth } from '../../lib/types'

type SummaryCardProps = {
  simulation: SimulationMonth[]
  firstNegativeMonth?: SimulationMonth
  peakBalance: number
}

const SummaryCard = ({ simulation, firstNegativeMonth, peakBalance }: SummaryCardProps) => (
  <section className="card summary-card">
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
              <td className={`numeric ${month.endingBalance < 0 ? 'negative' : 'positive'}`}>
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
          Math.max(5, Math.round((Math.abs(month.endingBalance) / peakBalance) * 100))
        )
        return (
          <div key={month.index} className="chart-row">
            <span className="chart-label">{month.label}</span>
            <div className="chart-bar-container">
              <div
                className={`chart-bar ${month.endingBalance >= 0 ? 'positive' : 'negative'}`}
                style={{ width: `${width}%` }}
              >
                <span className="chart-value">{formatCurrency(month.endingBalance)}</span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  </section>
)

export default SummaryCard
