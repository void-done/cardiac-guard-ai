import type { Metadata } from 'next'
import './globals.css'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'

export const metadata: Metadata = {
  title: 'CardiacGuard AI | Multimodal Early Cardiac Instability Detection',
  description: 'Real-time cardiac monitoring and emergency response system using wearable sensors. Detects early signs of cardiac distress using ECG, PPG, and multimodal AI.',
  keywords: 'ECG, PPG, cardiac monitoring, HRV, wearable sensors, AI detection, emergency response, cardiac instability',
  authors: [{ name: 'CardiacGuard AI Research Team' }],
  openGraph: {
    title: 'CardiacGuard AI',
    description: 'Multimodal AI-Based Early Cardiac Instability Detection',
    type: 'website',
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="bg-[#060b18] text-white antialiased">
        {/* Background gradient mesh */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(79,142,247,0.12)_0%,transparent_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_50%,rgba(168,85,247,0.08)_0%,transparent_50%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_80%,rgba(0,212,255,0.06)_0%,transparent_50%)]" />
        </div>

        {/* Grid overlay */}
        <div 
          className="fixed inset-0 pointer-events-none z-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(rgba(79, 142, 247, 0.05) 1px, transparent 1px),
              linear-gradient(90deg, rgba(79, 142, 247, 0.05) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px'
          }}
        />
        
        <div className="relative z-10 flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  )
}
