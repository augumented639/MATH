import React from 'react';
import { useAuth } from '../context/AuthContext';
import { NavTab } from './Navbar';
import { 
  Bot, 
  BookOpen, 
  Sparkles, 
  Dumbbell, 
  CheckSquare, 
  BarChart3, 
  Flame, 
  Zap, 
  Target, 
  ArrowRight, 
  Clock, 
  Compass,
  CheckCircle2,
  Award
} from 'lucide-react';
import { MathText, InlineMath } from '../lib/mathRenderer';

interface DashboardProps {
  onNavigate: (tab: NavTab) => void;
  onSelectQuickSolve?: (question: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate, onSelectQuickSolve }) => {
  const { userProfile, solvedQuestions, quizResults, awardXP } = useAuth();

  // Time-aware greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const name = userProfile?.name || 'Student';

  // Feature Action Cards
  const cards = [
    {
      id: 'teacher' as NavTab,
      title: 'Ask AI Teacher',
      subtitle: '24/7 Socratic Math Guru',
      description: 'Get step-by-step reasoning, hints, and explanations for any mathematical concept.',
      icon: Bot,
      color: 'from-blue-600 to-indigo-600',
      badge: 'Interactive Chat',
      emoji: '🤖'
    },
    {
      id: 'solve' as NavTab,
      title: 'Solve a Problem',
      subtitle: 'Photo & Text Solver',
      description: 'Type or upload a photo of your math question for an instant pedagogical breakdown.',
      icon: Sparkles,
      color: 'from-purple-600 to-pink-600',
      badge: 'Vision AI',
      emoji: '✏️'
    },
    {
      id: 'learn' as NavTab,
      title: 'Learn Concepts',
      subtitle: 'Structured Curriculum',
      description: 'Explore formula cheat-sheets and step-by-step theory across all 6 math domains.',
      icon: BookOpen,
      color: 'from-emerald-600 to-teal-600',
      badge: '6 Domains',
      emoji: '📚'
    },
    {
      id: 'practice' as NavTab,
      title: 'Practice Mode',
      subtitle: 'Adaptive Problem Generator',
      description: 'Generate tailored problems from Easy to Expert with instant hint progressions.',
      icon: Dumbbell,
      color: 'from-amber-600 to-orange-600',
      badge: 'Earn XP',
      emoji: '🧠'
    },
    {
      id: 'quiz' as NavTab,
      title: 'AI Quiz Generator',
      subtitle: 'Automated Knowledge Checks',
      description: 'Test your understanding, diagnose weak topics, and earn achievement trophies.',
      icon: CheckSquare,
      color: 'from-violet-600 to-purple-600',
      badge: 'Diagnosis',
      emoji: '📝'
    },
    {
      id: 'progress' as NavTab,
      title: 'My Progress',
      subtitle: 'Learning Analytics',
      description: 'Track your accuracy, mastery breakdown, study streaks, and quiz reports.',
      icon: BarChart3,
      color: 'from-cyan-600 to-blue-600',
      badge: 'Live Stats',
      emoji: '📊'
    },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12 animate-in fade-in duration-300">
      
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white p-6 sm:p-8 md:p-10 border border-indigo-800/40 shadow-xl">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-48 h-48 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-indigo-200">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>MathGuru AI Tutor • Available 24/7</span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
              {getGreeting()}, {name}! 👋
            </h1>
            
            <p className="text-sm sm:text-base text-indigo-200/90 font-medium">
              "Ready to master mathematics today? Let’s break down concepts step-by-step."
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2">
              <button
                onClick={() => onNavigate('teacher')}
                className="py-2.5 px-5 bg-white text-indigo-950 hover:bg-indigo-50 font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-black/20 active:scale-95 transition-all flex items-center gap-2"
              >
                <Bot className="w-4 h-4 text-indigo-600" />
                Ask MathGuru a Question
              </button>
              <button
                onClick={() => onNavigate('solve')}
                className="py-2.5 px-4 bg-indigo-800/80 hover:bg-indigo-700/80 text-white font-semibold text-xs sm:text-sm rounded-xl border border-indigo-600/40 active:scale-95 transition-all flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-pink-300" />
                Scan or Solve a Problem
              </button>
            </div>
          </div>

          {/* Quick Metrics Badge Column */}
          <div className="grid grid-cols-2 gap-3 bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 min-w-[240px]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-400 flex items-center justify-center">
                <Flame className="w-5 h-5 fill-amber-400" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-indigo-200">Daily Streak</p>
                <p className="text-lg font-black text-white">{userProfile?.streak || 1} Days</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 flex items-center justify-center">
                <Zap className="w-5 h-5 fill-indigo-400" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-indigo-200">Total XP</p>
                <p className="text-lg font-black text-white">{userProfile?.xp || 0}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-400 flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-indigo-200">Problems Solved</p>
                <p className="text-lg font-black text-white">{userProfile?.totalSolved || 0}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-400/30 text-purple-300 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-indigo-200">Accuracy</p>
                <p className="text-lg font-black text-white">{userProfile?.accuracy || 100}%</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Learning Goal & Daily Challenge Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Today's Learning Goal */}
        <div className="md:col-span-2 p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Target className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Today's Learning Goal</h3>
              </div>
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 rounded-full border border-indigo-100 dark:border-indigo-900">
                {userProfile?.level || 'Intermediate'} Track
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              {userProfile?.learningGoals || 'Solve 3 linear and quadratic equation problems and review the Pythagorean theorem.'}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Target: 3 questions completed today</span>
            <button
              onClick={() => onNavigate('practice')}
              className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
            >
              Start Session <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Daily Quick Math Challenge */}
        <div className="p-5 bg-linear-to-br from-amber-500/10 via-orange-500/5 to-transparent dark:from-amber-950/30 dark:to-slate-900 rounded-2xl border border-amber-200/80 dark:border-amber-900/60 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase font-extrabold tracking-wider text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800">
                Daily Challenge
              </span>
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" /> +50 XP
              </span>
            </div>

            <h4 className="font-bold text-xs text-slate-900 dark:text-white mt-2">Solve for $x$:</h4>
            <div className="p-2.5 my-2 rounded-xl bg-white dark:bg-slate-800 border border-amber-200/60 dark:border-slate-700 text-center font-semibold text-indigo-950 dark:text-indigo-200">
              <InlineMath latex="3(2x - 4) = 18" />
            </div>
          </div>

          <button
            onClick={() => {
              if (onSelectQuickSolve) {
                onSelectQuickSolve('Solve 3(2x - 4) = 18 step by step');
              } else {
                onNavigate('solve');
              }
            }}
            className="w-full mt-2 py-2 px-3 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-xs active:scale-95 transition-all text-center"
          >
            Solve Challenge Step-by-Step
          </button>
        </div>

      </div>

      {/* Main Feature Cards Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Mathematics Hub</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Everything you need to conquer math step-by-step</p>
          </div>
          <button 
            onClick={() => onNavigate('path')}
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
          >
            <Compass className="w-3.5 h-3.5" /> View Full Roadmap
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                onClick={() => onNavigate(card.id)}
                className="group relative p-5 bg-white dark:bg-slate-900 hover:bg-slate-50/80 dark:hover:bg-slate-850 rounded-2xl border border-slate-200/90 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700/60 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-11 h-11 rounded-xl bg-linear-to-tr ${card.color} flex items-center justify-center text-white shadow-md shadow-indigo-500/15 group-hover:scale-105 transition-transform`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-200/60 dark:border-slate-700">
                      {card.badge}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-base">{card.emoji}</span>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {card.title}
                    </h3>
                  </div>

                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-2">
                    {card.subtitle}
                  </p>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                  <span>Open Module</span>
                  <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Solved Questions Section */}
      {solvedQuestions.length > 0 && (
        <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Recent Solved Questions</h3>
            </div>
            <button
              onClick={() => onNavigate('progress')}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View All ({solvedQuestions.length})
            </button>
          </div>

          <div className="space-y-2.5">
            {solvedQuestions.slice(0, 3).map((q) => (
              <div
                key={q.id}
                onClick={() => onNavigate('solve')}
                className="p-3.5 bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 rounded-xl border border-slate-200/80 dark:border-slate-700/60 cursor-pointer flex items-center justify-between gap-4 transition-colors"
              >
                <div className="space-y-1 overflow-hidden">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300">
                      {q.topic || 'Math'}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {new Date(q.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                    {q.question}
                  </p>
                </div>
                
                <div className="text-right shrink-0">
                  <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 block">
                    {q.finalAnswer}
                  </span>
                  <span className="text-[10px] text-slate-400">Solved</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
