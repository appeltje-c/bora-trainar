// Browser SpeechSynthesis wrapper. Works in Electron's renderer because it's
// Chromium — macOS provides a pt-BR voice (Luciana) by default.

let voicesPromise: Promise<SpeechSynthesisVoice[]> | null = null;

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  if (voicesPromise) return voicesPromise;
  voicesPromise = new Promise((resolve) => {
    const synth = window.speechSynthesis;
    const ready = synth.getVoices();
    if (ready.length > 0) {
      resolve(ready);
      return;
    }
    const handler = () => {
      synth.removeEventListener("voiceschanged", handler);
      resolve(synth.getVoices());
    };
    synth.addEventListener("voiceschanged", handler);
  });
  return voicesPromise;
}

function pickVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  return (
    voices.find((v) => v.lang === "pt-BR") ??
    voices.find((v) => v.lang.toLowerCase().startsWith("pt-br")) ??
    voices.find((v) => v.lang.toLowerCase().startsWith("pt")) ??
    null
  );
}

export async function speak(text: string, opts?: { rate?: number }): Promise<void> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const trimmed = text.trim();
  if (!trimmed) return;

  const voices = await loadVoices();
  const voice = pickVoice(voices);

  const u = new SpeechSynthesisUtterance(trimmed);
  u.lang = "pt-BR";
  u.rate = opts?.rate ?? 0.95;
  if (voice) u.voice = voice;

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

const AUTO_KEY = "pt-trainer:autoSpeak";

export function loadAutoSpeak(): boolean {
  const raw = localStorage.getItem(AUTO_KEY);
  return raw === null ? true : raw === "1";
}

export function saveAutoSpeak(value: boolean): void {
  localStorage.setItem(AUTO_KEY, value ? "1" : "0");
}
