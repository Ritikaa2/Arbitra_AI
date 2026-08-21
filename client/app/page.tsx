import { CallStage } from '@/components/CallStage';

export default function HomePage() {
  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="border-b border-[#222A35] pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono text-[#4FA8FF] uppercase tracking-wider mb-1">
            <span className="w-1.5 h-1.5 bg-[#4FA8FF]"></span>
            <span>Live Autonomous Negotiation Arena</span>
          </div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-white">
            Do Vakil
          </h1>
          <p className="text-xs md:text-sm font-mono text-[#8B949E] mt-1 max-w-2xl">
            Lender Recovery Agent &amp; Customer Advocate in simulated debt dispute, supervised in real-time by a live Fairness Supervisor with pgvector policy RAG and offline Web Worker fallback.
          </p>
        </div>

        {/* 3 Core Constraints Badges */}
        <div className="flex flex-wrap gap-2 text-[11px] font-mono">
          <div className="bg-[#12161C] border border-[#222A35] px-2.5 py-1 text-[#4FA8FF]">
            1. Two Opposing LLMs
          </div>
          <div className="bg-[#12161C] border border-[#222A35] px-2.5 py-1 text-[#E8944C]">
            2. Degrade Gracefully (Offline Worker)
          </div>
          <div className="bg-[#12161C] border border-[#222A35] px-2.5 py-1 text-[#9D72FF]">
            3. Handle Being Wrong (&lt;60% Badge)
          </div>
        </div>
      </div>

      {/* Main Call Stage Interface */}
      <CallStage />
    </div>
  );
}
