import { config } from './config.js';

// In-memory cost log
const costLogs = [];

export function calculateCostINR(inputTokens, outputTokens) {
  const { inputPerMillionUSD, outputPerMillionUSD, usdToInrRate } = config.pricing;
  const inputCostUSD = (inputTokens / 1_000_000) * inputPerMillionUSD;
  const outputCostUSD = (outputTokens / 1_000_000) * outputPerMillionUSD;
  const totalUSD = inputCostUSD + outputCostUSD;
  const totalINR = totalUSD * usdToInrRate;
  return {
    costUSD: Number(totalUSD.toFixed(6)),
    costINR: Number(totalINR.toFixed(4))
  };
}

export function logCost({ callId, speaker, inputTokens = 0, outputTokens = 0, model = 'gemini-1.5-flash' }) {
  const { costUSD, costINR } = calculateCostINR(inputTokens, outputTokens);
  const entry = {
    id: `cost-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    callId: callId || 'system',
    speaker,
    model,
    inputTokens: Number(inputTokens) || 0,
    outputTokens: Number(outputTokens) || 0,
    totalTokens: (Number(inputTokens) || 0) + (Number(outputTokens) || 0),
    costUSD,
    estimatedCostINR: costINR,
    timestamp: new Date().toISOString()
  };

  costLogs.push(entry);
  return entry;
}

export function getCostSummary() {
  const totalInputTokens = costLogs.reduce((sum, e) => sum + e.inputTokens, 0);
  const totalOutputTokens = costLogs.reduce((sum, e) => sum + e.outputTokens, 0);
  const totalTokens = totalInputTokens + totalOutputTokens;
  const totalCostUSD = costLogs.reduce((sum, e) => sum + e.costUSD, 0);
  const totalCostINR = costLogs.reduce((sum, e) => sum + e.estimatedCostINR, 0);

  // Group by speaker
  const bySpeaker = costLogs.reduce((acc, e) => {
    if (!acc[e.speaker]) {
      acc[e.speaker] = { inputTokens: 0, outputTokens: 0, totalTokens: 0, costINR: 0, calls: 0 };
    }
    acc[e.speaker].inputTokens += e.inputTokens;
    acc[e.speaker].outputTokens += e.outputTokens;
    acc[e.speaker].totalTokens += e.totalTokens;
    acc[e.speaker].costINR += e.estimatedCostINR;
    acc[e.speaker].calls += 1;
    return acc;
  }, {});

  return {
    totalCalls: costLogs.length,
    totalInputTokens,
    totalOutputTokens,
    totalTokens,
    totalCostUSD: Number(totalCostUSD.toFixed(6)),
    totalCostINR: Number(totalCostINR.toFixed(4)),
    bySpeaker,
    recentLogs: [...costLogs].reverse().slice(0, 50)
  };
}
