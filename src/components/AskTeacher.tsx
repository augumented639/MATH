import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Send, 
  Bot, 
  User, 
  Plus, 
  Trash2, 
  Edit3, 
  Sparkles, 
  RefreshCw, 
  HelpCircle, 
  Lightbulb, 
  ChevronRight, 
  Check, 
  X,
  MessageSquare
} from 'lucide-react';
import { MathText } from '../lib/mathRenderer';
import { MathKeyboard } from './MathKeyboard';
import { ChatMessage, Conversation } from '../types';

export const AskTeacher: React.FC = () => {
  const { userProfile, conversations, saveConversation, deleteConversation } = useAuth();
  
  const [currentConvId, setCurrentConvId] = useState<string>(() => {
    return conversations.length > 0 ? conversations[0].id : 'conv_' + Date.now();
  });

  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showKeypad, setShowKeypad] = useState(false);
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [newTitleText, setNewTitleText] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Active conversation object
  const activeConversation = conversations.find(c => c.id === currentConvId) || {
    id: currentConvId,
    userId: userProfile?.userId || 'guest',
    title: 'New Math Inquiry',
    topic: 'General Mathematics',
    messages: [
      {
        id: 'msg_welcome',
        sender: 'assistant',
        content: `Hello ${userProfile?.name || 'there'}! I'm **MathGuru AI**, your 24/7 personal mathematics teacher.\n\nAsk me anything! For example:
- *"Solve $2x + 5 = 15$ step by step"*
- *"Why does the Pythagorean theorem $a^2 + b^2 = c^2$ work?"*
- *"Explain the Product Rule vs Chain Rule in Calculus"*
- *"How do I find the roots of $x^2 - 5x + 6 = 0$?"*

What would you like to learn or solve today?`,
        timestamp: new Date().toISOString(),
        suggestedFollowUps: [
          'Solve 2x + 5 = 15',
          'Explain the Quadratic Formula',
          'How to add fractions with unlike denominators?',
          'What is a derivative in Calculus?'
        ]
      }
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation.messages, loading]);

  const handleSendMessage = async (msgToSend?: string) => {
    const text = (msgToSend || inputMessage).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: 'msg_' + Date.now(),
      sender: 'user',
      content: text,
      timestamp: new Date().toISOString()
    };

    const updatedMessages = [...activeConversation.messages, userMsg];
    
    // Auto-update title from first user query
    let newTitle = activeConversation.title;
    if (activeConversation.messages.length <= 1 || activeConversation.title === 'New Math Inquiry') {
      newTitle = text.slice(0, 30) + (text.length > 30 ? '...' : '');
    }

    const updatedConv: Conversation = {
      ...activeConversation,
      title: newTitle,
      messages: updatedMessages,
      updatedAt: new Date().toISOString()
    };

    await saveConversation(updatedConv);
    setInputMessage('');
    setLoading(true);

    try {
      const response = await fetch('/api/math/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: updatedMessages.slice(-6),
          grade: userProfile?.grade || 'High School',
          level: userProfile?.level || 'Intermediate',
          topic: activeConversation.topic
        })
      });

      if (!response.ok) {
        throw new Error('AI Teacher service error');
      }

      const data = await response.json();
      const assistantMsg: ChatMessage = {
        id: 'msg_' + Date.now(),
        sender: 'assistant',
        content: data.reply,
        timestamp: new Date().toISOString(),
        suggestedFollowUps: data.suggestedFollowUps
      };

      const finalConv: Conversation = {
        ...updatedConv,
        messages: [...updatedMessages, assistantMsg],
        updatedAt: new Date().toISOString()
      };

      await saveConversation(finalConv);
    } catch (err) {
      const errorMsg: ChatMessage = {
        id: 'msg_' + Date.now(),
        sender: 'assistant',
        content: `I had trouble connecting right this second. Let's look at the problem directly:\n\nIf you're solving an equation, remember the golden rule: **whatever operation you perform on one side, perform on the other to maintain equality**.\n\nPlease try asking again or check your question!`,
        timestamp: new Date().toISOString()
      };
      await saveConversation({
        ...updatedConv,
        messages: [...updatedMessages, errorMsg],
        updatedAt: new Date().toISOString()
      });
    } finally {
      setLoading(false);
    }
  };

  const handleNewConversation = () => {
    const newId = 'conv_' + Date.now();
    const newConv: Conversation = {
      id: newId,
      userId: userProfile?.userId || 'guest',
      title: 'New Math Inquiry',
      topic: 'Mathematics',
      messages: [
        {
          id: 'msg_welcome_' + Date.now(),
          sender: 'assistant',
          content: `Hi ${userProfile?.name || 'there'}! I'm ready for your next math question. Type any equation, concept, or homework problem!`,
          timestamp: new Date().toISOString(),
          suggestedFollowUps: [
            'Solve 3x - 7 = 14',
            'Find the area of a circle with radius 7',
            'Explain how derivatives work',
            'Calculate percentage change'
          ]
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    saveConversation(newConv);
    setCurrentConvId(newId);
  };

  const handleSaveTitle = async (conv: Conversation) => {
    if (newTitleText.trim()) {
      await saveConversation({
        ...conv,
        title: newTitleText.trim()
      });
    }
    setEditingTitleId(null);
  };

  const insertSymbol = (sym: string) => {
    setInputMessage(prev => prev + sym);
    inputRef.current?.focus();
  };

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)] min-h-[600px] flex flex-col md:flex-row gap-4 animate-in fade-in duration-200">
      
      {/* Left Sidebar: Conversation History */}
      <div className="w-full md:w-72 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col shrink-0 shadow-xs">
        
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Conversations
            </h3>
          </div>
          <button
            onClick={handleNewConversation}
            className="p-1.5 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 text-indigo-600 dark:text-indigo-400 rounded-xl border border-indigo-200/60 dark:border-indigo-900 transition-colors"
            title="Start New Chat"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* List of Conversations */}
        <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
          {conversations.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              No saved conversations yet. Ask your first question!
            </div>
          ) : (
            conversations.map((conv) => {
              const isSelected = conv.id === currentConvId;
              return (
                <div
                  key={conv.id}
                  onClick={() => setCurrentConvId(conv.id)}
                  className={`group relative p-2.5 rounded-xl cursor-pointer flex items-center justify-between gap-2 text-xs transition-all ${
                    isSelected
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-900 dark:text-indigo-200 font-bold border border-indigo-200/80 dark:border-indigo-800/60 shadow-2xs'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2 overflow-hidden flex-1">
                    <Bot className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                    
                    {editingTitleId === conv.id ? (
                      <div className="flex items-center gap-1 w-full" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="text"
                          value={newTitleText}
                          onChange={(e) => setNewTitleText(e.target.value)}
                          className="w-full px-1.5 py-0.5 text-xs bg-white dark:bg-slate-800 border border-indigo-500 rounded text-slate-900 dark:text-white"
                          autoFocus
                        />
                        <button onClick={() => handleSaveTitle(conv)} className="text-emerald-600 hover:text-emerald-700"><Check className="w-3.5 h-3.5" /></button>
                        <button onClick={() => setEditingTitleId(null)} className="text-slate-400 hover:text-slate-600"><X className="w-3.5 h-3.5" /></button>
                      </div>
                    ) : (
                      <span className="truncate">{conv.title || 'Math Chat'}</span>
                    )}
                  </div>

                  {/* Rename & Delete buttons */}
                  {editingTitleId !== conv.id && (
                    <div className="hidden group-hover:flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingTitleId(conv.id);
                          setNewTitleText(conv.title);
                        }}
                        className="p-1 text-slate-400 hover:text-indigo-600 rounded"
                        title="Rename"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteConversation(conv.id);
                        }}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded"
                        title="Delete"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Student Profile Hint */}
        <div className="pt-3 mt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>Level: {userProfile?.level || 'Intermediate'}</span>
          <span className="font-semibold text-indigo-600 dark:text-indigo-400">24/7 AI Tutor</span>
        </div>
      </div>

      {/* Right Main Chat Panel */}
      <div className="flex-1 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden shadow-xs">
        
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-850/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-linear-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-xs">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-slate-900 dark:text-white">
                {activeConversation.title}
              </h2>
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span>MathGuru AI Ready to Teach</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowKeypad(!showKeypad)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-xl border transition-colors ${
              showKeypad
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            }`}
          >
            {showKeypad ? 'Hide Keypad' : 'Math Keypad (√, x², π)'}
          </button>
        </div>

        {/* Chat Message Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeConversation.messages.map((msg) => {
            const isAI = msg.sender === 'assistant';
            return (
              <div
                key={msg.id}
                className={`flex gap-3.5 ${isAI ? 'justify-start' : 'justify-end'}`}
              >
                {isAI && (
                  <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shrink-0 mt-1 shadow-2xs">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-[85%] sm:max-w-[78%] rounded-2xl p-4 sm:p-5 shadow-xs ${
                  isAI
                    ? 'bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700/60'
                    : 'bg-linear-to-r from-indigo-600 to-purple-600 text-white font-medium'
                }`}>
                  <MathText
                    content={msg.content}
                    className={`text-xs sm:text-sm leading-relaxed ${isAI ? 'text-slate-800 dark:text-slate-200' : 'text-white'}`}
                  />

                  {/* Suggested Follow-Ups */}
                  {isAI && msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60">
                      <p className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 mb-2 flex items-center gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5" />
                        Explore Next:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.suggestedFollowUps.map((suggestion, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSendMessage(suggestion)}
                            className="text-xs py-1 px-2.5 rounded-lg bg-white dark:bg-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-300 border border-slate-200 dark:border-slate-600 transition-all text-left"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {!isAI && (
                  <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0 mt-1">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3.5 justify-start">
              <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/80 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700/60 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-purple-600 animate-bounce [animation-delay:0.2s]" />
                <div className="w-2 h-2 rounded-full bg-pink-600 animate-bounce [animation-delay:0.4s]" />
                <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">MathGuru is breaking down the steps...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Optional Math Keypad Drawer */}
        {showKeypad && (
          <div className="px-6 pb-2">
            <MathKeyboard onInsert={insertSymbol} />
          </div>
        )}

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask a math problem, step question, or concept (e.g. Solve 2x + 5 = 15)..."
              disabled={loading}
              className="flex-1 px-4 py-3 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white shadow-xs"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || loading}
              className="p-3 bg-linear-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 text-white rounded-2xl shadow-md shadow-indigo-500/20 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};
