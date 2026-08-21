import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const VoiceContext = createContext(null);

export function VoiceProvider({ children }) {
  // Speech Recognition State (STT)
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [sttSupported, setSttSupported] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0); // 0 to 100 for live voice orb reaction

  // Speech Synthesis State (TTS)
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [speechPitch, setSpeechPitch] = useState(1.0);
  const [language, setLanguage] = useState('en-IN'); // en-IN, en-US, hi-IN

  // Refs for Web Speech & Web Audio
  const recognitionRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const micStreamRef = useRef(null);
  const animFrameRef = useRef(null);

  // Initialize Speech Capabilities
  useEffect(() => {
    // 1. Check Speech Recognition Support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSttSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language;

      recognition.onresult = (event) => {
        let currentInterim = '';
        let finalTrans = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const trans = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTrans += trans + ' ';
          } else {
            currentInterim += trans;
          }
        }

        if (finalTrans) {
          setTranscript((prev) => (prev ? `${prev.trim()} ${finalTrans.trim()}` : finalTrans.trim()));
        }
        setInterimTranscript(currentInterim);
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition event error:', event.error);
        if (event.error !== 'no-speech') {
          setIsListening(false);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        stopAudioAnalysis();
      };

      recognitionRef.current = recognition;
    }

    // 2. Check Speech Synthesis Support
    if ('speechSynthesis' in window) {
      setTtsSupported(true);
      const updateVoices = () => {
        const available = window.speechSynthesis.getVoices();
        setVoices(available);
        // Default to a clear English/Indian or Natural voice if available
        const defaultV = available.find(v => v.lang.includes('IN') || v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha') || v.name.includes('David')) || available[0];
        setSelectedVoice(defaultV);
      };

      updateVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = updateVoices;
      }
    }

    return () => {
      stopAudioAnalysis();
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, [language]);

  // Audio Visualizer Setup for Mic Input
  const startAudioAnalysis = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;

      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateLevel = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const avg = sum / dataArray.length;
        setAudioLevel(Math.min(100, Math.round(avg * 1.5)));
        animFrameRef.current = requestAnimationFrame(updateLevel);
      };

      updateLevel();
    } catch (e) {
      console.warn('Could not start audio visualizer:', e);
      // Fallback simulated pulsation
      const interval = setInterval(() => {
        setAudioLevel(Math.floor(Math.random() * 60) + 20);
      }, 150);
      animFrameRef.current = interval;
    }
  };

  const stopAudioAnalysis = () => {
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(t => t.stop());
      micStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (animFrameRef.current) {
      if (typeof animFrameRef.current === 'number') {
        cancelAnimationFrame(animFrameRef.current);
      } else {
        clearInterval(animFrameRef.current);
      }
      animFrameRef.current = null;
    }
    setAudioLevel(0);
  };

  // Start Speech Recognition
  const startListening = () => {
    if (!sttSupported) {
      alert('Speech Recognition is not supported by your browser. You can type your goal in the text box!');
      return;
    }
    try {
      if (recognitionRef.current) {
        recognitionRef.current.start();
        setIsListening(true);
        startAudioAnalysis();
      }
    } catch (err) {
      console.warn('Recognition start issue:', err);
    }
  };

  // Stop Speech Recognition
  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setIsListening(false);
    stopAudioAnalysis();
  };

  // Clear Transcripts
  const resetTranscript = () => {
    setTranscript('');
    setInterimTranscript('');
  };

  // Speak AI Coach Feedback using Speech Synthesis
  const speak = (text) => {
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    setIsSpeaking(false);

    if (!text || !text.trim()) return;

    const utterance = new SpeechSynthesisUtterance(text);
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.rate = speechRate;
    utterance.pitch = speechPitch;
    utterance.lang = language;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  return (
    <VoiceContext.Provider value={{
      isListening,
      transcript,
      interimTranscript,
      setTranscript,
      sttSupported,
      audioLevel,
      startListening,
      stopListening,
      resetTranscript,
      isSpeaking,
      ttsSupported,
      voices,
      selectedVoice,
      setSelectedVoice,
      speechRate,
      setSpeechRate,
      speechPitch,
      setSpeechPitch,
      language,
      setLanguage,
      speak,
      stopSpeaking
    }}>
      {children}
    </VoiceContext.Provider>
  );
}

export function useVoice() {
  const context = useContext(VoiceContext);
  if (!context) {
    throw new Error('useVoice must be used within a VoiceProvider');
  }
  return context;
}
