export function speak(text) {
  if (!('speechSynthesis' in window) || !text) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.9;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function playAudioOrSpeak(audioUrl, fallbackText) {
  if (audioUrl) {
    const audio = new Audio(audioUrl);
    audio.play().catch(() => speak(fallbackText));
    return true;
  }
  return speak(fallbackText);
}
