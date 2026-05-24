import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Mic, MicOff, Sparkles, Volume2 } from 'lucide-react';
import { ChatMessage, Product } from '../types';
import { chatWithAssistant } from '../services/geminiService';

interface ChatbotProps {
  products: Product[];
}

export const Chatbot: React.FC<ChatbotProps> = ({ products }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<ChatMessage[]>([
    { role: 'model', text: 'Namaste! I am BACK BONE AI. How can I help you today? \nನಮಸ್ತೆ! ನಾನು ಬ್ಯಾಕ್ ಬೋನ್ AI. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು? \nनमस्ते! मैं बैक बोन एआई हूं। मैं आज आपकी कैसे मदद कर सकता हूं?' }
  ]);
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState<'English' | 'Kannada' | 'Hindi'>('English');
  const [isListening, setIsListening] = useState(false);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, isOpen]);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      
      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => setIsListening(false);
      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const handleSend = async () => {
    const textToSend = input.trim();
    if (!textToSend || loading) return;

    const userMessage: ChatMessage = { role: 'user', text: textToSend };
    setHistory(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    const response = await chatWithAssistant(textToSend, history, products, language);
    setHistory(prev => [...prev, { role: 'model', text: response }]);
    setLoading(false);
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (!recognitionRef.current) {
        alert("Speech recognition is not supported in your browser.");
        return;
      }
      const langCodes = { 'English': 'en-IN', 'Kannada': 'kn-IN', 'Hindi': 'hi-IN' };
      recognitionRef.current.lang = langCodes[language];
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const speakText = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const langCodes = { 'English': 'en-IN', 'Kannada': 'kn-IN', 'Hindi': 'hi-IN' };
    utterance.lang = langCodes[language];
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-500 text-white p-5 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all group animate-bounce ring-8 ring-emerald-500/10"
          title="Chat with BACK BONE AI"
        >
          <MessageCircle size={28} className="group-hover:rotate-12 transition-transform" />
        </button>
      )}

      {isOpen && (
        <div className="glass-card w-[380px] h-[550px] rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden border border-white/60 animate-in slide-in-from-bottom-10 duration-300">
          {/* Header */}
          <div className="bg-emerald-950 p-5 text-white flex justify-between items-center shrink-0 border-b border-emerald-900/10">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-500/20 p-2 rounded-xl border border-emerald-500/30">
                <Sparkles className="text-emerald-400 animate-pulse" size={18} />
              </div>
              <div>
                <h3 className="font-extrabold text-xs uppercase tracking-wider">BACK BONE AI</h3>
                <p className="text-[8px] font-black uppercase text-emerald-400 tracking-widest leading-none mt-1">Live Market Assistant</p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)} 
              className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/10"
            >
              <X size={16} />
            </button>
          </div>

          {/* Languages Selector */}
          <div className="bg-white/50 p-2 flex gap-1 border-b border-gray-100/50 shrink-0">
            {(['English', 'Kannada', 'Hindi'] as const).map(l => (
              <button 
                key={l} 
                onClick={() => setLanguage(l)}
                className={`flex-1 py-2 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all border ${language === l ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 border-emerald-600 text-white shadow-sm' : 'bg-white/30 border-white/40 text-emerald-950/60 hover:text-emerald-950'}`}
              >
                {l}
              </button>
            ))}
          </div>

          {/* Message History */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4 bg-emerald-50/10">
            {history.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
                <div className={`max-w-[85%] p-4 rounded-3xl text-xs leading-relaxed relative group ${
                  msg.role === 'user' 
                  ? 'bg-gradient-to-br from-emerald-600 to-emerald-700 text-white rounded-tr-none font-semibold shadow-sm' 
                  : 'bg-white border border-gray-100 text-slate-800 rounded-tl-none font-semibold shadow-sm'
                }`}>
                  <p>{msg.text}</p>
                  {msg.role === 'model' && (
                    <button 
                      onClick={() => speakText(msg.text)} 
                      className="absolute -right-8 bottom-1 p-1.5 bg-white border border-gray-100 text-emerald-600 hover:text-emerald-700 rounded-full hover:scale-110 transition-all opacity-0 group-hover:opacity-100 shadow-sm"
                      title="Listen"
                    >
                      <Volume2 size={12} />
                    </button>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-100 p-4 rounded-3xl rounded-tl-none shadow-sm flex gap-1.5 items-center">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-100"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            )}
          </div>

          {/* Input Panel */}
          <div className="p-5 bg-white shrink-0 border-t border-gray-100/50">
            <div className="flex gap-2 items-center bg-gray-50/80 p-2.5 rounded-2xl border border-gray-100 focus-within:ring-2 focus-within:ring-emerald-500/20 focus-within:border-emerald-500 focus-within:bg-white transition-all">
              <button 
                onClick={toggleListening}
                className={`p-3 rounded-xl transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-white border border-gray-100 text-emerald-600 shadow-sm hover:scale-105'}`}
              >
                {isListening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              <input 
                type="text" 
                value={input} 
                onChange={e => setInput(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && handleSend()}
                placeholder={isListening ? "Listening..." : "Ask prices, help..."}
                className="flex-1 bg-transparent border-none text-xs font-semibold p-2 outline-none text-slate-800 placeholder:text-gray-400"
              />
              <button 
                onClick={handleSend} 
                disabled={loading || !input.trim()}
                className="p-3 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white rounded-xl shadow-md disabled:opacity-50 active:scale-95 transition-all shrink-0"
              >
                <Send size={18} />
              </button>
            </div>
            <p className="text-[8px] text-gray-400 mt-3 font-extrabold uppercase text-center tracking-widest leading-none">Voice support for English, ಕನ್ನಡ, and हिंदी</p>
          </div>
        </div>
      )}
    </div>
  );
};
