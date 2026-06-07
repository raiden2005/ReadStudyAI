import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '初一语文阅读专项训练系统',
  description: '每日12分钟，四阶强制递进，提升阅读能力',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        {children}
      </body>
    </html>
  )
}