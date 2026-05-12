'use client';
import { motion } from 'framer-motion';
import { Bot, Brain, MessageSquare, Zap, Database } from 'lucide-react';
import { ChatbotUI } from '@/components/chatbot/ChatbotUI';
import { SUGGESTED_QUESTIONS } from '@/data/chatbotKnowledge';

export default function ChatbotPage() {
  return (
    <div className="min-h-screen pt-20 pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mb-2">
          AI <span className="gradient-text-cyan">Chatbot</span>
        </h1>
        <p className="text-sm text-gray-400">Ask anything about CardiacGuard — no external APIs, fully local NLP</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chatbot */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass-card rounded-2xl overflow-hidden"
        >
          <ChatbotUI />
        </motion.div>

        {/* Info Panel */}
        <div className="space-y-5">
          {/* About chatbot */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card rounded-2xl p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
                <Brain className="w-4 h-4 text-amber-400" />
              </div>
              <h3 className="text-sm font-semibold text-white">About This Chatbot</h3>
            </div>

            <div className="space-y-3">
              {[
                { icon: Zap, color: '#4f8ef7', title: 'No External APIs', desc: 'Runs entirely in your browser — zero OpenAI, Gemini, or paid API calls' },
                { icon: MessageSquare, color: '#a855f7', title: 'Rule-Based NLP', desc: 'Keyword matching + intent detection + pattern recognition' },
                { icon: Database, color: '#00e676', title: 'Rich Knowledge Base', desc: '12+ topics about ECG, HRV, CII, hardware & emergency protocols' },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl" style={{ background: `${item.color}11` }}>
                    <Icon className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: item.color }} />
                    <div>
                      <p className="text-xs font-semibold text-white">{item.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* All suggested questions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card rounded-2xl p-5"
          >
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-400" />
              All Topics
            </h3>
            <div className="space-y-2">
              {SUGGESTED_QUESTIONS.map((q, i) => (
                <div
                  key={i}
                  className="text-xs text-gray-400 p-2 rounded-lg bg-white/5 border border-white/10 hover:border-blue-500/30 hover:text-gray-200 cursor-default transition-all"
                >
                  {q}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Tech */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-card rounded-2xl p-5"
          >
            <h3 className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">Implementation</h3>
            <pre className="text-xs font-mono text-green-400 bg-black/30 p-3 rounded-lg border border-white/10 overflow-x-auto whitespace-pre-wrap">
{`// Chatbot core logic
function findBestMatch(query: string) {
  const tokens = tokenize(query);
  
  for (const entry of KNOWLEDGE_BASE) {
    // 1. Pattern regex test
    // 2. Keyword matching  
    // 3. Partial token match
    // → score-based ranking
  }
  
  return bestEntry; // returns rich
                    // markdown response
}`}
            </pre>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
