let voices = [];

export const loadVoices = () => {
  return new Promise((resolve) => {
    voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      resolve(voices);
      return;
    }
    window.speechSynthesis.onvoiceschanged = () => {
      voices = window.speechSynthesis.getVoices();
      resolve(voices);
    };
  });
};

export const getBritishVoice = () => {
  const britishVoices = voices.filter(v => v.lang === "en-GB" || v.lang.startsWith("en-GB"));
  if (britishVoices.length > 0) return britishVoices[0];
  
  const ukNamed = voices.find(v => 
    v.name.includes("UK") || 
    v.name.includes("British") ||
    v.name.includes("Libby") ||
    v.name.includes("Sonia")
  );
  return ukNamed || voices.find(v => v.lang.startsWith("en")) || voices[0];
};

export const speakWord = (text, onEnd) => {
  if (!window.speechSynthesis) {
    alert("您的浏览器不支持语音合成");
    return;
  }
  
  window.speechSynthesis.cancel();
  
  const utterance = new SpeechSynthesisUtterance(text);
  const voice = getBritishVoice();
  if (voice) utterance.voice = voice;
  utterance.lang = "en-GB";
  utterance.rate = 0.8;
  utterance.pitch = 1;
  
  if (onEnd) utterance.onend = onEnd;
  window.speechSynthesis.speak(utterance);
};

export const stopSpeaking = () => {
  window.speechSynthesis.cancel();
};