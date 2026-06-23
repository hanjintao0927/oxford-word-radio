import axios from "axios";

const cache = new Map();

export const fetchWordData = async (word) => {
  if (cache.has(word)) return cache.get(word);
  
  try {
    const { data } = await axios.get(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`
    );
    const entry = data[0];
    
    let phonetic = "";
    let audioUrl = "";
    
    if (entry.phonetic) {
      phonetic = entry.phonetic;
    }
    
    const ukPhonetic = entry.phonetics?.find(
      p => p.audio?.includes("-uk-") || p.audio?.includes("uk")
    );
    if (ukPhonetic) {
      phonetic = ukPhonetic.text || phonetic;
      audioUrl = ukPhonetic.audio;
    }
    
    if (!phonetic) {
      const first = entry.phonetics?.find(p => p.text);
      if (first) phonetic = first.text;
    }
    
    const meaning = entry.meanings?.[0]?.definitions?.[0]?.definition || "";
    
    const result = { word, phonetic, meaning, audioUrl };
    cache.set(word, result);
    return result;
  } catch (err) {
    console.warn(`未找到 ${word} 的音标`, err);
    return { word, phonetic: "", meaning: "", audioUrl: "" };
  }
};