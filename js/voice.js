// Speech output and voice input, using the browser's built-in speech support.
export const canSpeak = () => 'speechSynthesis' in window;

export function speak(text, lang = 'en-IN') {
  if (!canSpeak()) return false;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.9;
  speechSynthesis.speak(utterance);
  return true;
}

const Recognition = () => window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = () => !!Recognition();

export function listenOnce(onResult, lang = 'en-IN') {
  const R = Recognition();
  if (!R) return false;
  const recognizer = new R();
  recognizer.lang = lang;
  recognizer.interimResults = false;
  recognizer.onresult = (event) => onResult(event.results[0][0].transcript);
  recognizer.start();
  return true;
}

// Pulls the first number out of speech, e.g. "2.5 litres" -> 2.5
export function parseNumber(text) {
  const match = String(text).replace(/,/g, '.').match(/\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
}
