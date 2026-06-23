import { useState, useEffect, useRef } from "react";
import { Play, Pause, SkipBack, SkipForward, Upload, Volume2 } from "lucide-react";
import { readExcelFile } from "../utils/excelReader";
import { fetchWordData } from "../utils/dictionary";
import { speakWord, stopSpeaking, loadVoices } from "../utils/tts";

export default function RadioPlayer() {
  const [playlist, setPlaylist] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentWord, setCurrentWord] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const autoPlayRef = useRef(false);

  useEffect(() => {
    loadVoices();
  }, []);

  useEffect(() => {
    if (playlist.length > 0 && autoPlayRef.current) {
      playCurrent(playlist[currentIndex]);
    }
  }, [currentIndex, playlist]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsLoading(true);
    try {
      const words = await readExcelFile(file);
      setPlaylist(words);
      setCurrentIndex(0);
      setCurrentWord(null);
      alert(`成功导入 ${words.length} 个单词`);
    } catch (err) {
      alert("Excel解析失败，请检查格式");
    }
    setIsLoading(false);
  };

  const playCurrent = async (item) => {
    if (!item) return;
    setIsLoading(true);
    stopSpeaking();
    
    const data = await fetchWordData(item.word);
    setCurrentWord(data);
    setIsPlaying(true);
    setIsLoading(false);
    
    speakWord(data.word, () => {
      if (data.meaning) {
        setTimeout(() => {
          speakWord(data.meaning, () => {
            if (autoPlayRef.current && currentIndex < playlist.length - 1) {
              setCurrentIndex(prev => prev + 1);
            } else {
              setIsPlaying(false);
            }
          });
        }, 800);
      } else {
        setIsPlaying(false);
      }
    });
  };

  const togglePlay = () => {
    if (isPlaying) {
      stopSpeaking();
      setIsPlaying(false);
      autoPlayRef.current = false;
    } else {
      if (playlist.length === 0) return;
      autoPlayRef.current = true;
      playCurrent(playlist[currentIndex]);
    }
  };

  const next = () => {
    if (currentIndex < playlist.length - 1) {
      autoPlayRef.current = true;
      setCurrentIndex(prev => prev + 1);
    }
  };

  const prev = () => {
    if (currentIndex > 0) {
      autoPlayRef.current = true;
      setCurrentIndex(prev => prev - 1);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 w-full">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-radio-accent mb-2">📻 Oxford Word Radio</h1>
        <p className="text-slate-400">AI 英语单词电台 · 英音版</p>
      </div>

      <div className="mb-8 flex justify-center">
        <label className="flex items-center gap-2 px-4 py-2 bg-radio-700 hover:bg-radio-600 rounded-lg cursor-pointer transition">
          <Upload size={18} />
          <span>导入 Excel 单词表</span>
          <input type="file" accept=".xlsx,.xls" onChange={handleFileUpload} className="hidden" />
        </label>
      </div>

      <div className="relative flex justify-center mb-8">
        <div className={`w-64 h-64 rounded-full bg-black border-8 border-radio-700 shadow-2xl flex items-center justify-center ${isPlaying ? "animate-spin" : ""}`} style={{ animationDuration: '3s' }}>
          <div className="w-24 h-24 rounded-full bg-radio-accent flex items-center justify-center">
            <Volume2 size={32} className="text-black" />
          </div>
          <div className="absolute inset-4 rounded-full border border-slate-800 opacity-30"></div>
          <div className="absolute inset-8 rounded-full border border-slate-800 opacity-30"></div>
        </div>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full">
            <div className="w-8 h-8 border-4 border-radio-accent border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </div>

      <div className="text-center mb-8 min-h-[120px]">
        {currentWord ? (
          <>
            <h2 className="text-5xl font-bold mb-3 tracking-wide">{currentWord.word}</h2>
            {currentWord.phonetic && (
              <p className="text-2xl text-radio-accent font-mono mb-2">{currentWord.phonetic}</p>
            )}
            {currentWord.meaning && (
              <p className="text-slate-300 text-lg">{currentWord.meaning}</p>
            )}
          </>
        ) : (
          <p className="text-slate-500 text-xl mt-8">请上传 Excel 开始收听</p>
        )}
      </div>

      <div className="flex justify-center items-center gap-6 mb-8">
        <button onClick={prev} disabled={currentIndex === 0} className="p-3 rounded-full bg-radio-700 hover:bg-radio-600 disabled:opacity-30 transition">
          <SkipBack size={24} />
        </button>
        <button onClick={togglePlay} className="p-5 rounded-full bg-radio-accent hover:bg-amber-500 text-black shadow-lg transform hover:scale-105 transition">
          {isPlaying ? <Pause size={32} /> : <Play size={32} />}
        </button>
        <button onClick={next} disabled={currentIndex >= playlist.length - 1} className="p-3 rounded-full bg-radio-700 hover:bg-radio-600 disabled:opacity-30 transition">
          <SkipForward size={24} />
        </button>
      </div>

      <div className="bg-radio-800 rounded-xl p-4 max-h-48 overflow-y-auto">
        <div className="flex justify-between text-sm text-slate-400 mb-2">
          <span>节目单 ({playlist.length} 词)</span>
          <span>当前: {currentIndex + 1} / {playlist.length}</span>
        </div>
        <div className="space-y-1">
          {playlist.map((item, idx) => (
            <div 
              key={idx}
              onClick={() => { autoPlayRef.current = false; setCurrentIndex(idx); playCurrent(item); }}
              className={`flex justify-between px-3 py-2 rounded cursor-pointer text-sm ${
                idx === currentIndex ? "bg-radio-accent/20 text-radio-accent" : "hover:bg-radio-700"
              }`}
            >
              <span>{idx + 1}. {item.word}</span>
              {item.unit && <span className="text-slate-500">Unit {item.unit}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}