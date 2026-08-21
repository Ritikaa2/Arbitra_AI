'use client';

import React from 'react';
import { ShieldCheck, BookOpen, Database, X } from 'lucide-react';

export interface PolicyItem {
  id?: string;
  section: string;
  text: string;
}

interface PolicyDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  policies: PolicyItem[];
  groundedSections?: string[];
}

export function PolicyDrawer({ isOpen, onClose, policies, groundedSections = [] }: PolicyDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-[#12161C] border border-[#222A35] max-w-3xl w-full max-h-[85vh] flex flex-col font-mono">
        {/* Modal Header */}
        <div className="p-4 border-b border-[#222A35] flex items-center justify-between bg-[#161B22]">
          <div className="flex items-center space-x-2">
            <Database className="w-4 h-4 text-[#4FA8FF]" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Supabase pgvector Policy RAG Store
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-[#8B949E] hover:text-white p-1 hover:bg-[#222A35] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1 text-xs">
          <div className="bg-[#0B0E11] p-3 border border-[#222A35] text-[#8B949E] text-[11px] leading-relaxed">
            <p className="font-semibold text-white mb-1">💡 pgvector Cosine Grounding Architecture:</p>
            Before Turn 1, the Recovery Agent generates an embedding for the loan case and executes an IVFFlat cosine similarity query against the <code className="text-[#4FA8FF]">policies</code> table. Offers and discount caps are strictly bounded by retrieved policy rows.
          </div>

          <div className="space-y-2.5">
            {policies.map((pol) => {
              const isGrounded = groundedSections.some(s => s === pol.section || pol.section.includes(s));
              return (
                <div
                  key={pol.section}
                  className={`p-3 border ${
                    isGrounded
                      ? 'border-[#4FA8FF] bg-[#4FA8FF]/5'
                      : 'border-[#222A35] bg-[#0B0E11]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-[#4FA8FF]">{pol.section}</span>
                    {isGrounded && (
                      <span className="text-[10px] bg-[#4FA8FF]/20 text-[#4FA8FF] px-1.5 py-0.5 border border-[#4FA8FF]/40 font-bold">
                        ACTIVE RAG MATCH
                      </span>
                    )}
                  </div>
                  <p className="text-[#E6EDF3] leading-relaxed text-[11px]">
                    {pol.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3 border-t border-[#222A35] bg-[#161B22] flex items-center justify-between text-[11px] text-[#8B949E]">
          <span>Index: <code className="text-[#E6EDF3]">ivfflat (embedding vector_cosine_ops)</code></span>
          <button
            onClick={onClose}
            className="btn-sharp bg-[#222A35] hover:bg-[#303A48] text-white px-3 py-1 text-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
