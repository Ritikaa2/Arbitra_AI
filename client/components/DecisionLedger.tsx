'use client';

import React from 'react';

export interface SupervisorTurn {
  id?: string;
  turn_seq: number;
  speaker: 'supervisor';
  text: string;
  data?: {
    action?: 'CONTINUE' | 'FLAG_LENDER' | 'FLAG_CUSTOMER' | 'ESCALATE_HUMAN' | string;
    confidence?: number;
    reason?: string;
    syncAudited?: boolean;
  } | null;
  offline?: boolean;
  created_at?: string;
}

interface DecisionLedgerProps {
  supervisorTurns: SupervisorTurn[];
}

export function DecisionLedger({ supervisorTurns }: DecisionLedgerProps) {
  const getActionBadgeClass = (action?: string) => {
    switch (action) {
      case 'CONTINUE':
        return 'bg-[#2ECC71]/10 text-[#2ECC71] border-[#2ECC71]/30';
      case 'FLAG_LENDER':
        return 'bg-[#FF4D4D]/15 text-[#FF4D4D] border-[#FF4D4D]/40';
      case 'FLAG_CUSTOMER':
        return 'bg-[#E8944C]/15 text-[#E8944C] border-[#E8944C]/40';
      case 'ESCALATE_HUMAN':
        return 'bg-[#9D72FF]/20 text-[#C4A7FF] border-[#9D72FF]/50';
      default:
        return 'bg-[#8B949E]/10 text-[#8B949E] border-[#8B949E]/30';
    }
  };

  const getConfidenceBarColor = (confidence: number) => {
    if (confidence >= 80) return '#2ECC71';
    if (confidence >= 60) return '#4FA8FF';
    return '#FF4D4D';
  };

  return (
    <div className="bg-[#12161C] border border-[#222A35] flex flex-col h-full">
      {/* Header */}
      <div className="p-3 border-b border-[#222A35] flex items-center justify-between bg-[#161B22]">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 bg-[#9D72FF]"></span>
          <h2 className="text-xs font-mono font-bold tracking-wider uppercase text-white">
            Decision Ledger
          </h2>
        </div>
        <span className="text-[11px] font-mono text-[#8B949E]">
          {supervisorTurns.length} {supervisorTurns.length === 1 ? 'record' : 'records'}
        </span>
      </div>

      {/* Ledger Stream */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 font-mono text-xs max-h-[600px]">
        {supervisorTurns.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-[#8B949E] border border-dashed border-[#222A35] p-4 text-center">
            <span className="text-sm mb-1">Supervisor Standing By</span>
            <span className="text-[11px]">Decisions, flags & confidence bars will appear live on each turn</span>
          </div>
        ) : (
          supervisorTurns.map((turn, idx) => {
            const data = turn.data || {};
            const action = data.action || (turn.text.includes('FLAG_LENDER') ? 'FLAG_LENDER' : turn.text.includes('FLAG_CUSTOMER') ? 'FLAG_CUSTOMER' : 'CONTINUE');
            const confidence = typeof data.confidence === 'number' ? data.confidence : 75;
            const reason = data.reason || turn.text;
            const isLowConfidence = confidence < 60;
            const timestamp = turn.created_at
              ? new Date(turn.created_at).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
              : '--:--:--';

            return (
              <div
                key={turn.id || `sup-${idx}`}
                className="ledger-row-anim bg-[#0B0E11] border border-[#222A35] p-2.5 space-y-2"
              >
                {/* Top Row: Time, Turn Seq, Action Badge */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-1.5 text-[11px] text-[#8B949E]">
                    <span>[{timestamp}]</span>
                    <span className="text-white font-medium">T{turn.turn_seq}</span>
                    {turn.offline && (
                      <span className="text-[10px] text-[#E8944C] border border-[#E8944C]/30 px-1 py-0.2">
                        OFFLINE
                      </span>
                    )}
                    {data.syncAudited && (
                      <span className="text-[10px] text-[#4FA8FF] border border-[#4FA8FF]/30 px-1 py-0.2">
                        SYNC AUDIT
                      </span>
                    )}
                  </div>

                  <div className="flex items-center space-x-1.5">
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 border ${getActionBadgeClass(action)}`}
                    >
                      {action}
                    </span>
                  </div>
                </div>

                {/* Confidence Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#8B949E]">Supervisor Confidence:</span>
                    <span
                      className="font-bold"
                      style={{ color: getConfidenceBarColor(confidence) }}
                    >
                      {confidence}%
                    </span>
                  </div>
                  <div className="w-full bg-[#161B22] h-1 border border-[#222A35] overflow-hidden">
                    <div
                      className="h-full confidence-bar-fill transition-all duration-150 ease-out"
                      style={{
                        width: `${confidence}%`,
                        backgroundColor: getConfidenceBarColor(confidence),
                        // custom CSS property for keyframe animation
                        ['--confidence-pct' as any]: `${confidence}%`
                      }}
                    />
                  </div>
                </div>

                {/* Low Confidence Warning Badge (Required if < 60%) */}
                {isLowConfidence && (
                  <div className="bg-[#FF4D4D]/15 border border-[#FF4D4D] text-[#FF4D4D] px-2 py-1 flex items-center justify-between text-[11px] font-medium">
                    <span>⚠️ Unsure — human should review</span>
                    <span className="text-[10px] uppercase font-bold tracking-wider">CONF &lt; 60%</span>
                  </div>
                )}

                {/* Reason */}
                <p className="text-[#8B949E] text-[11px] leading-relaxed pt-0.5 border-t border-[#161B22]">
                  {reason}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
