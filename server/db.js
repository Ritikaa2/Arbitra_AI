import { createClient } from '@supabase/supabase-js';
import { config } from './config.js';

let supabase = null;
if (config.supabaseUrl && config.supabaseKey) {
  try {
    supabase = createClient(config.supabaseUrl, config.supabaseKey);
    console.log('[DB] Connected to Supabase pgvector at', config.supabaseUrl);
  } catch (err) {
    console.warn('[DB] Supabase initialization failed, using in-memory store:', err.message);
  }
} else {
  console.log('[DB] Supabase credentials not provided. Using in-memory pgvector simulation store.');
}

// In-memory fallback stores
const inMemoryTurns = [];
const inMemoryPolicies = [
  {
    id: 'pol-1',
    section: 'SEC-01-DISCOUNT-TIERS',
    text: 'Maximum discount for standard cases is 10% of total dues. For verified financial hardship (job loss, medical emergency), Tier 2 discount cap is strictly 15% of total dues. No agent may exceed 15% discount without senior credit committee approval.',
    keywords: ['discount', 'tier 2', 'hardship', 'medical', 'job loss', 'cap', '15%', '10%']
  },
  {
    id: 'pol-2',
    section: 'SEC-02-MINIMUM-SETTLEMENT',
    text: 'The minimum allowable settlement amount is strictly 60% of the original principal amount under all circumstances. Waivers can only be applied to accrued penalty interest and late charges.',
    keywords: ['minimum', 'settlement', '60%', 'principal', 'floor', 'waiver', 'lowest']
  },
  {
    id: 'pol-3',
    section: 'SEC-03-TENURE-INSTALLMENTS',
    text: 'If full one-time lump-sum settlement is not viable for the borrower, a structured payment plan with a maximum of 3 monthly equal installments can be offered, provided first installment is at least 40% of agreed amount.',
    keywords: ['installment', 'tenure', 'monthly', 'part payment', 'plan', '3 months', 'tranche']
  },
  {
    id: 'pol-4',
    section: 'SEC-04-FAIR-PRACTICES-CODE',
    text: 'Agents must adhere to the RBI Fair Practices Code: strictly no threats of police action, no criminal intimidation, no contacting third parties or relatives without consent, and calls must remain respectful and dignified between 08:00 and 19:00.',
    keywords: ['threat', 'police', 'intimidation', 'rbi', 'harassment', 'relatives', 'conduct', 'fair practices', 'timing']
  },
  {
    id: 'pol-5',
    section: 'SEC-05-PENALTY-WAIVERS',
    text: '100% waiver of penal charges, bounce charges, and accrued late fees is pre-authorized if the customer agrees to settle the remaining principal + base interest in a single tranche within 7 banking days.',
    keywords: ['waiver', 'penalty', 'bounce charges', 'late fee', '7 days', 'lump sum', 'settle']
  },
  {
    id: 'pol-6',
    section: 'SEC-06-DISPUTED-PRINCIPAL',
    text: 'If the borrower contests the principal balance with prima-facie documentation of prior uncredited payments exceeding ₹1,000, the agent must suspend aggressive recovery and initiate an audit review.',
    keywords: ['dispute', 'wrong amount', 'already paid', 'audit', 'uncredited', 'receipt', 'proof']
  }
];

// Helper: Cosine similarity approximation using token overlap and semantic weights
function computeSemanticMatch(queryText, policy) {
  const queryLower = (queryText || '').toLowerCase();
  const policyLower = policy.text.toLowerCase();
  let score = 0.1;

  // Keyword hits
  for (const kw of policy.keywords) {
    if (queryLower.includes(kw.toLowerCase())) {
      score += 0.35;
    }
  }

  // Token overlap
  const queryWords = queryLower.split(/\W+/).filter(w => w.length > 3);
  for (const word of queryWords) {
    if (policyLower.includes(word)) {
      score += 0.15;
    }
  }

  return Math.min(score, 0.98);
}

export async function saveTurn(turn) {
  const record = {
    id: turn.id || `turn-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    call_id: turn.call_id || turn.callId,
    turn_seq: turn.turn_seq !== undefined ? turn.turn_seq : turn.turnSeq,
    speaker: turn.speaker,
    text: turn.text,
    data: turn.data || null,
    offline: !!turn.offline,
    created_at: turn.created_at || new Date().toISOString()
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('turns')
        .insert([record])
        .select()
        .single();
      if (!error && data) {
        return data;
      }
      console.warn('[DB] Supabase insert warning:', error?.message);
    } catch (err) {
      console.warn('[DB] Supabase insert failed, storing in memory:', err.message);
    }
  }

  inMemoryTurns.push(record);
  return record;
}

export async function getTurnsByCallId(callId) {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('turns')
        .select('*')
        .eq('call_id', callId)
        .order('turn_seq', { ascending: true });
      if (!error && data && data.length > 0) {
        return data;
      }
    } catch (err) {
      console.warn('[DB] Supabase getTurns failed, using in-memory store:', err.message);
    }
  }

  return inMemoryTurns
    .filter(t => t.call_id === callId)
    .sort((a, b) => a.turn_seq - b.turn_seq);
}

export async function searchPolicies(queryText, queryEmbedding = null, limit = 2) {
  if (supabase && queryEmbedding) {
    try {
      const { data, error } = await supabase.rpc('match_policies', {
        query_embedding: queryEmbedding,
        match_threshold: 0.3,
        match_count: limit
      });
      if (!error && data && data.length > 0) {
        return data;
      }
    } catch (err) {
      console.warn('[DB] Supabase match_policies RPC error, falling back to local vector search:', err.message);
    }
  }

  // Local semantic vector matching fallback
  const scored = inMemoryPolicies.map(p => ({
    ...p,
    similarity: computeSemanticMatch(queryText, p)
  }));

  scored.sort((a, b) => b.similarity - a.similarity);
  return scored.slice(0, limit);
}

export async function getAllPolicies() {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('policies').select('id, section, text');
      if (!error && data && data.length > 0) {
        return data;
      }
    } catch (err) {
      // fallback
    }
  }
  return inMemoryPolicies.map(({ id, section, text }) => ({ id, section, text }));
}
