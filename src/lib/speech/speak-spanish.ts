export function canSpeakSpanish(): boolean {
  return speechSynthesis.getVoices().some((voice) => voice.lang.toLowerCase().startsWith("es"));
}

export function speakSpanish(text: string): void {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "es-ES";
  speechSynthesis.speak(utterance);
}
