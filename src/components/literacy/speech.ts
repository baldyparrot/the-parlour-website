let speaking = false;

export function speak(text: string, rate = 0.85): Promise<void> {
  return new Promise(resolve => {
    if (!window.speechSynthesis) { resolve(); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = rate;
    utterance.pitch = 1.1;
    utterance.volume = 1;
    utterance.onend = () => { speaking = false; resolve(); };
    utterance.onerror = () => { speaking = false; resolve(); };
    speaking = true;
    window.speechSynthesis.speak(utterance);
  });
}

export function speakWord(word: string) {
  return speak(word, 0.8);
}

export function speakLetter(letter: string, keyword: string) {
  return speak(`${letter}. ${letter} says ${letter}${letter}${letter}. Like ${keyword}. ${letter}.`, 0.8);
}

export function speakInstruction(text: string) {
  return speak(text, 0.9);
}

export function stopSpeaking() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  speaking = false;
}
