// Pembaca teks Bahasa Inggris bawaan browser (Web Speech API) — tanpa file audio tambahan.

export function canSpeak() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeaking() {
  if (!canSpeak()) return;
  window.speechSynthesis.cancel();
}

export function speakEnglish(text) {
  if (!canSpeak() || !text) return false;
  window.speechSynthesis.cancel();
  const cleanText = String(text).replace(/\n+/g, ". ").trim();
  const utter = new SpeechSynthesisUtterance(cleanText);
  utter.lang = "en-US";
  utter.rate = 0.88; // Sedikit lebih pelan agar mudah diikuti siswa SD
  utter.pitch = 1.0;
  window.speechSynthesis.speak(utter);
  return true;
}
