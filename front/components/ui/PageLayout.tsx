import type { ReactNode } from 'react'
import Header from '@/components/ui/Header'

interface PageLayoutProps {
  children: ReactNode
  width?: 'narrow' | 'wide'
}

const widthClasses = {
  narrow: 'max-w-225',
  wide: 'max-w-300',
} as const

export default function PageLayout({
  children,
  width = 'narrow',
}: PageLayoutProps) {
  return (
    <main className="min-h-screen bg-background">
      <Header />
      <div className={`mx-auto px-5 py-10 ${widthClasses[width]}`}>
        {children}
      </div>
    </main>
  )
}
