import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart3, 
  Flame, 
  Zap, 
  Target, 
  Award, 
  CheckCircle2, 
  AlertCircle, 
  Clock, 
  BookOpen, 
  HelpCircle,
  Eye,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { MathText, InlineMath } from '../lib/mathRenderer';
import { SolvedQuestion, QuizResult } from '../types';

export const ProgressDashboard: React.FC = () => {
  const { userProfile, solvedQuestions, quizResults, achievements } = useAuth();

  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'history' | 'quizzes' | 'trophies'>('overview');
  const [selectedQuestionModal, setSelectedQuestionModal] = useState<SolvedQuestion | null>(null);

  // Topics mastery breakdown calculations
  const topicStats: Record<string, { total: number; correct: number }> = {};
  solvedQuestions.forEach(q => {
    const t = q.topic || 'General Math';
    if (!topicStats[t]) topicStats[t] = { total: 0, correct: 0 };
    topicStats[t].total++;
    if (q.isCorrect) topicStats[t].correct++;
  });

  const topicsList = Object.entries(topicStats).map(([name, stat]) => ({
    name,
    total: stat.total,
    accuracy: Math.round((stat.correct / stat.total) * 100)
  }));

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="p-6 sm:p-8 bg-linear-to-r from-cyan-900 via-blue-950 to-slate-900 rounded-3xl text-white border border-cyan-800/40 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-xs font-semibold text-cyan-200">
              <BarChart3 className="w-3 h-3 text-cyan-300" />
              <span>Student Performance Analytics</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">Mathematics Mastery & Progress</h1>
            <p className="text-xs text-cyan-200/80">
              Track your solved problem history, accuracy rate, daily study streaks, and trophy achievements.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white/10 p-3 rounded-2xl border border-white/15">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold text-base">
              Lv {userProfile?.level === 'Expert' ? 5 : userProfile?.level === 'Advanced' ? 4 : userProfile?.level === 'Intermediate' ? 3 : 1}
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-cyan-200">Current Rank</p>
              <p className="text-sm font-bold text-white">{userProfile?.level || 'Intermediate'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black text-sm">
            XP
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total XP Points</p>
            <p className="text-xl font-black text-slate-900 dark:text-white">{userProfile?.xp || 0}</p>
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center">
            <Flame className="w-6 h-6 fill-amber-500" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Streak</p>
            <p className="text-xl font-black text-slate-900 dark:text-white">{userProfile?.streak || 1} Days</p>
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Target className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Problems Solved</p>
            <p className="text-xl font-black text-slate-900 dark:text-white">{userProfile?.totalSolved || 0}</p>
          </div>
        </div>

        <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Overall Accuracy</p>
            <p className="text-xl font-black text-slate-900 dark:text-white">{userProfile?.accuracy || 100}%</p>
          </div>
        </div>
      </div>

      {/* Sub Tabs: Overview | Solved History | Quizzes | Trophies */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'overview', label: 'Mastery Breakdown' },
          { id: 'history', label: `Solved Problems (${solvedQuestions.length})` },
          { id: 'quizzes', label: `Quiz History (${quizResults.length})` },
          { id: 'trophies', label: `Trophies & Badges (${achievements.filter(a => a.unlocked).length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeSubTab === tab.id
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Topic Mastery Breakdown */}
      {activeSubTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-600" />
              Topic Accuracy & Mastery
            </h3>

            {topicsList.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                Solve problems in Practice Mode to view your dynamic topic mastery breakdown.
              </p>
            ) : (
              <div className="space-y-3">
                {topicsList.map((t) => (
                  <div key={t.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-800 dark:text-slate-200">{t.name} ({t.total} solved)</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">{t.accuracy}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-linear-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                        style={{ width: `${t.accuracy}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Socratic Diagnostics & Recommendations */}
          <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-emerald-600" />
              AI Tutor Diagnostic Feedback
            </h3>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-900 space-y-1">
                <p className="font-bold text-emerald-900 dark:text-emerald-300">Strong Competencies</p>
                <p className="text-slate-700 dark:text-slate-300">
                  You demonstrate steady problem resolution when breaking down linear systems and geometric formulas.
                </p>
              </div>

              <div className="p-3.5 bg-amber-50 dark:bg-amber-950/30 rounded-2xl border border-amber-200 dark:border-amber-900 space-y-1">
                <p className="font-bold text-amber-900 dark:text-amber-300">Suggested Next Focus</p>
                <p className="text-slate-700 dark:text-slate-300">
                  Try solving 3 Quadratic Factoring or Calculus Limit questions in Practice Mode with Hint Mode active.
                </p>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: Solved Problems History */}
      {activeSubTab === 'history' && (
        <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
              Solved Problem Notebook
            </h3>
            <span className="text-xs text-slate-400">{solvedQuestions.length} Total Records</span>
          </div>

          {solvedQuestions.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-400">
              No solved problems yet. Solve equations in Problem Solver or Practice Mode to log them here.
            </div>
          ) : (
            <div className="space-y-2.5">
              {solvedQuestions.map((q) => (
                <div
                  key={q.id}
                  onClick={() => setSelectedQuestionModal(q)}
                  className="p-4 bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/40 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 cursor-pointer flex items-center justify-between gap-4 transition-all group"
                >
                  <div className="space-y-1 overflow-hidden">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {q.topic || 'Algebra'}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(q.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {q.question}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 block">
                        {q.finalAnswer}
                      </span>
                      <span className="text-[10px] text-slate-400">Click to review</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Quiz History */}
      {activeSubTab === 'quizzes' && (
        <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
            Completed Assessments
          </h3>

          {quizResults.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-400">
              No completed quizzes yet. Generate a test in the Quiz Generator!
            </div>
          ) : (
            <div className="space-y-3">
              {quizResults.map((qr) => (
                <div
                  key={qr.id}
                  className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                        {qr.topic}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(qr.completedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Difficulty: {qr.difficulty} • {qr.correctCount}/{qr.totalQuestions} Questions Correct
                    </p>
                  </div>

                  <div className="px-3 py-1.5 bg-purple-50 dark:bg-purple-950/60 rounded-xl border border-purple-200 dark:border-purple-800 text-center font-bold text-sm text-purple-700 dark:text-purple-300">
                    {qr.score}%
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Trophies & Badges */}
      {activeSubTab === 'trophies' && (
        <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
            Academic Badges & Milestones
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {achievements.map((badge) => (
              <div
                key={badge.id}
                className={`p-4 rounded-3xl border text-center transition-all ${
                  badge.unlocked
                    ? 'bg-linear-to-b from-amber-50/70 to-orange-50/40 dark:from-amber-950/30 dark:to-orange-950/10 border-amber-200 dark:border-amber-800/80 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-50 grayscale'
                }`}
              >
                <div className={`w-12 h-12 mx-auto mb-3 rounded-2xl flex items-center justify-center ${
                  badge.unlocked ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                }`}>
                  <Award className="w-6 h-6" />
                </div>
                <h4 className="font-extrabold text-xs text-slate-900 dark:text-white mb-1">{badge.title}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">{badge.description}</p>
                {badge.unlocked && (
                  <span className="mt-2 inline-block px-2 py-0.5 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-bold text-[10px] rounded-full">
                    Unlocked
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Review Modal for Solved Problem */}
      {selectedQuestionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-xl max-h-[85vh] bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs font-bold uppercase text-indigo-600 dark:text-indigo-400">
                {selectedQuestionModal.topic} Review
              </span>
              <button
                onClick={() => setSelectedQuestionModal(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 text-xs font-bold px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
              >
                Close
              </button>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Problem:</p>
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800 rounded-2xl font-medium text-slate-900 dark:text-white text-xs sm:text-sm">
                <MathText content={selectedQuestionModal.question} />
              </div>
            </div>

            {selectedQuestionModal.steps && selectedQuestionModal.steps.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Solution Steps:</p>
                {selectedQuestionModal.steps.map((s, idx) => (
                  <div key={idx} className="p-3 bg-slate-50/70 dark:bg-slate-800/50 rounded-xl text-xs space-y-1">
                    <p className="font-bold text-slate-900 dark:text-white">{s.title || `Step ${idx + 1}`}</p>
                    <p className="text-slate-700 dark:text-slate-300">{s.explanation}</p>
                    {s.expression && <MathText content={s.expression} />}
                  </div>
                ))}
              </div>
            )}

            <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-900 dark:text-emerald-300">
              Final Answer: {selectedQuestionModal.finalAnswer}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
