import type { Metadata } from 'next';
import './globals.css';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Do Vakil — Live Voice Multi-Agent Debt Negotiation & Supervisor',
  description: 'A live voice negotiation between Recovery and Advocate AI agents grounded by pgvector RAG, supervised live by a Fairness Supervisor agent, with on-device offline fallback.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#0B0E11] text-[#E6EDF3] min-h-screen flex flex-col selection:bg-[#4FA8FF]/30">
        {/* Top Header */}
        <header className="border-b border-[#222A35] bg-[#12161C]/90 backdrop-blur sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Link href="/" className="flex items-center space-x-2">
                <span className="font-heading text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                  <span className="inline-block w-2.5 h-2.5 bg-[#4FA8FF]"></span>
                  DO VAKIL
                </span>
              </Link>
              <span className="hidden sm:inline-block text-xs font-mono text-[#8B949E] px-2 py-0.5 border border-[#222A35] bg-[#0B0E11]">
                pgvector RAG + Gemini 1.5 Flash + transformers.js
              </span>
            </div>

            <nav className="flex items-center space-x-4 text-xs font-mono">
              <Link
                href="/"
                className="text-[#E6EDF3] hover:text-[#4FA8FF] px-2.5 py-1 transition-colors"
              >
                Call Stage
              </Link>
              <Link
                href="/costs"
                className="text-[#8B949E] hover:text-[#4FA8FF] px-2.5 py-1 transition-colors"
              >
                Observability & Costs
              </Link>
            </nav>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-[#222A35] bg-[#0B0E11] py-3 text-center text-xs font-mono text-[#8B949E]">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>Do Vakil — 3 Agent Cooperative System with On-Device Fallback</span>
            <span className="text-[#8B949E]">Lender Ceiling RAG • Strict JSON Supervisor • Offline Local Fallback</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
