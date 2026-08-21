/**
 * Web Speech API Voice Controller for Do Vakil
 * Handles SpeechSynthesis (TTS) with role-specific pitch/rate and SpeechRecognition (STT) for human voice input.
 */

export class VoiceManager {
  private isMuted: boolean = false;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private recognition: any = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      // Pre-warm voices
      window.speechSynthesis.getVoices();
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  /**
   * Speak turn text with distinct pitch and rate per agent role
   */
  public speak(text: string, role: 'recovery' | 'advocate' | 'supervisor') {
    if (this.isMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    // Cancel ongoing speech to prevent queue build-up
    window.speechSynthesis.cancel();

    // Clean text of bracket tags like [Offline Mode] for smoother audio
    const cleanText = text.replace(/\[.*?\]/g, '').trim();
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);

    // Agent Voice Profiles
    if (role === 'recovery') {
      utterance.pitch = 0.92;   // Formal, lower pitch
      utterance.rate = 1.05;    // Measured pace
    } else if (role === 'advocate') {
      utterance.pitch = 1.18;   // Higher, conversational pitch
      utterance.rate = 1.0;     // Natural speed
    } else if (role === 'supervisor') {
      utterance.pitch = 1.0;
      utterance.rate = 1.15;
    }

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      // Prefer English voice
      const enVoices = voices.filter(v => v.lang.startsWith('en'));
      if (role === 'recovery' && enVoices.length > 0) {
        utterance.voice = enVoices[0];
      } else if (role === 'advocate' && enVoices.length > 1) {
        utterance.voice = enVoices[1];
      }
    }

    this.currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }

  /**
   * Feature-detect and start browser speech recognition (STT) for human advocate
   */
  public startSpeechRecognition({
    onResult,
    onError,
    onEnd
  }: {
    onResult: (transcript: string) => void;
    onError: (err: any) => void;
    onEnd: () => void;
  }): boolean {
    if (typeof window === 'undefined') return false;

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      return false;
    }

    try {
      if (this.recognition) {
        this.recognition.abort();
      }

      this.recognition = new SpeechRec();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-IN';

      this.recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          onResult(finalTranscript);
        }
      };

      this.recognition.onerror = (event: any) => {
        console.warn('[Voice STT] Recognition error:', event.error);
        onError(event.error);
      };

      this.recognition.onend = () => {
        onEnd();
      };

      this.recognition.start();
      return true;
    } catch (err) {
      console.warn('[Voice STT] Start failed:', err);
      onError(err);
      return false;
    }
  }

  public stopSpeechRecognition() {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {}
    }
  }
}

export const voiceManager = new VoiceManager();
