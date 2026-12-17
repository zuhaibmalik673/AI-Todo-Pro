import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { type AIChat, aiPromptSuggestions } from '@/data/initialData';

interface AIContextType {
  chats: AIChat[];
  isProcessing: boolean;
  sendMessage: (message: string) => Promise<void>;
  clearChats: () => void;
  suggestions: string[];
}

const AIContext = createContext<AIContextType | undefined>(undefined);

const aiResponses: Record<string, string> = {
  'plan': "Here's your optimized daily plan:\n\n1. **Critical Priority** - Complete the quarterly report (240 min)\n2. **High Priority** - Design new landing page (180 min)\n3. **Medium Priority** - Study TypeScript patterns (120 min)\n4. **Low Priority** - Buy groceries (60 min)\n\nStart with your most energy-demanding tasks in the morning. Take a 5-min break every 25 minutes using the Pomodoro technique.",
  'prioritize': "Based on urgency and importance matrix:\n\n🔴 **Do First (Urgent & Important)**\n- Complete quarterly report (Due in 5 days)\n\n🟡 **Schedule (Important, Not Urgent)**\n- Design landing page\n- Study TypeScript\n\n🟢 **Delegate/Do Later**\n- Review PRs\n- Buy groceries\n\n⚪ **Eliminate**\n- Low-value meetings",
  'break': "I'll help break a task into subtasks. Which task would you like to break down?\n\nExample for 'Build Landing Page':\n1. ✅ Design wireframe (30 min)\n2. ⬜ Create hero section (45 min)\n3. ⬜ Build features section (60 min)\n4. ⬜ Add testimonials (30 min)\n5. ⬜ Optimize for mobile (45 min)\n6. ⬜ Final testing & deploy (30 min)",
  'summarize': "📊 **Today's Progress Summary**\n\n✅ **Completed:** 2 tasks\n- Morning workout routine\n- [Other completed task]\n\n⏳ **In Progress:** 2 tasks\n- Designing landing page\n- Studying TypeScript\n\n📅 **Pending:** 3 tasks\n- Quarterly report\n- Review PRs\n- Buy groceries\n\n🎯 **Productivity Score:** 72%\n\nKeep up the great work!",
  'motivate': "💪 **You're doing amazing!**\n\nRemember why you started. Every task you complete brings you one step closer to your goals.\n\n🌟 **Today's Mantra:**\n\"Success is the sum of small efforts, repeated day in and day out.\"\n\n🔥 **Quick Wins:**\n1. Complete one small task NOW\n2. Take a deep breath\n3. Set your intention\n\nYou've got this! 🚀",
  'focus': "🧘 **Focus Mode Activated**\n\nHere's your focus strategy:\n\n1. **Environment** - Clean your desk, put phone away\n2. **Time Block** - Set 90 min of deep work\n3. **Single Task** - Pick ONE task only\n4. **Pomodoro** - 25 min work / 5 min break\n5. **Reward** - Treat yourself after completion\n\n🔄 **Recommended:** Start with the landing page design\n\n🎧 Try lo-fi music or white noise for better concentration.",
};

export function AIProvider({ children }: { children: ReactNode }) {
  const [chats, setChats] = useState<AIChat[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [suggestions] = useState(aiPromptSuggestions);

  const sendMessage = useCallback(async (message: string) => {
    const userChat: AIChat = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    };
    setChats(prev => [...prev, userChat]);
    setIsProcessing(true);

    // Simulate AI response delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1500));

    let response = "I'm here to help you be more productive! Could you tell me more about what you need?";

    const lowerMsg = message.toLowerCase();
    if (lowerMsg.includes('plan my day') || lowerMsg.includes('plan')) {
      response = aiResponses['plan'];
    } else if (lowerMsg.includes('prioritize') || lowerMsg.includes('priority')) {
      response = aiResponses['prioritize'];
    } else if (lowerMsg.includes('break') || lowerMsg.includes('subtask')) {
      response = aiResponses['break'];
    } else if (lowerMsg.includes('summarize') || lowerMsg.includes('summary')) {
      response = aiResponses['summarize'];
    } else if (lowerMsg.includes('motivate') || lowerMsg.includes('motivation')) {
      response = aiResponses['motivate'];
    } else if (lowerMsg.includes('focus') || lowerMsg.includes('concentrate')) {
      response = aiResponses['focus'];
    } else if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('hey')) {
      response = "Hello! I'm your AI productivity assistant. I can help you plan your day, prioritize tasks, break down complex work, or keep you motivated. What do you need? 🚀";
    }

    const assistantChat: AIChat = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response,
      timestamp: new Date().toISOString(),
    };

    setChats(prev => [...prev, assistantChat]);
    setIsProcessing(false);
  }, []);

  const clearChats = useCallback(() => {
    setChats([]);
  }, []);

  return (
    <AIContext.Provider value={{ chats, isProcessing, sendMessage, clearChats, suggestions }}>
      {children}
    </AIContext.Provider>
  );
}

export function useAI() {
  const context = useContext(AIContext);
  if (!context) throw new Error('useAI must be used within AIProvider');
  return context;
}
