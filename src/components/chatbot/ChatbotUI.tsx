'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Heart, RefreshCw } from 'lucide-react';
import { findBestMatch, getTypingDelay, SUGGESTED_QUESTIONS } from '@/data/chatbotKnowledge';
import type { ChatMessage } from '@/types/ecg';

// Simple markdown-like renderer
function renderMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>')
    .replace(/^## (.*$)/gm, '<h3 class="text-blue-400 font-bold text-base mt-3 mb-1">$1</h3>')
    .replace(/^### (.*$)/gm, '<h4 class="text-cyan-400 font-semibold text-sm mt-2 mb-1">$1</h4>')
    .replace(/`([^`]+)`/g, '<code class="bg-white/10 px-1.5 py-0.5 rounded text-amber-300 font-mono text-xs">$1</code>')
    .replace(/```[\w]*\n([\s\S]*?)```/g, '<pre class="bg-black/30 rounded-lg p-3 mt-2 mb-2 overflow-x-auto text-xs font-mono text-green-300 border border-white/10 whitespace-pre-wrap">$1</pre>')
    .replace(/^(\|.*\|)$/gm, '<div class="overflow-x-auto"><table class="text-xs w-full my-2 border-collapse">$1</table></div>')
    .replace(/^\| (.*?) \|/gm, '<tr class="border-b border-white/10"><td class="px-2 py-1 text-gray-300">$1</td></tr>')
    .replace(/^• (.*$)/gm, '<li class="ml-4 text-gray-300 text-sm list-disc">$1</li>')
    .replace(/^- (.*$)/gm, '<li class="ml-4 text-gray-300 text-sm list-disc">$1</li>')
    .replace(/^✅ (.*$)/gm, '<li class="ml-2 text-green-400 text-sm list-none">✅ $1</li>')
    .replace(/^❌ (.*$)/gm, '<li class="ml-2 text-red-400 text-sm list-none">❌ $1</li>')
    .replace(/^🟢 (.*$)/gm, '<li class="ml-2 text-green-400 text-sm list-none">🟢 $1</li>')
    .replace(/^🔴 (.*$)/gm, '<li class="ml-2 text-red-400 text-sm list-none">🔴 $1</li>')
    .replace(/\n\n/g, '<br/><br/>');
}

export function ChatbotUI() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `👋 Hello! I'm the **CardiacGuard AI Assistant**.

I can answer all your questions about this cardiac monitoring system — from how ECG works, to what the Cardiac Instability Index means, to how the ESP32 wristband sends emergency alerts.

Try one of the suggested questions below, or type your own!`,
      timestamp: Date.now(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: text.trim(),
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Find best matching response
    const match = findBestMatch(text);
    const delay = getTypingDelay(match.response);

    // Simulate AI thinking and typing
    await new Promise(resolve => setTimeout(resolve, delay));

    const aiMsg: ChatMessage = {
      id: `ai_${Date.now()}`,
      role: 'assistant',
      content: match.response,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsTyping(false);

    // Store follow-up suggestions in next message context
    if (match.followups && match.followups.length > 0) {
      // Add followup chips as a special message
      const followupMsg: ChatMessage = {
        id: `followup_${Date.now()}`,
        role: 'assistant',
        content: `__followups__${JSON.stringify(match.followups)}`,
        timestamp: Date.now(),
      };
      setTimeout(() => {
        setMessages(prev => [...prev, followupMsg]);
      }, 300);
    }
  }, [isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleSuggestedQ = (q: string) => {
    sendMessage(q);
  };

  const clearChat = () => {
    setMessages([{
      id: 'welcome_new',
      role: 'assistant',
      content: `Chat cleared! Ask me anything about the CardiacGuard system. 🫀`,
      timestamp: Date.now(),
    }]);
  };

  const renderMessage = (msg: ChatMessage) => {
    // Check if it's a followup chips message
    if (msg.content.startsWith('__followups__')) {
      try {
        const followups: string[] = JSON.parse(msg.content.replace('__followups__', ''));
        return (
          <motion.div key={msg.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap gap-2 px-2 pb-2">
            {followups.map((q, i) => (
              <button
                key={i}
                onClick={() => handleSuggestedQ(q)}
                className="text-xs px-3 py-1.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400 hover:bg-blue-500/25 hover:text-blue-300 transition-all"
              >
                {q}
              </button>
            ))}
          </motion.div>
        );
      } catch { return null; }
    }

    const isUser = msg.role === 'user';
    const html = isUser ? msg.content : renderMarkdown(msg.content);
    const timeStr = new Date(msg.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    return (
      <motion.div
        key={msg.id}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
      >
        {/* Avatar */}
        <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center text-xs mt-1 ${
          isUser ? 'bg-blue-500/30 border border-blue-500/50' : 'bg-amber-500/20 border border-amber-500/30'
        }`}>
          {isUser ? <User className="w-3.5 h-3.5 text-blue-400" /> : <Bot className="w-3.5 h-3.5 text-amber-400" />}
        </div>

        <div className={`flex flex-col gap-1 max-w-[82%] ${isUser ? 'items-end' : 'items-start'}`}>
          <div
            className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              isUser
                ? 'chat-bubble-user text-white'
                : 'chat-bubble-ai text-gray-200'
            }`}
          >
            {isUser ? (
              <span>{msg.content}</span>
            ) : (
              <div
                className="space-y-1"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            )}
          </div>
          <span className="text-xs text-gray-600 px-1">{timeStr}</span>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="flex flex-col h-full" style={{ maxHeight: '700px', minHeight: '600px' }}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500/30 to-blue-500/30 border border-amber-500/30 flex items-center justify-center">
            <Bot className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">CardiacGuard Assistant</h3>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-green-400">Always Online</span>
            </div>
          </div>
        </div>
        <button onClick={clearChat} title="Clear chat"
          className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-all">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 scroll-smooth">
        {messages.map(msg => renderMessage(msg))}

        {/* Typing indicator */}
        <AnimatePresence>
          {isTyping && (
            <motion.div
              key="typing"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="flex items-center gap-2.5"
            >
              <div className="w-7 h-7 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center flex-shrink-0">
                <Bot className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="chat-bubble-ai px-4 py-3 rounded-2xl">
                <div className="flex items-center gap-1.5">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested questions (shown at bottom when no typing) */}
      {messages.length <= 2 && !isTyping && (
        <div className="px-4 pb-2 flex-shrink-0">
          <p className="text-xs text-gray-500 mb-2">Suggested questions:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.slice(0, 4).map((q, i) => (
              <button
                key={i}
                onClick={() => handleSuggestedQ(q)}
                className="text-xs px-3 py-1.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400 hover:bg-blue-500/25 transition-all"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-white/10 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Heart className="w-4 h-4 text-red-400 flex-shrink-0" fill="currentColor" />
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about HRV, ECG, cardiac monitoring..."
              disabled={isTyping}
              className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500/50 focus:bg-white/8 transition-all pr-12"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-blue-500/20 hover:bg-blue-500/40 text-blue-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <p className="text-xs text-gray-600 mt-2 text-center">
          Rule-based AI — No external APIs. Powered by CardiacGuard knowledge base.
        </p>
      </form>
    </div>
  );
}
