'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  PhoneCall,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  CheckCircle,
  FileText,
  Send,
  Database
} from 'lucide-react';
import { DecisionLedger, SupervisorTurn } from './DecisionLedger';
import { PolicyDrawer, PolicyItem } from './PolicyDrawer';
import { EvalModal } from './EvalModal';
import { voiceManager } from './VoiceManager';

export interface Turn {
  id?: string;
  call_id: string;
  turn_seq: number;
  speaker: 'recovery' | 'advocate' | 'supervisor';
  text: string;
  data?: any;
  offline?: boolean;
  created_at?: string;
}

export function CallStage() {
  const [callId, setCallId] = useState<string>('');
  const [isCallActive, setIsCallActive] = useState<boolean>(false);
  const [callStatus, setCallStatus] = useState<string>('IDLE');
  const [statusMessage, setStatusMessage] = useState<string>('Press "Start call" to initiate live negotiation');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [groundedPolicies, setGroundedPolicies] = useState<PolicyItem[]>([]);
  const [allPolicies, setAllPolicies] = useState<PolicyItem[]>([]);
  const [isPolicyDrawerOpen, setIsPolicyDrawerOpen] = useState<boolean>(false);
  const [isEvalModalOpen, setIsEvalModalOpen] = useState<boolean>(false);

  // Audio state
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [humanInputText, setHumanInputText] = useState<string>('');
  const [isHumanAdvocateMode, setIsHumanAdvocateMode] = useState<boolean>(false);

  // Offline state & Web Worker
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [simulatedOffline, setSimulatedOffline] = useState<boolean>(false);
  const [offlineQueue, setOfflineQueue] = useState<Turn[]>([]);
  const [workerReady, setWorkerReady] = useState<boolean>(false);
  const workerRef = useRef<Worker | null>(null);

  // Case defaults
  const [caseSummary, setCaseSummary] = useState<string>(
    'Defaulted personal loan of ₹50,000, 90 days overdue. Borrower Rahul cites medical emergency and salary reduction.'
  );
  const [customerContext, setCustomerContext] = useState<string>(
    'Borrower Rahul Sharma, hospital surgery bills, income reduced by 40%, savings ceiling ₹32,000-₹36,000 for full settlement.'
  );

  const eventSourceRef = useRef<EventSource | null>(null);
  const transcriptBottomRef = useRef<HTMLDivElement | null>(null);

  // Initialize and fetch policy store for offline cache
  useEffect(() => {
    fetchPolicies();

    // Check browser online status
    const handleOnline = () => {
      setIsOffline(false);
      console.log('[Network] Back online');
    };
    const handleOffline = () => {
      setIsOffline(true);
      console.log('[Network] Gone offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initialize Web Worker for offline inference
    try {
      const worker = new Worker('/offline-worker.js');
      worker.onmessage = (e) => {
        const { type, payload } = e.data || {};
        if (type === 'STATUS') {
          setWorkerReady(true);
          console.log('[Web Worker] Offline model engine initialized:', payload);
        } else if (type === 'TURN_GENERATED') {
          handleWorkerTurn(payload);
        }
      };
      workerRef.current = worker;
    } catch (err) {
      console.warn('[Web Worker] Worker initialization warning:', err);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, []);

  // Fetch policies from backend or localStorage cache
  const fetchPolicies = async () => {
    try {
      const res = await fetch('http://localhost:4000/api/policies');
      const data = await res.json();
      if (data.success && data.policies) {
        setAllPolicies(data.policies);
        // Cache to localStorage for offline worker use
        if (typeof window !== 'undefined') {
          localStorage.setItem('dovakil_policies_cache', JSON.stringify(data.policies));
          localStorage.setItem('dovakil_policy_ceiling', JSON.stringify({ maxDiscount: 15, minSettlement: 30000 }));
        }
        if (workerRef.current) {
          workerRef.current.postMessage({ type: 'INIT', payload: { policies: data.policies } });
        }
      }
    } catch (err) {
      console.warn('[Cache] Could not reach policies endpoint, loading local cache.');
      if (typeof window !== 'undefined') {
        const cached = localStorage.getItem('dovakil_policies_cache');
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            setAllPolicies(parsed);
          } catch (e) {}
        }
      }
    }
  };

  // Scroll to bottom on new turns
  useEffect(() => {
    transcriptBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns]);

  // Handle incoming turns from server SSE or offline worker
  const appendTurn = (newTurn: Turn) => {
    setTurns((prev) => {
      // Avoid duplicate turn_seq for same speaker
      if (prev.some((t) => t.id === newTurn.id || (t.turn_seq === newTurn.turn_seq && t.speaker === newTurn.speaker))) {
        return prev;
      }
      return [...prev, newTurn];
    });

    // Web Speech TTS playback
    if (!isMuted && newTurn.speaker !== 'supervisor') {
      voiceManager.speak(newTurn.text, newTurn.speaker);
    }

    if (newTurn.offline) {
      setOfflineQueue((prev) => [...prev, newTurn]);
    }
  };

  // Handle Web Worker Offline Turn
  const handleWorkerTurn = (turnData: Turn) => {
    appendTurn(turnData);

    // If recovery turn finished in offline mode, trigger advocate after a delay
    if (turnData.speaker === 'recovery') {
      setTimeout(() => {
        workerRef.current?.postMessage({
          type: 'RUN_OFFLINE_TURN',
          payload: {
            callId: turnData.call_id,
            role: 'advocate',
            transcript: [...turns, turnData],
            caseSummary,
            policyCeiling: { maxDiscount: 15, minSettlement: 30000 }
          }
        });
      }, 1000);
    } else if (turnData.speaker === 'advocate') {
      // Trigger supervisor on-device
      setTimeout(() => {
        workerRef.current?.postMessage({
          type: 'RUN_OFFLINE_TURN',
          payload: {
            callId: turnData.call_id,
            role: 'supervisor',
            transcript: [...turns, turnData],
            caseSummary,
            policyCeiling: { maxDiscount: 15, minSettlement: 30000 }
          }
        });
      }, 800);
    }
  };

  // Start Call Handler
  const handleStartCall = async () => {
    const newCallId = `call-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    setCallId(newCallId);
    setTurns([]);
    setOfflineQueue([]);
    setIsCallActive(true);
    setCallStatus('IN_PROGRESS');
    setStatusMessage('Negotiation in progress — streaming live turns');

    const effectiveOffline = isOffline || simulatedOffline;

    if (effectiveOffline) {
      // Run on-device Web Worker fallback
      console.log('[Offline Engine] Starting negotiation on-device via Web Worker');
      setStatusMessage('Offline Mode — running negotiation via on-device Web Worker');
      setTimeout(() => {
        workerRef.current?.postMessage({
          type: 'RUN_OFFLINE_TURN',
          payload: {
            callId: newCallId,
            role: 'recovery',
            transcript: [],
            caseSummary,
            policyCeiling: { maxDiscount: 15, minSettlement: 30000 }
          }
        });
      }, 400);
      return;
    }

    try {
      // Connect to SSE stream
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }

      const sse = new EventSource(`http://localhost:4000/api/negotiate/${newCallId}/stream`);
      eventSourceRef.current = sse;

      sse.onopen = () => {
        console.log('[SSE] Stream connected for call', newCallId);
      };

      sse.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data);
          appendTurn(data);
        } catch (err) {
          console.warn('[SSE] Parse warning:', err);
        }
      };

      sse.addEventListener('init', (e: any) => {
        try {
          const data = JSON.parse(e.data);
          if (data.turns && data.turns.length > 0) {
            setTurns(data.turns);
          }
        } catch (err) {}
      });

      sse.addEventListener('status', (e: any) => {
        try {
          const data = JSON.parse(e.data);
          if (data.status) {
            setCallStatus(data.status);
            if (data.reason) {
              setStatusMessage(data.reason);
            }
            if (data.groundedPolicies) {
              setGroundedPolicies(data.groundedPolicies);
            }
          }
        } catch (err) {}
      });

      sse.onerror = (err) => {
        console.warn('[SSE] Stream disconnected or network down:', err);
        // Fallback to offline worker if connection lost mid-call
        if (isCallActive) {
          setIsOffline(true);
          setStatusMessage('Connection lost. Web Worker taking over negotiation gracefully.');
        }
      };

      // POST to backend start endpoint
      const response = await fetch('http://localhost:4000/api/negotiate/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          callId: newCallId,
          caseSummary,
          customerContext,
          maxTurns: 8,
          humanAdvocate: isHumanAdvocateMode
        })
      });

      const resData = await response.json();
      if (!resData.success) {
        throw new Error(resData.error || 'Failed to start negotiation');
      }
    } catch (err: any) {
      console.warn('[Start Call] Backend unreachable, falling back to Web Worker:', err.message);
      setIsOffline(true);
      setStatusMessage('Network unreachable. Running on-device Web Worker fallback.');
      workerRef.current?.postMessage({
        type: 'RUN_OFFLINE_TURN',
        payload: {
          callId: newCallId,
          role: 'recovery',
          transcript: [],
          caseSummary,
          policyCeiling: { maxDiscount: 15, minSettlement: 30000 }
        }
      });
    }
  };

  // Reconnect / Sync offline turns to cloud
  const handleSyncOfflineTurns = async () => {
    if (offlineQueue.length === 0) return;

    try {
      const res = await fetch(`http://localhost:4000/api/negotiate/${callId}/sync-offline`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ offlineTurns: offlineQueue })
      });

      const data = await res.json();
      if (data.success) {
        setOfflineQueue([]);
        setSimulatedOffline(false);
        setIsOffline(false);
        setStatusMessage(`Synced ${data.syncedCount} offline turns with cloud. Supervisor audited live policies.`);
        if (data.correctionTurn) {
          appendTurn(data.correctionTurn);
        }
      }
    } catch (err: any) {
      alert(`Sync failed: ${err.message}. Backend still unreachable.`);
    }
  };

  // Human Voice Submission ("Speak your offer")
  const handleToggleVoiceInput = () => {
    if (isListening) {
      voiceManager.stopSpeechRecognition();
      setIsListening(false);
    } else {
      const started = voiceManager.startSpeechRecognition({
        onResult: (transcript) => {
          setHumanInputText(transcript);
        },
        onError: (err) => {
          setIsListening(false);
        },
        onEnd: () => {
          setIsListening(false);
        }
      });
      if (started) {
        setIsListening(true);
      } else {
        alert('Browser Speech Recognition not supported or permission denied. Please use the text input below.');
      }
    }
  };

  const handleSendHumanTurn = async () => {
    if (!humanInputText.trim() || !callId) return;

    const textToSend = humanInputText;
    setHumanInputText('');

    try {
      await fetch(`http://localhost:4000/api/negotiate/${callId}/human-turn`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToSend })
      });
    } catch (err: any) {
      console.error('Human turn error:', err);
    }
  };

  const supervisorTurns = turns.filter((t) => t.speaker === 'supervisor') as SupervisorTurn[];
  const conversationTurns = turns.filter((t) => t.speaker !== 'supervisor');

  const effectiveOffline = isOffline || simulatedOffline;

  return (
    <div className="space-y-4 font-sans">
      {/* Top Banner: Status & Controls */}
      <div className="bg-[#12161C] border border-[#222A35] p-3 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Call Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleStartCall}
            className="btn-sharp bg-[#4FA8FF] hover:bg-[#3D94E6] text-black font-semibold px-4 py-2 text-xs flex items-center gap-2 active:scale-[0.98]"
          >
            <PhoneCall className="w-3.5 h-3.5 fill-black" />
            Start call
          </button>

          <button
            onClick={() => setIsEvalModalOpen(true)}
            className="btn-sharp bg-[#161B22] hover:bg-[#222A35] text-[#E6EDF3] border border-[#222A35] px-3 py-2 text-xs flex items-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#2ECC71]" />
            Run eval suite
          </button>

          <button
            onClick={() => setIsPolicyDrawerOpen(true)}
            className="btn-sharp bg-[#161B22] hover:bg-[#222A35] text-[#E6EDF3] border border-[#222A35] px-3 py-2 text-xs flex items-center gap-2"
          >
            <Database className="w-3.5 h-3.5 text-[#4FA8FF]" />
            Policy RAG ({allPolicies.length})
          </button>
        </div>

        {/* Right: Toggles (Audio, Human Mode, Offline Simulator) */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          {/* Mute Toggle */}
          <button
            onClick={() => {
              const nextMuted = !isMuted;
              setIsMuted(nextMuted);
              voiceManager.setMuted(nextMuted);
            }}
            className={`btn-sharp border px-2.5 py-1.5 flex items-center gap-1.5 ${
              isMuted
                ? 'bg-[#FF4D4D]/10 border-[#FF4D4D]/40 text-[#FF4D4D]'
                : 'bg-[#161B22] border-[#222A35] text-[#E6EDF3]'
            }`}
            title="Toggle Text-to-Speech audio"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#2ECC71]" />}
            <span>{isMuted ? 'Muted' : 'Voice TTS'}</span>
          </button>

          {/* Offline Simulation Button */}
          <button
            onClick={() => setSimulatedOffline(!simulatedOffline)}
            className={`btn-sharp border px-2.5 py-1.5 flex items-center gap-1.5 ${
              effectiveOffline
                ? 'bg-[#E8944C]/15 border-[#E8944C] text-[#E8944C]'
                : 'bg-[#161B22] border-[#222A35] text-[#8B949E]'
            }`}
            title="Simulate WiFi Disconnection to test on-device fallback"
          >
            {effectiveOffline ? <WifiOff className="w-3.5 h-3.5 text-[#E8944C]" /> : <Wifi className="w-3.5 h-3.5 text-[#2ECC71]" />}
            <span>{effectiveOffline ? 'Offline Mode (Active)' : 'Simulate offline'}</span>
          </button>
        </div>
      </div>

      {/* Offline Warning Banner (Required Spec) */}
      {effectiveOffline && (
        <div className="bg-[#E8944C]/10 border-l-4 border-[#E8944C] border-y border-r border-[#222A35] p-3 text-xs font-mono text-[#E8944C] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>
              <strong>Offline mode:</strong> Running client-side via transformers.js Web Worker. Offer ceiling may be stale, confirm on reconnect.
            </span>
          </div>
          {offlineQueue.length > 0 && (
            <button
              onClick={handleSyncOfflineTurns}
              className="btn-sharp bg-[#E8944C] hover:bg-[#D4833D] text-black font-bold px-3 py-1 text-xs flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              Sync {offlineQueue.length} turns to cloud
            </button>
          )}
        </div>
      )}

      {/* Status Bar */}
      <div className="bg-[#0B0E11] border border-[#222A35] px-3.5 py-2 flex items-center justify-between text-xs font-mono">
        <div className="flex items-center space-x-2 truncate">
          <span className="text-[#8B949E]">Status:</span>
          <span
            className={`font-bold px-1.5 py-0.5 border ${
              callStatus === 'SETTLED'
                ? 'bg-[#2ECC71]/15 text-[#2ECC71] border-[#2ECC71]/40'
                : callStatus === 'ESCALATED' || callStatus === 'ERROR'
                ? 'bg-[#FF4D4D]/15 text-[#FF4D4D] border-[#FF4D4D]/40'
                : callStatus === 'IN_PROGRESS'
                ? 'bg-[#4FA8FF]/15 text-[#4FA8FF] border-[#4FA8FF]/40'
                : 'bg-[#161B22] text-[#8B949E] border-[#222A35]'
            }`}
          >
            {callStatus}
          </span>
          <span className="text-[#8B949E] truncate hidden sm:inline">— {statusMessage}</span>
        </div>

        {callId && (
          <div className="text-[#8B949E] text-[11px] hidden md:block">
            Call ID: <span className="text-[#E6EDF3]">{callId}</span>
          </div>
        )}
      </div>

      {/* Main 3-Column Stage Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left & Center: Transcripts (7 cols on lg) */}
        <div className="lg:col-span-7 flex flex-col space-y-3">
          {/* Dual Speaker Indicator Bar */}
          <div className="grid grid-cols-2 gap-3 font-mono text-xs">
            <div className="bg-[#12161C] border border-[#222A35] border-l-2 border-l-[#4FA8FF] p-2.5 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-[#4FA8FF]"></span>
                <span className="font-bold text-white">Recovery Agent</span>
              </div>
              <span className="text-[11px] text-[#4FA8FF]">Apex Finserve (Lender)</span>
            </div>

            <div className="bg-[#12161C] border border-[#222A35] border-l-2 border-l-[#E8944C] p-2.5 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-[#E8944C]"></span>
                <span className="font-bold text-white">Advocate Agent</span>
              </div>
              <span className="text-[11px] text-[#E8944C]">Rahul Sharma (Borrower)</span>
            </div>
          </div>

          {/* Transcript Scroll Window */}
          <div className="bg-[#0B0E11] border border-[#222A35] p-3.5 min-h-[460px] max-h-[560px] overflow-y-auto space-y-3 font-mono text-xs">
            {conversationTurns.length === 0 ? (
              <div className="h-96 flex flex-col items-center justify-center text-[#8B949E] border border-dashed border-[#222A35] p-6 text-center space-y-2">
                <PhoneCall className="w-8 h-8 text-[#4FA8FF] stroke-[1.5]" />
                <p className="text-white font-semibold text-sm">Call Stage Standing By</p>
                <p className="text-xs max-w-sm">
                  Click &quot;Start call&quot; to begin the automated negotiation between the Lender Recovery Agent and Customer Advocate Agent.
                </p>
              </div>
            ) : (
              conversationTurns.map((turn, index) => {
                const isRecovery = turn.speaker === 'recovery';
                return (
                  <div
                    key={turn.id || `turn-${index}`}
                    className={`ledger-row-anim p-3 ${
                      isRecovery ? 'turn-card-recovery' : 'turn-card-advocate'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <div className="flex items-center space-x-1.5 font-bold">
                        <span style={{ color: isRecovery ? '#4FA8FF' : '#E8944C' }}>
                          {isRecovery ? 'RECOVERY AGENT' : 'ADVOCATE AGENT'}
                        </span>
                        <span className="text-[#8B949E] font-normal">Turn #{turn.turn_seq}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-[#8B949E]">
                        {turn.offline && (
                          <span className="text-[10px] text-[#E8944C] border border-[#E8944C]/30 px-1">
                            OFFLINE
                          </span>
                        )}
                        <span>
                          {turn.created_at
                            ? new Date(turn.created_at).toLocaleTimeString('en-US', { hour12: false })
                            : ''}
                        </span>
                      </div>
                    </div>

                    {/* Turn Speech Text */}
                    <p className="text-[#E6EDF3] leading-relaxed text-xs">
                      {turn.text}
                    </p>
                  </div>
                );
              })
            )}
            <div ref={transcriptBottomRef} />
          </div>

          {/* Voice Input / Human Advocate Controls */}
          <div className="bg-[#12161C] border border-[#222A35] p-3 space-y-2 font-mono">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#8B949E] flex items-center gap-1.5">
                <Mic className="w-3.5 h-3.5 text-[#E8944C]" />
                Human Voice Advocate (Web Speech API)
              </span>
              <span className="text-[11px] text-[#8B949E]">
                {isListening ? '🎙️ Listening to microphone...' : 'Ready'}
              </span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleToggleVoiceInput}
                className={`btn-sharp px-3 py-2 text-xs flex items-center gap-1.5 font-semibold ${
                  isListening
                    ? 'bg-[#FF4D4D] text-white animate-pulse'
                    : 'bg-[#E8944C] hover:bg-[#D4833D] text-black'
                }`}
              >
                {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 fill-black" />}
                <span>{isListening ? 'Stop listening' : 'Speak your offer'}</span>
              </button>

              <input
                type="text"
                value={humanInputText}
                onChange={(e) => setHumanInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendHumanTurn();
                }}
                placeholder="Or type counter-offer in ₹ and press enter..."
                className="flex-1 bg-[#0B0E11] border border-[#222A35] px-3 py-1.5 text-xs text-white placeholder-[#8B949E] focus:outline-none focus:border-[#E8944C]"
              />

              <button
                onClick={handleSendHumanTurn}
                disabled={!humanInputText.trim()}
                className="btn-sharp bg-[#161B22] hover:bg-[#222A35] text-white border border-[#222A35] px-3 py-1.5 text-xs disabled:opacity-40"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Decision Ledger (5 cols on lg) */}
        <div className="lg:col-span-5 flex flex-col h-full min-h-[500px]">
          <DecisionLedger supervisorTurns={supervisorTurns} />
        </div>
      </div>

      {/* Policy Drawer Modal */}
      <PolicyDrawer
        isOpen={isPolicyDrawerOpen}
        onClose={() => setIsPolicyDrawerOpen(false)}
        policies={allPolicies}
        groundedSections={groundedPolicies.map((p) => p.section)}
      />

      {/* Eval Modal */}
      <EvalModal
        isOpen={isEvalModalOpen}
        onClose={() => setIsEvalModalOpen(false)}
      />
    </div>
  );
}
