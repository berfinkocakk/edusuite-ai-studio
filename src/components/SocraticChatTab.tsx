import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, ToastMessage } from '../types';
import { SOCRATIC_GRADE_LEVELS, SOCRATIC_QUICK_CHIPS } from '../utils/constants';
import {
  MessageSquareText,
  Send,
  Sparkles,
  RefreshCw,
  ShieldCheck,
  Lightbulb,
  User,
  Bot,
  Volume2,
  VolumeX,
  RotateCcw,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';

interface SocraticChatTabProps {
  onShowToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const SocraticChatTab: React.FC<SocraticChatTabProps> = ({ onShowToast }) => {
  const [studentGrade, setStudentGrade] = useState('7th Grade');
  const [studentTopic, setStudentTopic] = useState('Photosynthesis');
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState<string | null>(null);

  const getWelcomeMessage = (topicName: string, grade: string): ChatMessage => ({
    id: 'welcome-1',
    role: 'assistant',
    content: `Hi there! I'm your Socratic Tutor. I'm here to help you explore ${topicName ? `"${topicName}"` : 'any school topic'} for ${grade}. I won't just hand you the final answers—instead, we'll think through problems step-by-step with helpful clues! What question or problem are you working on right now?`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });

  const [messages, setMessages] = useState<ChatMessage[]>([
    getWelcomeMessage('Photosynthesis', '7th Grade'),
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleResetChat = () => {
    const freshWelcome: ChatMessage = {
      id: `welcome-${Date.now()}`,
      role: 'assistant',
      content: `Welcome to a fresh session! Let's explore ${studentTopic.trim() ? `"${studentTopic.trim()}"` : 'your homework topic'} for ${studentGrade}. You can ask any question, type "Give me a hint", or click one of the quick inquiry chips below!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([freshWelcome]);
    setInputMessage('');
    onShowToast({
      title: 'Chat Session Reset',
      description: `Starting a fresh Socratic session for ${studentGrade}${studentTopic.trim() ? ` on "${studentTopic.trim()}"` : ''}.`,
      type: 'info',
    });
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/socratic-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gradeLevel: studentGrade,
          topic: studentTopic.trim() || 'General Homework Help',
          messages: newHistory.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const json = await response.json();
      if (json.success && json.reply) {
        const assistantMsg: ChatMessage = {
          id: `bot-${Date.now()}`,
          role: 'assistant',
          content: json.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        throw new Error(json.error || 'Failed to get tutor reply');
      }
    } catch (err) {
      console.error('Socratic Chat error:', err);
      const fallbackMsg: ChatMessage = {
        id: `bot-fallback-${Date.now()}`,
        role: 'assistant',
        content: `Here is a helpful clue: In photosynthesis, plants take in water (from roots) and carbon dioxide (from air), and use sunlight inside chloroplasts to produce glucose and release oxygen. What role do you think sunlight plays in this process?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeak = (text: string, msgId: string) => {
    if ('speechSynthesis' in window) {
      if (isSpeaking === msgId) {
        window.speechSynthesis.cancel();
        setIsSpeaking(null);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.05;
      utterance.onend = () => setIsSpeaking(null);
      utterance.onerror = () => setIsSpeaking(null);
      setIsSpeaking(msgId);
      window.speechSynthesis.speak(utterance);
    } else {
      onShowToast({
        title: 'Speech not supported',
        description: 'Your browser does not support Web Speech synthesis.',
        type: 'warning',
      });
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner / Hero Intro */}
      <div className="bg-gradient-to-r from-emerald-900 via-slate-900 to-teal-950 rounded-2xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-200 text-xs font-semibold uppercase tracking-wider mb-3 border border-emerald-400/30">
            <MessageSquareText className="w-3.5 h-3.5 text-emerald-300" />
            Interactive Student Tutoring
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-serif">
            Socratic Student Chatbot
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-2 leading-relaxed">
            A patient AI tutor that guides students to discover answers through constructive hints, concrete analogies, and adaptive scaffolding without giving away direct solutions.
          </p>
        </div>
      </div>

      {/* Socratic Independent Header Controls */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            {/* Student Grade Level Selector */}
            <div className="flex items-center gap-2">
              <label htmlFor="studentChatGrade" className="text-xs font-bold text-slate-700 uppercase tracking-wider whitespace-nowrap">
                Student Grade:
              </label>
              <select
                id="studentChatGrade"
                value={studentGrade}
                onChange={(e) => setStudentGrade(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-900 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                {SOCRATIC_GRADE_LEVELS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            {/* Student Independent Topic / Homework Focus */}
            <div className="flex items-center gap-2 flex-1 min-w-[220px]">
              <label htmlFor="studentChatTopic" className="text-xs font-bold text-slate-700 uppercase tracking-wider whitespace-nowrap">
                Homework Topic:
              </label>
              <input
                id="studentChatTopic"
                type="text"
                value={studentTopic}
                onChange={(e) => setStudentTopic(e.target.value)}
                placeholder="e.g., Photosynthesis, Linear Equations..."
                className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs text-slate-900 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
          </div>

          <button
            id="btn-reset-socratic-chat"
            type="button"
            onClick={handleResetChat}
            className="text-xs font-semibold text-slate-700 hover:text-slate-900 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0 bg-slate-50"
            title="Reset conversation and apply new topic"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>🔄 Clear Chat / New Topic</span>
          </button>
        </div>

        {/* Pedagogical Guardrails Badges */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs flex-wrap">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">
            Active Guardrails:
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            No Direct Answers
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200 font-medium">
            <Lightbulb className="w-3 h-3 text-blue-600" />
            Actionable Micro-Hints
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-medium">
            <CheckCircle2 className="w-3 h-3 text-amber-600" />
            Adaptive Scaffolding
          </span>
        </div>
      </div>

      {/* Main Chat Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[560px]">
        {/* Chat Message Scrollable Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-50/50">
          {messages.map((msg) => {
            const isBot = msg.role === 'assistant';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[88%] sm:max-w-[78%] ${
                  isBot ? 'mr-auto items-start' : 'ml-auto flex-row-reverse items-end'
                }`}
              >
                {/* Avatar Icon */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0 shadow-2xs ${
                    isBot
                      ? 'bg-gradient-to-tr from-emerald-600 to-teal-600 text-white ring-2 ring-emerald-200'
                      : 'bg-slate-800 text-white ring-2 ring-slate-300'
                  }`}
                >
                  {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                {/* Bubble Body */}
                <div className="space-y-1">
                  <div
                    className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-2xs ${
                      isBot
                        ? 'bg-white border border-slate-200/90 text-slate-800 rounded-tl-xs'
                        : 'bg-emerald-700 text-white rounded-tr-xs font-medium'
                    }`}
                  >
                    {msg.content}
                  </div>

                  {/* Meta info & text-to-speech */}
                  <div
                    className={`flex items-center gap-2 px-1 text-[11px] text-slate-400 ${
                      isBot ? 'justify-start' : 'justify-end'
                    }`}
                  >
                    <span>{msg.timestamp}</span>
                    {isBot && (
                      <button
                        type="button"
                        onClick={() => handleSpeak(msg.content, msg.id)}
                        className="hover:text-emerald-700 transition-colors p-0.5"
                        title={isSpeaking === msg.id ? 'Stop reading' : 'Read aloud'}
                      >
                        {isSpeaking === msg.id ? (
                          <VolumeX className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3 max-w-[80%] mr-auto items-start animate-fadeIn">
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs shrink-0 shadow-2xs">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200 text-slate-600 text-xs flex items-center gap-2 shadow-2xs rounded-tl-xs">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                <span>Formulating Socratic guiding hint...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick-action Sample Query Chips */}
        <div className="px-4 py-2.5 bg-slate-100/90 border-t border-slate-200">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider shrink-0">
              Quick Inquiries:
            </span>
            {SOCRATIC_QUICK_CHIPS.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                id={`btn-socratic-chip-${idx}`}
                onClick={() => handleSendMessage(chip)}
                disabled={isLoading}
                className="text-xs px-3 py-1.5 rounded-lg bg-white hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 font-medium border border-slate-200 hover:border-emerald-300 transition-all shrink-0 cursor-pointer shadow-2xs disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Input Bar */}
        <div className="p-3 bg-white border-t border-slate-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              id="input-socratic-chat"
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask a question, say 'I don\'t know', or ask for a hint..."
              className="flex-1 px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50/60 focus:bg-white transition-all"
              disabled={isLoading}
            />
            <button
              type="submit"
              id="btn-send-socratic-message"
              disabled={isLoading || !inputMessage.trim()}
              className="py-3 px-4 sm:px-5 bg-emerald-700 hover:bg-emerald-800 active:bg-emerald-900 text-white rounded-xl font-semibold text-xs sm:text-sm shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
