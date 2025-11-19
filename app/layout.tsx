import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Viral Video Agent',
  description: 'AI-powered viral video idea generator and auto-poster',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
