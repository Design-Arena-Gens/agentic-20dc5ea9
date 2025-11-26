import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Space Defender - Arcade Game',
  description: 'Defend Earth from alien invaders!',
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
