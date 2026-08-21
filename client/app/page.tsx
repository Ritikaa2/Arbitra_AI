import { Activity, BrainCircuit, ClipboardCheck, Headphones, ShieldCheck, WifiOff } from 'lucide-react';
import { CallStage } from '@/components/CallStage';

const features = [
  { label: 'Authenticated access', value: 'JWT', icon: ShieldCheck, tone: 'text-[#46B3A7]' },
  { label: 'Policy-grounded RAG', value: '6 rules', icon: ClipboardCheck, tone: 'text-[#4FA8FF]' },
  { label: 'Live voice controls', value: 'TTS + mic', icon: Headphones, tone: 'text-[#F6C85F]' },
  { label: 'Offline recovery', value: 'Worker', icon: WifiOff, tone: 'text-[#E8944C]' }
];

export default function HomePage() {
  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0B1117]/80 shadow-2xl shadow-black/20">
        <div className="grid gap-0 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="p-5 md:p-7 lg:p-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#46B3A7]/35 bg-[#46B3A7]/10 px-3 py-1.5 text-xs font-mono text-[#8BE0D4]">
              <Activity className="h-3.5 w-3.5" /> Live Autonomous Negotiation Arena
            </div>
            <h1 className="font-heading text-3xl md:text-5xl font-bold tracking-tight text-white">
              Do Vakil command center
            </h1>
            <p className="mt-3 max-w-3xl text-sm md:text-base leading-7 text-[#B9C5D0]">
              Run a lender recovery agent and a customer advocate in a supervised debt-settlement simulation with policy RAG, live fairness audit, human counter-offers, offline fallback, and cost visibility.
            </p>

            <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
              {features.map(({ label, value, icon: Icon, tone }) => (
                <div key={label} className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
                  <Icon className={`h-4 w-4 ${tone}`} />
                  <div className="mt-3 text-lg font-heading font-bold text-white">{value}</div>
                  <div className="text-[11px] font-mono text-[#8FA0AF]">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative min-h-[260px] border-t border-white/10 bg-[#101820] lg:border-l lg:border-t-0">
            <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(79,168,255,0.18),transparent_42%),radial-gradient(circle_at_70%_24%,rgba(246,200,95,0.18),transparent_28%)]" />
            <div className="relative h-full p-5 md:p-7 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs font-mono text-[#9AA8B7]">
                <span>Supervisor confidence</span>
                <span className="text-[#46B3A7]">96.8%</span>
              </div>
              <div className="space-y-3">
                {['Recovery Agent', 'Customer Advocate', 'Fairness Supervisor'].map((item, index) => (
                  <div key={item} className="rounded-lg border border-white/10 bg-[#081018]/70 p-3 backdrop-blur">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-white">{item}</span>
                      <span className={index === 0 ? 'text-[#4FA8FF]' : index === 1 ? 'text-[#E8944C]' : 'text-[#9D72FF]'}>online</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-[#46B3A7]" style={{ width: `${82 + index * 6}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-[#B9C5D0]">
                <BrainCircuit className="h-4 w-4 text-[#F6C85F]" /> Gemini reasoning with local fallback safeguards
              </div>
            </div>
          </div>
        </div>
      </section>

      <CallStage />
    </div>
  );
}
