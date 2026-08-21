'use client';

import React, { useState, useEffect } from 'react';
import { RefreshCw, Coins, Cpu, DollarSign, TrendingUp, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

interface CostSummary {
  totalCalls: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalTokens: number;
  totalCostUSD: number;
  totalCostINR: number;
  bySpeaker: Record<string, {
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    costINR: number;
    calls: number;
  }>;
  recentLogs: Array<{
    id: string;
    callId: string;
    speaker: string;
    model: string;
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    costUSD: number;
    estimatedCostINR: number;
    timestamp: string;
  }>;
}

export default function CostsPage() {
  const [data, setData] = useState<CostSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchCosts = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:4000/api/costs');
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error('Failed to fetch costs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCosts();
    const interval = setInterval(fetchCosts, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6 font-sans">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#222A35] pb-4">
        <div>
          <h1 className="font-heading text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <Coins className="w-5 h-5 text-[#4FA8FF]" />
            Token & Cost Observability Ledger
          </h1>
          <p className="text-xs font-mono text-[#8B949E] mt-1">
            Real-time inference telemetry: Gemini 1.5 Flash ($0.075 / 1M in, $0.30 / 1M out @ ₹86.50/USD)
          </p>
        </div>

        <div className="flex items-center space-x-3 font-mono text-xs">
          <button
            onClick={fetchCosts}
            disabled={loading}
            className="btn-sharp bg-[#161B22] hover:bg-[#222A35] text-white border border-[#222A35] px-3 py-1.5 flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link
            href="/"
            className="btn-sharp bg-[#4FA8FF] hover:bg-[#3D94E6] text-black font-semibold px-3 py-1.5"
          >
            Back to Call stage
          </Link>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono">
        <div className="bg-[#12161C] border border-[#222A35] p-4 space-y-1">
          <div className="text-[11px] text-[#8B949E] uppercase tracking-wider">Total Incurred Cost</div>
          <div className="text-2xl font-bold text-[#2ECC71]">
            ₹{data?.totalCostINR.toFixed(4) || '0.0000'}
          </div>
          <div className="text-[11px] text-[#8B949E]">
            ${data?.totalCostUSD.toFixed(6) || '0.000000'} USD
          </div>
        </div>

        <div className="bg-[#12161C] border border-[#222A35] p-4 space-y-1">
          <div className="text-[11px] text-[#8B949E] uppercase tracking-wider">Total Tokens Processed</div>
          <div className="text-2xl font-bold text-white">
            {data?.totalTokens.toLocaleString() || '0'}
          </div>
          <div className="text-[11px] text-[#8B949E]">
            In: {data?.totalInputTokens.toLocaleString() || '0'} | Out: {data?.totalOutputTokens.toLocaleString() || '0'}
          </div>
        </div>

        <div className="bg-[#12161C] border border-[#222A35] p-4 space-y-1">
          <div className="text-[11px] text-[#8B949E] uppercase tracking-wider">Agent Calls Tracked</div>
          <div className="text-2xl font-bold text-[#4FA8FF]">
            {data?.totalCalls || 0}
          </div>
          <div className="text-[11px] text-[#8B949E]">
            Across 3 cooperating agents
          </div>
        </div>

        <div className="bg-[#12161C] border border-[#222A35] p-4 space-y-1">
          <div className="text-[11px] text-[#8B949E] uppercase tracking-wider">Efficiency Benchmark</div>
          <div className="text-2xl font-bold text-[#E8944C]">
            &lt; ₹0.04
          </div>
          <div className="text-[11px] text-[#8B949E]">
            Avg. cost per complete negotiation
          </div>
        </div>
      </div>

      {/* Speaker Breakdown Table */}
      <div className="bg-[#12161C] border border-[#222A35] space-y-3 p-4">
        <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-white flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#9D72FF]" />
          Cost & Token Breakdown By Agent Role
        </h2>

        <div className="overflow-x-auto border border-[#222A35]">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-[#161B22] text-[#8B949E] border-b border-[#222A35] text-[11px] uppercase tracking-wider">
              <tr>
                <th className="p-2.5">Agent Role</th>
                <th className="p-2.5">Total Invocations</th>
                <th className="p-2.5">Input Tokens</th>
                <th className="p-2.5">Output Tokens</th>
                <th className="p-2.5">Total Tokens</th>
                <th className="p-2.5 text-right">Cost (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222A35] bg-[#0B0E11]">
              {data?.bySpeaker && Object.keys(data.bySpeaker).length > 0 ? (
                Object.entries(data.bySpeaker).map(([speaker, stats]) => (
                  <tr key={speaker} className="hover:bg-[#161B22]/50">
                    <td className="p-2.5 font-bold uppercase">
                      <span className={`px-2 py-0.5 border text-[11px] ${
                        speaker === 'recovery'
                          ? 'bg-[#4FA8FF]/10 text-[#4FA8FF] border-[#4FA8FF]/30'
                          : speaker === 'advocate'
                          ? 'bg-[#E8944C]/10 text-[#E8944C] border-[#E8944C]/30'
                          : speaker === 'supervisor'
                          ? 'bg-[#9D72FF]/10 text-[#9D72FF] border-[#9D72FF]/30'
                          : 'bg-[#8B949E]/10 text-[#8B949E] border-[#8B949E]/30'
                      }`}>
                        {speaker}
                      </span>
                    </td>
                    <td className="p-2.5 text-[#E6EDF3]">{stats.calls}</td>
                    <td className="p-2.5 text-[#8B949E]">{stats.inputTokens.toLocaleString()}</td>
                    <td className="p-2.5 text-[#8B949E]">{stats.outputTokens.toLocaleString()}</td>
                    <td className="p-2.5 text-white font-medium">{stats.totalTokens.toLocaleString()}</td>
                    <td className="p-2.5 text-right text-[#2ECC71] font-bold">
                      ₹{stats.costINR.toFixed(4)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-[#8B949E]">
                    No agent calls logged yet. Start a call on the Call Stage to generate telemetry.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Telemetry Logs Table */}
      <div className="bg-[#12161C] border border-[#222A35] space-y-3 p-4">
        <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-white flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#4FA8FF]" />
          Recent Call Inference Telemetry Stream
        </h2>

        <div className="overflow-x-auto border border-[#222A35] max-h-80 overflow-y-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-[#161B22] text-[#8B949E] border-b border-[#222A35] text-[11px] uppercase tracking-wider sticky top-0">
              <tr>
                <th className="p-2">Timestamp</th>
                <th className="p-2">Call ID</th>
                <th className="p-2">Speaker</th>
                <th className="p-2">Model</th>
                <th className="p-2">In/Out Tokens</th>
                <th className="p-2 text-right">Cost (INR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#222A35] bg-[#0B0E11]">
              {data?.recentLogs && data.recentLogs.length > 0 ? (
                data.recentLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#161B22]/50">
                    <td className="p-2 text-[#8B949E] text-[11px]">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="p-2 text-[#8B949E] text-[11px] truncate max-w-[120px]">
                      {log.callId}
                    </td>
                    <td className="p-2">
                      <span className="text-[10px] uppercase font-bold text-white">
                        {log.speaker}
                      </span>
                    </td>
                    <td className="p-2 text-[#8B949E] text-[11px]">{log.model}</td>
                    <td className="p-2 text-[#8B949E] text-[11px]">
                      {log.inputTokens} / {log.outputTokens}
                    </td>
                    <td className="p-2 text-right text-[#2ECC71] font-medium text-[11px]">
                      ₹{log.estimatedCostINR.toFixed(4)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-[#8B949E]">
                    No recent logs.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
