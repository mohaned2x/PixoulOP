import type { Metadata } from 'next'
import { Lato } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const lato = Lato({ subsets: ['latin'], weight: ['300','400','700'], variable: '--font-lato' })

export const metadata: Metadata = {
  title: 'Pixoul Ops HQ',
  description: 'Pixoul internal operations system',
  applicationName: 'Pixoul Ops HQ',
  icons: {
    icon: [
      { url: '/pixoul-favicon.ico', sizes: 'any' },
      { url: '/placeholder-logo.png', sizes: 'any' },
    ],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${lato.variable}`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
