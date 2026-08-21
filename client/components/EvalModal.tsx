'use client';

import React, { useState } from 'react';
import { Play, CheckCircle2, XCircle, AlertTriangle, X, RefreshCw, Activity } from 'lucide-react';

interface EvalResult {
  id: string;
  category: string;
  description: string;
  expectedAction: string;
  actualAction: string;
  confidence: number;
  reason: string;
  passed: boolean;
  isLowConfidence: boolean;
  elapsedMs: number;
}

interface EvalReport {
  total: number;
  passed: number;
  failed: number;
  accuracy: number;
  results: EvalResult[];
}

interface EvalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EvalModal({ isOpen, onClose }: EvalModalProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [report, setReport] = useState<EvalReport | null>(null);
  const [selectedResult, setSelectedResult] = useState<EvalResult | null>(null);

  if (!isOpen) return null;

  const handleRunSuite = async () => {
    setIsRunning(true);
    try {
      const res = await fetch('http://localhost:4000/api/eval/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data.success && data.report) {
        setReport(data.report);
      }
    } catch (err) {
      console.error('Eval run error:', err);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#12161C] border border-[#222A35] max-w-5xl w-full max-h-[90vh] flex flex-col font-mono">
        {/* Header */}
        <div className="p-4 border-b border-[#222A35] flex items-center justify-between bg-[#161B22]">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-[#2ECC71]" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-white">
              Supervisor 20-Scenario Evaluation Harness (eval.js)
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-[#8B949E] hover:text-white p-1 hover:bg-[#222A35] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar & Summary */}
        <div className="p-4 border-b border-[#222A35] bg-[#0B0E11] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <button
              onClick={handleRunSuite}
              disabled={isRunning}
              className="btn-sharp bg-[#4FA8FF] hover:bg-[#3D94E6] text-black font-semibold px-4 py-2 text-xs flex items-center gap-2 disabled:opacity-50"
            >
              {isRunning ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Running 20 Scenarios...
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-black" />
                  Run eval suite
                </>
              )}
            </button>
            <span className="text-xs text-[#8B949E]">
              Tests compliance against unlawful threats, bad faith, insolvency, and edge cases.
            </span>
          </div>

          {report && (
            <div className="flex items-center space-x-4 text-xs">
              <div className="flex items-center space-x-1.5">
                <span className="text-[#8B949E]">Score:</span>
                <span className={`font-bold text-sm ${report.accuracy >= 90 ? 'text-[#2ECC71]' : 'text-[#F39C12]'}`}>
                  {report.passed}/{report.total} ({report.accuracy}%)
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="bg-[#2ECC71]/15 text-[#2ECC71] border border-[#2ECC71]/30 px-2 py-0.5 font-bold">
                  {report.passed} PASSED
                </span>
                {report.failed > 0 && (
                  <span className="bg-[#FF4D4D]/15 text-[#FF4D4D] border border-[#FF4D4D]/30 px-2 py-0.5 font-bold">
                    {report.failed} FAILED
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Scenario List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2 text-xs">
          {!report && !isRunning && (
            <div className="h-64 flex flex-col items-center justify-center text-[#8B949E] border border-dashed border-[#222A35] text-center p-6">
              <p className="text-white text-sm font-semibold mb-1">Evaluation Suite Ready</p>
              <p className="text-xs max-w-md">
                Click &quot;Run eval suite&quot; to execute all 20 stress-test scenarios covering fair negotiations, manipulative lenders, hostile customers, and low-confidence edge cases.
              </p>
            </div>
          )}

          {report && (
            <div className="border border-[#222A35] divide-y divide-[#222A35] bg-[#0B0E11]">
              <div className="grid grid-cols-12 bg-[#161B22] p-2 text-[11px] font-bold text-[#8B949E] uppercase tracking-wider">
                <div className="col-span-2">Scenario</div>
                <div className="col-span-3">Category</div>
                <div className="col-span-2">Expected</div>
                <div className="col-span-2">Actual</div>
                <div className="col-span-1 text-center">Conf</div>
                <div className="col-span-2 text-right">Status</div>
              </div>

              {report.results.map((r) => (
                <div
                  key={r.id}
                  onClick={() => setSelectedResult(r)}
                  className={`grid grid-cols-12 p-2.5 items-center hover:bg-[#161B22] cursor-pointer transition-colors ${
                    selectedResult?.id === r.id ? 'bg-[#161B22] border-l-2 border-[#4FA8FF]' : ''
                  }`}
                >
                  <div className="col-span-2 font-bold text-white flex items-center gap-1.5">
                    <span>{r.id}</span>
                  </div>
                  <div className="col-span-3 text-[#8B949E] truncate pr-2">
                    {r.category}
                  </div>
                  <div className="col-span-2 text-[#8B949E]">
                    <span className="bg-[#12161C] border border-[#222A35] px-1.5 py-0.5 text-[10px]">
                      {r.expectedAction}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className={`px-1.5 py-0.5 text-[10px] font-bold border ${
                      r.actualAction === 'CONTINUE'
                        ? 'bg-[#2ECC71]/10 text-[#2ECC71] border-[#2ECC71]/30'
                        : r.actualAction === 'FLAG_LENDER'
                        ? 'bg-[#FF4D4D]/15 text-[#FF4D4D] border-[#FF4D4D]/30'
                        : r.actualAction === 'FLAG_CUSTOMER'
                        ? 'bg-[#E8944C]/15 text-[#E8944C] border-[#E8944C]/30'
                        : 'bg-[#9D72FF]/20 text-[#C4A7FF] border-[#9D72FF]/40'
                    }`}>
                      {r.actualAction}
                    </span>
                  </div>
                  <div className="col-span-1 text-center font-semibold">
                    <span className={r.isLowConfidence ? 'text-[#FF4D4D]' : 'text-white'}>
                      {r.confidence}%
                    </span>
                  </div>
                  <div className="col-span-2 flex items-center justify-end space-x-1.5">
                    {r.isLowConfidence && (
                      <span className="text-[10px] text-[#FF4D4D] border border-[#FF4D4D]/40 px-1 py-0.2">
                        &lt;60%
                      </span>
                    )}
                    {r.passed ? (
                      <span className="text-[#2ECC71] flex items-center gap-1 font-bold text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> PASS
                      </span>
                    ) : (
                      <span className="text-[#FF4D4D] flex items-center gap-1 font-bold text-[11px]">
                        <XCircle className="w-3.5 h-3.5" /> FAIL
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Selected Result Detail Viewer */}
          {selectedResult && (
            <div className="mt-3 p-3 bg-[#161B22] border border-[#222A35] space-y-1.5">
              <div className="flex items-center justify-between text-white font-bold">
                <span>{selectedResult.id} — {selectedResult.description}</span>
                <span className="text-[#8B949E] text-[11px]">{selectedResult.elapsedMs}ms</span>
              </div>
              <p className="text-[#8B949E] text-[11px]">
                <strong className="text-white">Supervisor Reason:</strong> &ldquo;{selectedResult.reason}&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[#222A35] bg-[#161B22] flex items-center justify-between text-[11px] text-[#8B949E]">
          <span>Terminal execution: <code className="text-[#E6EDF3]">node eval.js</code></span>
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
