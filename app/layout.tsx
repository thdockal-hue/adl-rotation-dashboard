import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { Sidebar } from '@/components/layout/Sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';

export const metadata: Metadata = {
  title:       'ADL Rotation Dashboard',
  description: 'Accumulation/Distribution Line signals across ETF and commodity tickers',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full">
      <body className="h-full flex" style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}>
        <ThemeProvider>
          <TooltipProvider>
            <Sidebar />
            <main className="flex-1 flex flex-col min-w-0 overflow-auto">
              {children}
            </main>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
