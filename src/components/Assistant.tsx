import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, UserStats } from '../types';
import { ArrowLeft, Send, Sparkles, AlertCircle } from 'lucide-react';

interface AssistantProps {
  onBack: () => void;
  stats?: UserStats;
  darkMode?: boolean;
}

export default function Assistant({ onBack, stats, darkMode }: AssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize personalized greeting
  useEffect(() => {
    const studentName = stats?.userName || 'Réthice';
    setMessages([
      {
        id: 'welcome',
        sender: 'bot',
        text: `Bonjour ${studentName} ! 🎓 Je suis ton tuteur d'apprentissage virtuel. Pose-moi n'importe quelle question sur tes cours ou exercices (Maths, Sciences, Français, HG, Anglais) ! Je suis impatient de t'aider à progresser.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [stats]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (textToSend?: string) => {
    const queryText = (textToSend || inputValue).trim();
    if (!queryText) return;

    const userMsg: ChatMessage = {
      id: "user_" + Date.now(),
      sender: 'user',
      text: queryText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) {
      setInputValue('');
    }
    setIsTyping(true);

    try {
      // Build a rolling context of preceding interactions
      const chatHistory = messages.map(m => ({
        sender: m.sender,
        text: m.text
      }));

      // Real secure proxy POST api route call
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: queryText,
          history: chatHistory,
          userName: stats?.userName || 'Réthice',
          userGrade: stats?.userGrade || 'Terminale'
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }

      const data = await response.json();

      const botMsg: ChatMessage = {
        id: "bot_" + Date.now(),
        sender: 'bot',
        text: data.text || "Désolé, je rencontre une difficulté technique pour générer cette réponse.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);

    } catch (err: any) {
      console.error("Chat communication failure: ", err);
      const botMsg: ChatMessage = {
        id: "bot_" + Date.now(),
        sender: 'bot',
        text: `⚠️ Désolé, une erreur s'est produite lors de la connexion au serveur d'intelligence artificielle : ${err.message || 'Mise hors ligne temporaire'}.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSuggestedClick = (question: string) => {
    handleSend(question);
  };

  // Safe markdown string format compiler for lists, italics, line breaks and bold tags
  const renderMessageContent = (plainText: string) => {
    const paragraphs = plainText.split('\n\n');
    return (
      <div className="space-y-2.5">
        {paragraphs.map((p, pIdx) => {
          const trimmed = p.trim();
          if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
            const lines = trimmed.split('\n');
            return (
              <ul key={pIdx} className="list-disc pl-4 space-y-1 text-xs my-1 font-medium text-inherit">
                {lines.map((line, lIdx) => {
                  const content = line.replace(/^[-*]\s+/, '');
                  return <li key={lIdx}>{parseSpanMarkdown(content)}</li>;
                })}
              </ul>
            );
          }
          return (
            <p key={pIdx} className="leading-relaxed">
              {trimmed.split('\n').map((line, lIdx) => (
                <span key={lIdx} className="block mt-0.5">
                  {parseSpanMarkdown(line)}
                </span>
              ))}
            </p>
          );
        })}
      </div>
    );
  };

  const parseSpanMarkdown = (sourceText: string) => {
    const tokens = sourceText.split(/(\*\*.*?\*\*|`.*?`)/g);
    return tokens.map((tok, tokIdx) => {
      if (tok.startsWith('**') && tok.endsWith('**')) {
        return (
          <strong key={tokIdx} className="font-extrabold text-slate-900 dark:text-white">
            {tok.slice(2, -2)}
          </strong>
        );
      }
      if (tok.startsWith('`') && tok.endsWith('`')) {
        return (
          <code key={tokIdx} className="font-mono text-[10px] bg-[#fff4e0] dark:bg-slate-800 text-amber-700 dark:text-amber-300 px-1 py-0.5 rounded">
            {tok.slice(1, -1)}
          </code>
        );
      }
      return tok;
    });
  };

  return (
    <div className={`flex flex-col h-full transition-colors duration-200 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#f8fafc] text-slate-800'}`}>
      
      {/* Header */}
      <div className={`px-4 py-4 flex items-center justify-between shadow-md transition-colors ${
        darkMode ? 'bg-slate-900 border-b border-slate-800 text-white' : 'bg-[#f59e0b] text-white'
      }`}>
        <div className="flex items-center gap-2">
          <button id="chatbot-back" onClick={onBack} className="text-lg p-1 hover:bg-white/10 rounded-lg transition-all cursor-pointer">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-5 h-5 text-amber-100 animate-pulse" />
            <span className="text-base font-bold">Assistant Smart Tutor</span>
          </div>
        </div>
        <span className={`text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full ${
          darkMode ? 'bg-slate-800 text-amber-400 border border-slate-700/50' : 'bg-amber-800/40 text-amber-100'
        }`}>
          En ligne
        </span>
      </div>

      {/* Messages area */}
      <div className="flex-1 p-4 overflow-y-auto no-scrollbar space-y-3" ref={scrollRef}>
        {messages.map(msg => (
          <div 
            key={msg.id}
            className={`flex flex-col max-w-[85%] ${
              msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
            }`}
          >
            <div className={`p-3.5 rounded-2xl text-xs shadow-sm ${
              msg.sender === 'user'
                ? 'bg-amber-500 text-white rounded-tr-none font-medium'
                : darkMode 
                  ? 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none' 
                  : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none'
            }`}>
              {msg.sender === 'bot' ? renderMessageContent(msg.text) : msg.text}
            </div>
            <span className="text-[9px] text-slate-400 mt-1 px-1 font-mono tracking-wider">{msg.timestamp}</span>
          </div>
        ))}

        {isTyping && (
          <div className="flex flex-col items-start mr-auto max-w-[80%]">
            <div className={`p-3.5 rounded-2xl rounded-tl-none text-xs flex items-center gap-2.5 shadow-sm border ${
              darkMode ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-white border-slate-100 text-slate-500'
            }`}>
              <span className="flex gap-1 items-center">
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </span>
              <span className="font-semibold italic text-[11px] text-amber-500">Tuteur IA réfléchit...</span>
            </div>
          </div>
        )}
      </div>

      {/* Suggestion tags */}
      {messages.length <= 1 && !isTyping && (
        <div className={`px-4 py-3 border-t flex flex-col gap-1.5 transition-colors ${
          darkMode ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-100'
        }`}>
          <p className="text-[10px] font-extrabold text-slate-400 uppercase flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
            <span>Questions suggérées pour réviser</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: "📖 Qu'est-ce qu'un oxymore ?", q: "Peux-tu m'expliquer clairement ce qu'est un oxymore avec des exemples simples en français ?" },
              { label: "📐 Dériver f(x) = ln(3x)", q: "Comment dérive-t-on la fonction mathématique f(x) = ln(3x) ? Peux-tu me montrer les étapes prêtes pour mon contrôle ?" },
              { label: "🌍 La Guerre Froide", q: "Explique-moi les causes majeures et grandes étapes de la Guerre Froide pour le brevet/bac d'Histoire." },
            ].map((suggest, sIdx) => (
              <button 
                key={sIdx}
                onClick={() => handleSuggestedClick(suggest.q)}
                className={`text-[10px] font-bold px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                  darkMode 
                    ? 'bg-slate-900 text-amber-300 border-slate-800 hover:bg-slate-800' 
                    : 'bg-amber-50 text-[#b45309] border-amber-200/40 hover:bg-amber-100'
                }`}
              >
                {suggest.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input controls */}
      <div className={`p-4 border-t flex gap-2 transition-colors ${
        darkMode ? 'bg-[#0f172a] border-slate-900' : 'bg-white border-slate-100'
      }`}>
        <input 
          type="text" 
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
          placeholder="Révisons un cours ensemble..." 
          className={`flex-1 px-4 py-2.5 border rounded-xl text-xs transition duration-200 focus:outline-none ${
            darkMode 
              ? 'bg-slate-900 border-slate-805 border-slate-800 text-slate-100 focus:border-amber-500' 
              : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-amber-400'
          }`}
        />
        <button 
          onClick={() => handleSend()}
          className="bg-amber-500 hover:bg-amber-600 text-white p-2.5 rounded-xl transition shadow-md flex items-center justify-center cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
