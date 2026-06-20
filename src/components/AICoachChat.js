// AI Coach Chatbot Component for EcoSphere AI
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, User, HelpCircle, Bot } from 'lucide-react';
import { useAppState } from '../context/AppState';
import { chatWithCoach } from '../utils/geminiService';
import GlassCard from './GlassCard';

export default function AICoachChat() {
  const { profile, chatHistory, addChatMessage } = useAppState();
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  // Auto-scroll on new messages
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, loading]);

  const handleSend = async (text) => {
    if (!text.trim() || loading) return;

    const userMessage = text;
    setInputValue('');
    addChatMessage('user', userMessage);
    setLoading(true);

    try {
      // Send user message along with current chat context and user carbon profile
      const reply = await chatWithCoach(userMessage, chatHistory, profile);
      addChatMessage('coach', reply);
    } catch (e) {
      console.error(e);
      addChatMessage('coach', "Sorry, I had trouble parsing that. Please double check your Gemini key configurations or try again!");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend(inputValue);
    }
  };

  // Quick suggestions buttons helper
  const suggestions = [
    "How do I reduce my energy bills?",
    "What is flexitarian eating?",
    "Is public transport actually green?",
    "How does recycling save carbon?"
  ];

  return (
    <GlassCard className="flex-1 flex flex-col justify-between h-[600px] border-brand-sky/20">

      {/* Header */}
      <div className="border-b border-white/5 pb-3">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Bot className="h-5 w-5 text-brand-sky" /> Chat with Coach
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">Ask questions about your profile or general sustainability tips</p>
      </div>

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 px-1 scrollbar-thin">
        {chatHistory.map((msg, index) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={index}
              className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
            >
              {/* Avatar Icon */}
              <div className={`h-8 w-8 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold border ${isUser
                ? 'bg-brand-emerald/10 border-brand-emerald/20 text-brand-emerald'
                : 'bg-brand-sky/10 border-brand-sky/20 text-brand-sky'
                }`}>
                {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>

              {/* Chat Bubble */}
              <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${isUser
                ? 'bg-brand-emerald/10 border border-brand-emerald/20 text-slate-100 rounded-tr-none'
                : 'bg-white/5 border border-white/5 text-slate-200 rounded-tl-none'
                }`}>
                {/* Process markdown highlights */}
                <div className="space-y-1">
                  {msg.text.split('\n').map((line, lIdx) => {
                    // Simple bold processor for **text**
                    let processed = line;
                    const boldRegex = /\*\*(.*?)\*\*/g;
                    let match;
                    const parts = [];
                    let lastIdx = 0;

                    while ((match = boldRegex.exec(line)) !== null) {
                      parts.push(processed.substring(lastIdx, match.index));
                      parts.push(<strong key={match.index} className="text-white font-bold">{match[1]}</strong>);
                      lastIdx = boldRegex.lastIndex;
                    }
                    parts.push(processed.substring(lastIdx));

                    return (
                      <p key={lIdx}>
                        {parts.length > 1 ? parts : line}
                      </p>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading Spinner */}
        {loading && (
          <div className="flex gap-3 max-w-[85%]">
            <div className="h-8 w-8 rounded-lg bg-brand-sky/10 border border-brand-sky/20 text-brand-sky flex items-center justify-center">
              <Bot className="h-4 w-4 animate-bounce" />
            </div>
            <div className="p-3 bg-white/5 border border-white/5 rounded-2xl rounded-tl-none flex items-center gap-2">
              <div className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.2s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}

        <div ref={scrollRef} />
      </div>

      {/* Quick Suggestions & Input Controls */}
      <div className="border-t border-white/5 pt-4 space-y-3">

        {/* Suggestion Chips */}
        {chatHistory.length <= 1 && (
          <div className="flex flex-wrap gap-1.5">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(s)}
                className="flex items-center gap-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] text-slate-300 font-semibold cursor-pointer transition"
              >
                <HelpCircle className="h-3 w-3 text-brand-sky" /> {s}
              </button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Type your sustainability questions..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyPress}
            disabled={loading}
            className="flex-1 glass-input px-4 py-3 text-xs focus:border-brand-sky focus:ring-brand-sky/20"
          />
          <button
            onClick={() => handleSend(inputValue)}
            disabled={!inputValue.trim() || loading}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-sky to-brand-ocean text-white shadow-lg cursor-pointer ${!inputValue.trim() || loading
              ? 'opacity-40 cursor-not-allowed'
              : 'hover:opacity-95 shadow-brand-sky/20'
              }`}
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </div>

      </div>

    </GlassCard>
  );
}
