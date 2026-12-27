import audioManifestRaw from '../data/audio-manifest.json';

const manifest = audioManifestRaw as Record<string, string>;

export type SpeechRate = 1 | 0.7;

type PlayingListener = (activeId: string | null) => void;

const listeners = new Set<PlayingListener>();
let currentActiveId: string | null = null;
let playbackToken = 0;
let sharedAudio: HTMLAudioElement | null = null;

function notify(id: string | null) {
  currentActiveId = id;
  listeners.forEach((fn) => fn(id));
}

export function subscribeAudioState(fn: PlayingListener): () => void {
  listeners.add(fn);
  fn(currentActiveId);
  return () => {
    listeners.delete(fn);
  };
}

export function normalizeAudioKey(text: string): string {
  return text.replace(/\s+/g, ' ').trim().toLowerCase();
}

function getAudioElement(): HTMLAudioElement {
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.preload = 'auto';
  }
  return sharedAudio;
}

export function stopAudio(): void {
  playbackToken++;
  if (sharedAudio) {
    sharedAudio.pause();
    sharedAudio.onended = null;
    sharedAudio.onerror = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  notify(null);
}

function speakWithWebSpeech(text: string, rate: SpeechRate, token: number): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-GB';
      utterance.rate = rate;
      utterance.pitch = 1.05;

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => /en-GB/i.test(v.lang) && /female|maisie|sonia|libby|serena|kate|google/i.test(v.name)) ||
        voices.find((v) => /en-GB/i.test(v.lang)) ||
        voices.find((v) => /en-US/i.test(v.lang) && /ana|aria|samantha|google/i.test(v.name)) ||
        voices.find((v) => /^en/i.test(v.lang));
      if (preferred) {
        utterance.voice = preferred;
        utterance.lang = preferred.lang;
      }

      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();

      if (token !== playbackToken) {
        resolve();
        return;
      }
      window.speechSynthesis.speak(utterance);
    } catch {
      resolve();
    }
  });
}

function playStaticMp3(filename: string, rate: SpeechRate, token: number): Promise<boolean> {
  return new Promise((resolve) => {
    const audio = getAudioElement();
    const base = import.meta.env.BASE_URL || '/';
    const url = `${base.endsWith('/') ? base : `${base}/`}audio/${filename}`;

    audio.pause();
    audio.src = url;
    audio.currentTime = 0;

    // Preserve natural pitch when slowing to 0.7x
    const anyAudio = audio as HTMLAudioElement & {
      preservesPitch?: boolean;
      mozPreservesPitch?: boolean;
      webkitPreservesPitch?: boolean;
    };
    if ('preservesPitch' in anyAudio) anyAudio.preservesPitch = true;
    if ('mozPreservesPitch' in anyAudio) anyAudio.mozPreservesPitch = true;
    if ('webkitPreservesPitch' in anyAudio) anyAudio.webkitPreservesPitch = true;
    audio.playbackRate = rate;

    let settled = false;
    const done = (ok: boolean) => {
      if (settled) return;
      settled = true;
      audio.onended = null;
      audio.onerror = null;
      resolve(ok);
    };

    audio.onended = () => done(true);
    audio.onerror = () => done(false);

    if (token !== playbackToken) {
      done(true);
      return;
    }

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          // Re-apply playbackRate after play starts (iOS Safari / Zalo WebView quirk)
          audio.playbackRate = rate;
        })
        .catch(() => done(false));
    }
  });
}

export async function playText(
  text: string,
  rate: SpeechRate = 1,
  activeId?: string
): Promise<void> {
  const id = activeId ?? `${text}::${rate}`;
  if (currentActiveId === id) {
    stopAudio();
    return;
  }

  stopAudio();
  const token = ++playbackToken;
  notify(id);

  const key = normalizeAudioKey(text);
  const filename = manifest[key];

  let playedStatic = false;
  if (filename) {
    playedStatic = await playStaticMp3(filename, rate, token);
  }

  if (!playedStatic && token === playbackToken) {
    await speakWithWebSpeech(text, rate, token);
  }

  if (token === playbackToken) {
    notify(null);
  }
}

export async function playSequence(
  texts: string[],
  rate: SpeechRate = 1,
  activeId?: string
): Promise<void> {
  const id = activeId ?? `seq::${texts.join('|')}::${rate}`;
  if (currentActiveId === id) {
    stopAudio();
    return;
  }

  stopAudio();
  const token = ++playbackToken;
  notify(id);

  for (let i = 0; i < texts.length; i++) {
    if (token !== playbackToken) return;
    const text = texts[i];
    const key = normalizeAudioKey(text);
    const filename = manifest[key];

    let playedStatic = false;
    if (filename) {
      playedStatic = await playStaticMp3(filename, rate, token);
    }
    if (!playedStatic && token === playbackToken) {
      await speakWithWebSpeech(text, rate, token);
    }

    if (i < texts.length - 1 && token === playbackToken) {
      await new Promise((r) => setTimeout(r, 320));
    }
  }

  if (token === playbackToken) {
    notify(null);
  }
}

// Gentle Web Audio SFX for the 5-star Mini-Quiz
let sfxCtx: AudioContext | null = null;

function getSfxContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sfxCtx) sfxCtx = new Ctx();
  if (sfxCtx.state === 'suspended') {
    sfxCtx.resume().catch(() => {});
  }
  return sfxCtx;
}

export function playSuccessChime(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.08);
    gain.gain.setValueAtTime(0.001, now + idx * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.08 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.08);
    osc.stop(now + idx * 0.08 + 0.25);
  });
}

export function playTryAgainTone(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.linearRampToValueAtTime(290, now + 0.16);
  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.2);
}

export function playFanfare(): void {
  const ctx = getSfxContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.1);
    gain.gain.setValueAtTime(0.001, now + idx * 0.1);
    gain.gain.exponentialRampToValueAtTime(0.15, now + idx * 0.1 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.1);
    osc.stop(now + idx * 0.1 + 0.38);
  });
}
