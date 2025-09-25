const currencyFormatter = new Intl.NumberFormat('ja-JP', {
  style: 'currency',
  currency: 'JPY',
  maximumFractionDigits: 0,
})

export const formatCurrency = (value: number) =>
  currencyFormatter.format(Math.round(value))

export const createMonthLabels = (count: number) => {
  const base = new Date()
  return Array.from({ length: count }, (_, idx) => {
    const date = new Date(base.getFullYear(), base.getMonth() + idx, 1)
    return `${date.getFullYear()}年${date.getMonth() + 1}月`
  })
}
