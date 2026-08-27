import React, { useState, useRef, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import {
  FiMessageSquare,
  FiX,
  FiSend,
  FiCpu,
  FiUser,
  FiTrash2,
  FiZap,
  FiRefreshCw,
  FiHelpCircle,
} from 'react-icons/fi';

const AIChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();

  const getInitialMessage = () => {
    if (user?.role === 'worker') {
      return {
        sender: 'ai',
        text: `👋 **Welcome, Field Worker!** I'm your EcoSmart AI Assistant.\n\nHere are quick actions you can click:`,
        isWelcome: true,
      };
    } else if (user?.role === 'admin') {
      return {
        sender: 'ai',
        text: `👋 **Welcome Administrator!** I'm your EcoSmart AI Management Assistant.\n\nWhat would you like to check today?`,
        isWelcome: true,
      };
    }
    return {
      sender: 'ai',
      text: `👋 **Welcome to EcoSmart AI!** I can help you report waste, find nearby smart bins, learn recycling rules, and earn eco-rewards.\n\nClick any topic below or ask me a question!`,
      isWelcome: true,
    };
  };

  const [messages, setMessages] = useState([getInitialMessage()]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);

  useEffect(() => {
    setMessages([getInitialMessage()]);
  }, [user?.role]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleResetChat = () => {
    setMessages([getInitialMessage()]);
  };

  const handleSendMessage = async (textToSend = null) => {
    const query = textToSend || input;
    if (!query || query.trim().length === 0 || loading) return;

    const userMsg = { sender: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const historyFormatted = messages.map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text,
      }));

      const res = await api.post('/ai/chatbot', {
        message: query,
        history: historyFormatted,
        userRole: user?.role || 'citizen',
      });

      if (res.success && res.data) {
        setMessages((prev) => [
          ...prev,
          {
            sender: 'ai',
            text: res.data.reply,
            provider: res.data.provider,
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'Sorry, I encountered an issue processing your question. Please try again or click one of the quick suggestions below!',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickPrompt = (promptText) => {
    handleSendMessage(promptText);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Toggle Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2.5 px-4 py-3.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold shadow-xl shadow-emerald-500/30 hover:scale-105 transition-all group"
        >
          <div className="relative">
            <FiMessageSquare className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping"></span>
          </div>
          <span className="text-sm font-semibold">AI Assistant</span>
        </button>
      )}

      {/* Floating Chat Modal */}
      {isOpen && (
        <div className="w-[360px] sm:w-[420px] h-[540px] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center">
                <FiCpu className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="font-bold text-sm flex items-center gap-1.5 capitalize">
                  EcoSmart {user?.role || 'AI'} Assistant <FiZap className="w-3.5 h-3.5 text-amber-400" />
                </h3>
                <p className="text-[11px] text-emerald-400">Ask anything or click options below</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleResetChat}
                className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                title="Restart Conversation"
              >
                <FiRefreshCw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                title="Close Chat"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Messages Thread */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50 dark:bg-slate-900/50 text-sm">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'ai' && (
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-500/20">
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </div>
                )}

                <div className="space-y-2 max-w-[85%]">
                  <div
                    className={`px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-medium leading-relaxed whitespace-pre-wrap ${
                      m.sender === 'user'
                        ? 'bg-emerald-600 text-white rounded-br-none'
                        : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700/80 rounded-bl-none shadow-sm'
                    }`}
                  >
                    {m.text}
                  </div>

                  {/* Interactive Cards inside Initial Welcome Message */}
                  {m.isWelcome && (
                    <div className="grid grid-cols-1 gap-1.5 pt-1">
                      {user?.role === 'worker' ? (
                        <>
                          <button
                            onClick={() => handleQuickPrompt('Show my assigned collection routes')}
                            className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-teal-500/30 hover:border-teal-500 text-left text-xs font-semibold text-teal-700 dark:text-teal-300 transition-all flex items-center gap-2"
                          >
                            <span>🚚 View My Collection Routes</span>
                          </button>
                          <button
                            onClick={() => handleQuickPrompt('Where are the high-priority overflowing bins?')}
                            className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-amber-500/30 hover:border-amber-500 text-left text-xs font-semibold text-amber-700 dark:text-amber-300 transition-all flex items-center gap-2"
                          >
                            <span>📦 High-Priority Overflow Bins</span>
                          </button>
                          <button
                            onClick={() => handleQuickPrompt('How do I resolve field reports?')}
                            className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-emerald-500/30 hover:border-emerald-500 text-left text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition-all flex items-center gap-2"
                          >
                            <span>📋 Resolve Field Overflow Reports</span>
                          </button>
                        </>
                      ) : user?.role === 'admin' ? (
                        <>
                          <button
                            onClick={() => handleQuickPrompt('Show system statistics overview')}
                            className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-indigo-500/30 hover:border-indigo-500 text-left text-xs font-semibold text-indigo-700 dark:text-indigo-300 transition-all flex items-center gap-2"
                          >
                            <span>📊 System Overview Statistics</span>
                          </button>
                          <button
                            onClick={() => handleQuickPrompt('How do I manage collection routes?')}
                            className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-purple-500/30 hover:border-purple-500 text-left text-xs font-semibold text-purple-700 dark:text-purple-300 transition-all flex items-center gap-2"
                          >
                            <span>🚚 Route Optimization & Dispatches</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => handleQuickPrompt('can you give me recyclable products')}
                            className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-emerald-500/30 hover:border-emerald-500 text-left text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition-all flex items-center gap-2"
                          >
                            <span>♻️ What items can I recycle?</span>
                          </button>
                          <button
                            onClick={() => handleQuickPrompt('How do I report an overflowing waste bin?')}
                            className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-blue-500/30 hover:border-blue-500 text-left text-xs font-semibold text-blue-700 dark:text-blue-300 transition-all flex items-center gap-2"
                          >
                            <span>📸 How to report overflowing bins</span>
                          </button>
                          <button
                            onClick={() => handleQuickPrompt('Where can I locate nearby smart bins?')}
                            className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-indigo-500/30 hover:border-indigo-500 text-left text-xs font-semibold text-indigo-700 dark:text-indigo-300 transition-all flex items-center gap-2"
                          >
                            <span>📍 Locate nearby smart bins on map</span>
                          </button>
                          <button
                            onClick={() => handleQuickPrompt('How do eco points and rewards work?')}
                            className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-amber-500/30 hover:border-amber-500 text-left text-xs font-semibold text-amber-700 dark:text-amber-300 transition-all flex items-center gap-2"
                          >
                            <span>🏆 How to earn Eco-Points</span>
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {m.sender === 'user' && (
                  <div className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                    <FiUser className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-2 items-center text-xs text-slate-400 py-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce"></div>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-bounce [animation-delay:0.4s]"></div>
                <span className="ml-1 font-medium">Groq AI is thinking...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Prompts Bar */}
          <div className="px-3 py-2 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-bold text-slate-400 uppercase shrink-0 flex items-center gap-1">
              <FiHelpCircle className="w-3 h-3" /> Quick Ideas:
            </span>
            {user?.role === 'worker' ? (
              <>
                <button
                  onClick={() => handleQuickPrompt('Show my assigned collection routes')}
                  className="px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 text-[11px] font-semibold whitespace-nowrap hover:bg-teal-100 transition-colors border border-teal-500/20"
                >
                  🚚 My Routes
                </button>
                <button
                  onClick={() => handleQuickPrompt('Where are the high-priority overflowing bins?')}
                  className="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 text-[11px] font-semibold whitespace-nowrap hover:bg-amber-100 transition-colors border border-amber-500/20"
                >
                  📦 High Fill Bins
                </button>
              </>
            ) : user?.role === 'admin' ? (
              <>
                <button
                  onClick={() => handleQuickPrompt('Show system statistics overview')}
                  className="px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 text-[11px] font-semibold whitespace-nowrap hover:bg-indigo-100 transition-colors border border-indigo-500/20"
                >
                  📊 System Stats
                </button>
                <button
                  onClick={() => handleQuickPrompt('How do I manage collection routes?')}
                  className="px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 text-[11px] font-semibold whitespace-nowrap hover:bg-purple-100 transition-colors border border-purple-500/20"
                >
                  🚚 Manage Routes
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleQuickPrompt('can you give me recyclable products')}
                  className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold whitespace-nowrap hover:bg-emerald-100 transition-colors border border-emerald-500/20"
                >
                  ♻️ Recyclables
                </button>
                <button
                  onClick={() => handleQuickPrompt('How do I report an overflowing waste bin?')}
                  className="px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 text-[11px] font-semibold whitespace-nowrap hover:bg-blue-100 transition-colors border border-blue-500/20"
                >
                  📸 Report Waste
                </button>
                <button
                  onClick={() => handleQuickPrompt('Where can I locate nearby smart bins?')}
                  className="px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 text-[11px] font-semibold whitespace-nowrap hover:bg-indigo-100 transition-colors border border-indigo-500/20"
                >
                  📍 Find Bins
                </button>
              </>
            )}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question or click an option..."
              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700/80 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-40 transition-colors"
            >
              <FiSend className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AIChatbot;
