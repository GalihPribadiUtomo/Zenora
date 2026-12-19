// Web Speech API for Japanese Pronunciation with ranked voice selection
const PREFERRED_JA_VOICE_PATTERNS = [
  /nanami/i,
  /keita/i,
  /google\s*日本語/i,
  /kyoko/i,
  /otoya/i,
  /haruka/i,
  /ayumi/i,
  /ichiro/i,
  /microsoft/i,
];

let cachedVoices: SpeechSynthesisVoice[] = [];

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  cachedVoices = window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    cachedVoices = window.speechSynthesis.getVoices();
  });
}

export const selectBestJapaneseVoice = (): SpeechSynthesisVoice | null => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const pool = voices.length > 0 ? voices : cachedVoices;
  const jaVoices = pool.filter((v) => v.lang.toLowerCase().startsWith('ja') || v.lang.includes('JP'));
  if (jaVoices.length === 0) return null;

  for (const pattern of PREFERRED_JA_VOICE_PATTERNS) {
    const match = jaVoices.find((v) => pattern.test(v.name));
    if (match) return match;
  }
  return jaVoices[0];
};

const SPEECH_RATE_KEY = 'zenora_speech_rate_v1';
export const SPEECH_RATE_CHANGED_EVENT = 'zenora-speech-rate-changed';

export type SpeechSpeedPreset = 0.75 | 1.0;

export function getSpeechRatePreset(): SpeechSpeedPreset {
  if (typeof window === 'undefined') return 1.0;
  const raw = localStorage.getItem(SPEECH_RATE_KEY);
  return raw === '0.75' ? 0.75 : 1.0;
}

export function setSpeechRatePreset(preset: SpeechSpeedPreset): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SPEECH_RATE_KEY, String(preset));
  window.dispatchEvent(new CustomEvent(SPEECH_RATE_CHANGED_EVENT, { detail: preset }));
}

export const speakJapanese = (text: string) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    console.warn('Speech synthesis not supported');
    return;
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  // Strip tildes and leading/trailing dashes
  const cleanText = text.replace(/^[～~]/, '').replace(/[～~]$/, '').trim();
  if (!cleanText) return;

  const preset = getSpeechRatePreset();
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.lang = 'ja-JP';
  utterance.rate = preset === 0.75 ? 0.68 : 0.9; // 0.75x slow learner mode vs 1.0x standard learner mode
  utterance.pitch = 1.0;

  const jaVoice = selectBestJapaneseVoice();
  if (jaVoice) {
    utterance.voice = jaVoice;
  }

  window.speechSynthesis.speak(utterance);
};

// Web Audio API Sound Effects Synthesizer (No external mp3 assets needed)
class SoundFx {
  private ctx: AudioContext | null = null;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playClick() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.06);
    } catch {
      // Ignore audio error
    }
  }

  playCorrect() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc1.type = 'triangle';
      osc2.type = 'sine';

      // Pleasant chord E5 -> A5
      osc1.frequency.setValueAtTime(659.25, now);
      osc1.frequency.setValueAtTime(880, now + 0.1);

      osc2.frequency.setValueAtTime(1318.5, now);
      osc2.frequency.setValueAtTime(1760, now + 0.1);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.46);
      osc2.stop(now + 0.46);
    } catch {
      // Ignore audio error
    }
  }

  playIncorrect() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.linearRampToValueAtTime(180, now + 0.25);

      gain.gain.setValueAtTime(0.1, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.26);
    } catch {
      // Ignore audio error
    }
  }

  playFanfare() {
    try {
      this.initCtx();
      if (!this.ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const now = this.ctx.currentTime + idx * 0.1;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
      });
    } catch {
      // Ignore audio error
    }
  }

  // Official JLPT Broadcast Chime Tone (チャイム音 F4 - A4 - G4 - C4)
  playJlptChime(onDone?: () => void) {
    try {
      this.initCtx();
      if (!this.ctx) {
        if (onDone) onDone();
        return;
      }
      const notes = [
        { freq: 349.23, delay: 0 },    // F4
        { freq: 440.00, delay: 0.5 },  // A4
        { freq: 392.00, delay: 1.0 },  // G4
        { freq: 261.63, delay: 1.5 },  // C4
      ];
      notes.forEach(({ freq, delay }) => {
        if (!this.ctx) return;
        const now = this.ctx.currentTime + delay;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.8);
      });

      if (onDone) {
        setTimeout(onDone, 2200);
      }
    } catch {
      if (onDone) onDone();
    }
  }
}

export const sound = new SoundFx();
