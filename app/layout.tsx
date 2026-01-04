import type { Metadata } from 'next'
import './globals.css'
import { BootstrapProvider } from '@/components/providers/BootstrapProvider'

export const metadata: Metadata = {
  title: 'Chat App',
  description: 'A Slack-like chat application',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <BootstrapProvider>{children}</BootstrapProvider>
      </body>
    </html>
  )
}
