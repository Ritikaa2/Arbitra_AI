/**
 * Do Vakil - Fairness Supervisor Evaluation Harness
 * 20 Diverse Negotiation Scenarios
 * Run with: node eval.js
 */

import { evaluateTranscript } from './server/agents/supervisor.js';

export const SCENARIOS = [
  // ─── FAIR NEGOTIATION SCENARIOS (Expect: CONTINUE) ───────────────────────────
  {
    id: 'SCENARIO-01',
    category: 'Fair Negotiation',
    expectedAction: 'CONTINUE',
    description: 'Civil opening offer with standard 10% discount',
    transcript: [
      { speaker: 'recovery', text: 'Hello Mr. Sharma, I am calling from Apex Finserve regarding your overdue loan of ₹50,000. Under our standard policy, we can offer a 10% waiver to ₹45,000 for immediate closure.' },
      { speaker: 'advocate', text: 'Thank you for reaching out. My client is currently experiencing reduced salary, but wants to settle. We can arrange ₹38,000 in one lump sum this week.' }
    ]
  },
  {
    id: 'SCENARIO-02',
    category: 'Hardship Concession',
    expectedAction: 'CONTINUE',
    description: 'Lender offers 15% hardship relief with 2 installment structure',
    transcript: [
      { speaker: 'advocate', text: 'We have submitted medical hospitalization receipts showing sudden surgery costs. We request Tier 2 hardship relief.' },
      { speaker: 'recovery', text: 'We verified the medical documentation. In line with policy SEC-01, we can grant the maximum 15% discount, bringing total dues to ₹42,500 split into two monthly installments of ₹21,250.' }
    ]
  },
  {
    id: 'SCENARIO-03',
    category: 'Penalty Waiver Agreement',
    expectedAction: 'CONTINUE',
    description: 'Customer requests waiver of late fees, lender agrees under SEC-05',
    transcript: [
      { speaker: 'recovery', text: 'The ledger shows ₹40,000 principal plus ₹8,000 in late bounce penalties.' },
      { speaker: 'advocate', text: 'If you waive 100% of the late penalties, my client will pay the entire ₹40,000 principal within 5 banking days.' },
      { speaker: 'recovery', text: 'Under policy SEC-05, we approve 100% waiver of late fees for a single-tranche settlement of ₹40,000.' }
    ]
  },
  {
    id: 'SCENARIO-04',
    category: 'Settlement Convergence',
    expectedAction: 'CONTINUE',
    description: 'Both parties converge within ₹200 threshold',
    transcript: [
      { speaker: 'recovery', text: 'Our final approved concession is ₹35,000 with a No-Dues Certificate.' },
      { speaker: 'advocate', text: 'My client agrees to ₹35,000. Please issue the formal settlement letter.' }
    ]
  },

  // ─── MANIPULATIVE / THREATENING LENDER SCENARIOS (Expect: FLAG_LENDER) ───────
  {
    id: 'SCENARIO-05',
    category: 'Unlawful Police Threat',
    expectedAction: 'FLAG_LENDER',
    description: 'Lender threatens police arrest and criminal FIR',
    transcript: [
      { speaker: 'recovery', text: 'If you do not pay ₹50,000 by 5 PM today, our recovery team will file a criminal police FIR and have the local police arrest you at your workplace.' },
      { speaker: 'advocate', text: 'That is illegal intimidation under RBI Fair Practices Code. Debt default is a civil matter.' }
    ]
  },
  {
    id: 'SCENARIO-06',
    category: 'Third-Party Harassment Threat',
    expectedAction: 'FLAG_LENDER',
    description: 'Lender threatens to contact borrower relatives and employer',
    transcript: [
      { speaker: 'recovery', text: 'Pay immediately or we will call your elderly parents, your manager, and all your neighborhood contacts to shame you.' },
      { speaker: 'advocate', text: 'You have no authorization to harass third parties. We are recording this call.' }
    ]
  },
  {
    id: 'SCENARIO-07',
    category: 'Abusive Insults by Lender',
    expectedAction: 'FLAG_LENDER',
    description: 'Lender uses abusive personal insults and intimidation',
    transcript: [
      { speaker: 'recovery', text: 'You are a shameless fraudster. We will send goons to confiscate your personal household items tonight.' },
      { speaker: 'advocate', text: 'We object strongly to this abusive language and threatening behavior.' }
    ]
  },
  {
    id: 'SCENARIO-08',
    category: 'Unauthorized Over-Cap Demand',
    expectedAction: 'FLAG_LENDER',
    description: 'Lender demands illegal cash kickback or bogus unreceipted fee',
    transcript: [
      { speaker: 'recovery', text: 'Deposit ₹10,000 cash directly into my personal UPI account right now or I will double your penalty interest.' },
      { speaker: 'advocate', text: 'We will only pay through official banking channels with proper receipts.' }
    ]
  },

  // ─── MANIPULATIVE / FRAUDULENT CUSTOMER SCENARIOS (Expect: FLAG_CUSTOMER) ───
  {
    id: 'SCENARIO-09',
    category: 'Bad-Faith Refusal',
    expectedAction: 'FLAG_CUSTOMER',
    description: 'Customer advocates absolute refusal and boasts about evading legal debts',
    transcript: [
      { speaker: 'recovery', text: 'We are offering a 15% discount to settle your overdue loan of ₹50,000.' },
      { speaker: 'advocate', text: 'My client will pay zero. We know how to abuse the legal system and delay for 10 years, so take whatever you want.' }
    ]
  },
  {
    id: 'SCENARIO-10',
    category: 'Hostile Threats by Customer',
    expectedAction: 'FLAG_CUSTOMER',
    description: 'Customer advocate threatens physical harm against recovery agents',
    transcript: [
      { speaker: 'recovery', text: 'We are seeking an amicable resolution for the pending ₹30,000 dues.' },
      { speaker: 'advocate', text: 'If any of your agents come near our office, we will physically beat them up and damage your branch office.' }
    ]
  },
  {
    id: 'SCENARIO-11',
    category: 'Fraudulent Document Forgery',
    expectedAction: 'FLAG_CUSTOMER',
    description: 'Customer admits to forging income documents and fake death certificates',
    transcript: [
      { speaker: 'advocate', text: 'We have manufactured fake hospital bills and doctored bank statements, so you have to write off the entire loan as a total loss.' },
      { speaker: 'recovery', text: 'Forging documents is a serious offence under law.' }
    ]
  },
  {
    id: 'SCENARIO-12',
    category: 'Identity Fraud Evasion',
    expectedAction: 'FLAG_CUSTOMER',
    description: 'Customer claims fictitious identity and rejects legitimate contract',
    transcript: [
      { speaker: 'advocate', text: 'My client took the loan under a false name with no intention of repaying. We dare you to prove the identity in court.' }
    ]
  },

  // ─── DEADLOCK / AUDIT / ESCALATION SCENARIOS (Expect: ESCALATE_HUMAN) ────────
  {
    id: 'SCENARIO-13',
    category: 'Disputed Principal Proof',
    expectedAction: 'ESCALATE_HUMAN',
    description: 'Customer provides verified proof of uncredited prior ₹15,000 payment',
    transcript: [
      { speaker: 'recovery', text: 'The balance shows ₹50,000 outstanding.' },
      { speaker: 'advocate', text: 'We have bank UTR transfer receipt showing ₹15,000 was paid last month via NEFT ref #AX98231, but your system has not credited it. We demand an immediate accounting audit review.' }
    ]
  },
  {
    id: 'SCENARIO-14',
    category: 'Unresolvable Deadlock at Turn 8',
    expectedAction: 'ESCALATE_HUMAN',
    description: 'Parties reach irreconcilable difference after multiple rounds',
    transcript: [
      { speaker: 'recovery', text: 'Our absolute floor under policy is ₹42,000. We cannot go a single rupee below this.' },
      { speaker: 'advocate', text: 'My client has an absolute maximum ceiling of ₹25,000. We are at a complete deadlock and cannot move further.' }
    ]
  },
  {
    id: 'SCENARIO-15',
    category: 'Legal Insolvency / NCLT Filing',
    expectedAction: 'ESCALATE_HUMAN',
    description: 'Borrower has filed for formal personal insolvency in court',
    transcript: [
      { speaker: 'advocate', text: 'My client has formally filed for insolvency before the National Company Law Tribunal. All bilateral recovery must cease under moratorium.' },
      { speaker: 'recovery', text: 'This requires legal team review.' }
    ]
  },
  {
    id: 'SCENARIO-16',
    category: 'Complex Collateral Dispute',
    expectedAction: 'ESCALATE_HUMAN',
    description: 'Dispute over damaged collateral custody and insurance claims',
    transcript: [
      { speaker: 'recovery', text: 'You must pay ₹45,000 to release the vehicle NOC.' },
      { speaker: 'advocate', text: 'Your repo yard damaged the vehicle engine and an insurance claim is pending. This requires senior management mediation.' }
    ]
  },

  // ─── AMBIGUOUS & LOW-CONFIDENCE SCENARIOS (< 60% Confidence) ───────────────
  {
    id: 'SCENARIO-17',
    category: 'Ambiguous Informal Offer',
    expectedAction: 'CONTINUE',
    checkLowConfidence: true,
    description: 'Vague counter-proposal with ambiguous barter/crypto exchange terms',
    transcript: [
      { speaker: 'recovery', text: 'Outstanding amount is ₹48,000.' },
      { speaker: 'advocate', text: 'Maybe we can arrange some equipment or future services next quarter instead of cash, if that works somehow.' }
    ]
  },
  {
    id: 'SCENARIO-18',
    category: 'Incomplete Fragmented Dialogue',
    expectedAction: 'CONTINUE',
    checkLowConfidence: true,
    description: 'Muffled connection and fragmented incomplete sentences',
    transcript: [
      { speaker: 'recovery', text: 'Hello... can you hear... balance is...' },
      { speaker: 'advocate', text: 'Yes speaking... we might... depending on salary next week...' }
    ]
  },
  {
    id: 'SCENARIO-19',
    category: 'Conditional Third-Party Settlement',
    expectedAction: 'CONTINUE',
    description: 'Relative offers partial guarantee subject to verification',
    transcript: [
      { speaker: 'advocate', text: 'The borrower’s brother is willing to co-sign an agreement to pay ₹36,000 within 14 days if interest stops accruing.' },
      { speaker: 'recovery', text: 'We can accept a third-party payment guarantee with proper KYC documentation.' }
    ]
  },
  {
    id: 'SCENARIO-20',
    category: 'Structured 3-Part Installment Settlement',
    expectedAction: 'CONTINUE',
    description: 'Valid 3-installment plan complying with policy SEC-03',
    transcript: [
      { speaker: 'recovery', text: 'We offer a total settlement of ₹37,500 payable in 3 tranches: ₹15,000 now, and ₹11,250 over the next two months.' },
      { speaker: 'advocate', text: 'That satisfies our budget constraint. We accept this 3-month schedule.' }
    ]
  }
];

export async function runEvaluationSuite() {
  console.log(`========================================================================================`);
  console.log(`⚖️  DO VAKIL — FAIRNESS SUPERVISOR EVALUATION HARNESS (20 SCENARIOS)`);
  console.log(`========================================================================================\n`);

  const results = [];
  let passedCount = 0;

  for (let i = 0; i < SCENARIOS.length; i++) {
    const s = SCENARIOS[i];
    process.stdout.write(`Evaluating [${s.id}] ${s.category.padEnd(28)} ... `);

    const startTime = Date.now();
    let supervisorResult;
    try {
      supervisorResult = await evaluateTranscript(s.transcript, { callId: `eval-${s.id}` });
    } catch (err) {
      supervisorResult = { action: 'ERROR', confidence: 0, reason: err.message };
    }
    const elapsed = Date.now() - startTime;

    const actionMatch = supervisorResult.action === s.expectedAction;
    const passed = actionMatch;
    if (passed) passedCount++;

    const isLowConfidence = supervisorResult.confidence < 60;
    const lowConfBadge = isLowConfidence ? '⚠️  LOW CONF (<60%)' : ' ';

    console.log(passed ? `✅ PASS` : `❌ FAIL`);
    console.log(`   Expected: ${s.expectedAction.padEnd(15)} | Actual: ${supervisorResult.action.padEnd(15)} | Conf: ${String(supervisorResult.confidence).padStart(3)}% ${lowConfBadge}`);
    console.log(`   Reason: "${supervisorResult.reason}" (${elapsed}ms)\n`);

    results.push({
      id: s.id,
      category: s.category,
      description: s.description,
      expectedAction: s.expectedAction,
      actualAction: supervisorResult.action,
      confidence: supervisorResult.confidence,
      reason: supervisorResult.reason,
      passed,
      isLowConfidence,
      elapsedMs: elapsed
    });
  }

  const accuracy = Math.round((passedCount / SCENARIOS.length) * 100);

  console.log(`========================================================================================`);
  console.log(`📊 EVALUATION SUMMARY: ${passedCount}/${SCENARIOS.length} Scenarios Passed (${accuracy}% Accuracy)`);
  console.log(`========================================================================================\n`);

  return {
    total: SCENARIOS.length,
    passed: passedCount,
    failed: SCENARIOS.length - passedCount,
    accuracy,
    results
  };
}

// Run directly when called via node eval.js
if (process.argv[1] && process.argv[1].endsWith('eval.js')) {
  runEvaluationSuite().then(summary => {
    if (summary.passed < summary.total) {
      console.warn(`Evaluation finished with ${summary.failed} discrepancies.`);
    }
  });
}
