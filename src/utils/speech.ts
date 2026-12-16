let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playFeedbackTone(kind: 'correct' | 'wrong' | 'levelup' | 'click', enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playNote = (freq: number, startOffset: number, dur: number, type: OscillatorType = 'sine', gainVal = 0.12) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + startOffset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + dur + 0.02);
  };

  if (kind === 'correct') {
    playNote(523.25, 0, 0.14, 'triangle', 0.14); // C5
    playNote(659.25, 0.09, 0.18, 'triangle', 0.14); // E5
    playNote(783.99, 0.18, 0.24, 'triangle', 0.15); // G5
  } else if (kind === 'wrong') {
    playNote(310, 0, 0.14, 'sine', 0.1);
    playNote(250, 0.11, 0.2, 'sine', 0.09);
  } else if (kind === 'levelup') {
    playNote(523.25, 0, 0.12, 'triangle', 0.15);
    playNote(659.25, 0.1, 0.12, 'triangle', 0.15);
    playNote(783.99, 0.2, 0.14, 'triangle', 0.15);
    playNote(1046.5, 0.32, 0.35, 'triangle', 0.18);
  } else {
    playNote(440, 0, 0.05, 'sine', 0.05);
  }
}

export function speakTurkish(text: string, enabled: boolean) {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'tr-TR';
    utter.rate = 0.96;
    utter.pitch = 1.05;

    const voices = window.speechSynthesis.getVoices();
    const trVoice = voices.find((v) => v.lang.toLowerCase().startsWith('tr'));
    if (trVoice) utter.voice = trVoice;

    window.speechSynthesis.speak(utter);
  } catch {
    // Speech API unavailable
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}
