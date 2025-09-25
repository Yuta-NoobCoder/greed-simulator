import type { PropsWithChildren, ReactNode } from 'react'

import '../../App.css'

type DashboardLayoutProps = PropsWithChildren<{
  header: ReactNode
}>

const DashboardLayout = ({ header, children }: DashboardLayoutProps) => {
  return (
    <div className="app">
      {header}
      <div className="cards">{children}</div>
    </div>
  )
}

export default DashboardLayout
