import { useState, useRef, useEffect } from 'react';
import { useAI } from '@/context/AIContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Send, Trash2, Sparkles, Loader2, User, Lightbulb } from 'lucide-react';

export function AIAssistant() {
  const { chats, isProcessing, sendMessage, clearChats, suggestions } = useAI();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chats]);

  const handleSend = () => {
    if (!input.trim() || isProcessing) return;
    sendMessage(input.trim());
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Assistant</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Your intelligent productivity companion
          </p>
        </div>
        {chats.length > 0 && (
          <Button variant="ghost" onClick={clearChats} icon={<Trash2 size={16} />}>
            Clear Chat
          </Button>
        )}
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-col h-[600px]">
          {/* Chat Header */}
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700/50 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center shadow-lg shadow-primary-500/20">
              <Bot size={20} className="text-white" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">AI Productivity Assistant</h3>
              <p className="text-xs text-gray-400">Powered by advanced AI</p>
            </div>
            <div className="ml-auto flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">Online</span>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {chats.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-900/30 dark:to-accent-900/30 flex items-center justify-center mb-4">
                  <Sparkles size={28} className="text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                  How can I help you today?
                </h3>
                <p className="text-sm text-gray-400 mb-6 max-w-md">
                  I can help plan your day, prioritize tasks, break down work, or keep you motivated.
                </p>

                {/* Suggestion Pills */}
                <div className="flex flex-wrap justify-center gap-2 max-w-lg">
                  {suggestions.map((suggestion, i) => (
                    <motion.button
                      key={i}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => {
                        sendMessage(suggestion);
                      }}
                      className="px-3 py-1.5 text-xs font-medium rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:border-primary-300 dark:hover:border-primary-600 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950/30 transition-all"
                    >
                      <Lightbulb size={12} className="inline mr-1" />
                      {suggestion}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            <AnimatePresence>
              {chats.map((chat) => (
                <motion.div
                  key={chat.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${chat.role === 'user' ? 'justify-end' : ''}`}
                >
                  {chat.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-lg shadow-primary-500/20">
                      <Bot size={16} className="text-white" />
                    </div>
                  )}

                  <div className={cn(
                    'max-w-[80%] rounded-2xl px-4 py-3',
                    chat.role === 'user'
                      ? 'bg-gradient-to-r from-primary-500 to-accent-600 text-white shadow-lg shadow-primary-500/20'
                      : 'bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 text-gray-700 dark:text-gray-300'
                  )}>
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{chat.content}</p>
                    <p className={cn(
                      'text-[10px] mt-1.5',
                      chat.role === 'user' ? 'text-primary-200' : 'text-gray-400'
                    )}>
                      {new Date(chat.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  {chat.role === 'user' && (
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-gray-400 to-gray-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <User size={16} className="text-white" />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {isProcessing && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-3"
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary-500/20">
                  <Bot size={16} className="text-white" />
                </div>
                <div className="rounded-2xl px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700/50">
            <div className="flex items-end gap-3">
              <div className="flex-1 relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask me anything..."
                  rows={1}
                  className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500/30 focus:border-primary-500 resize-none"
                  style={{ minHeight: '44px' }}
                />
              </div>
              <Button
                onClick={handleSend}
                disabled={!input.trim() || isProcessing}
                icon={isProcessing ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                className="h-11"
              >
                Send
              </Button>
            </div>
            <p className="text-[10px] text-gray-400 mt-2 text-center">
              AI responses are generated for demonstration. Enable API integration in Settings for real responses.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}
