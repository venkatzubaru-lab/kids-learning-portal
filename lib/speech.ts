const preferredFemaleVoiceNames = [
  "Samantha",
  "Karen",
  "Moira",
  "Tessa",
  "Serena",
  "Victoria",
  "Google UK English Female",
  "Google US English",
  "Microsoft Zira",
  "Microsoft Aria",
  "Female"
];

let cachedVoices: SpeechSynthesisVoice[] = [];

const getSpeechSynthesis = () => {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }

  return window.speechSynthesis;
};

const refreshVoices = () => {
  const synthesis = getSpeechSynthesis();
  cachedVoices = synthesis?.getVoices() ?? [];
  return cachedVoices;
};

export const initializeSpeechVoices = () => {
  const synthesis = getSpeechSynthesis();
  if (!synthesis) {
    return () => {};
  }

  refreshVoices();

  const handleVoicesChanged = () => {
    refreshVoices();
  };

  synthesis.addEventListener("voiceschanged", handleVoicesChanged);

  return () => {
    synthesis.removeEventListener("voiceschanged", handleVoicesChanged);
  };
};

export const getPreferredFemaleVoice = () => {
  if (typeof window === "undefined") {
    return null;
  }

  const voices = cachedVoices.length ? cachedVoices : refreshVoices();

  return (
    voices.find((voice) =>
      preferredFemaleVoiceNames.some((name) => voice.name.toLowerCase().includes(name.toLowerCase()))
    ) ||
    voices.find((voice) => voice.lang.toLowerCase().startsWith("en")) ||
    null
  );
};

export const stopSpeaking = () => {
  getSpeechSynthesis()?.cancel();
};

const createUtterance = (text: string) => {
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = getPreferredFemaleVoice();

  if (voice) {
    utterance.voice = voice;
  }

  utterance.lang = voice?.lang ?? "en-US";
  utterance.rate = 0.9;
  utterance.pitch = 1.08;
  utterance.volume = 1;

  return utterance;
};

export const speakText = (text: string) => {
  const synthesis = getSpeechSynthesis();
  const trimmedText = text.trim();

  if (!synthesis || !trimmedText || typeof SpeechSynthesisUtterance === "undefined") {
    return;
  }

  synthesis.cancel();

  synthesis.speak(createUtterance(trimmedText));
};

export const speakTextAndWait = (text: string) =>
  new Promise<void>((resolve) => {
    const synthesis = getSpeechSynthesis();
    const trimmedText = text.trim();

    if (!synthesis || !trimmedText || typeof SpeechSynthesisUtterance === "undefined") {
      resolve();
      return;
    }

    const utterance = createUtterance(trimmedText);
    let finished = false;

    const finish = () => {
      if (finished) {
        return;
      }

      finished = true;
      resolve();
    };

    utterance.onend = finish;
    utterance.onerror = finish;

    synthesis.cancel();
    synthesis.speak(utterance);
  });
