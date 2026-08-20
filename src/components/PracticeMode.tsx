import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Difficulty } from '../types';
import { 
  Dumbbell, 
  Sparkles, 
  Lightbulb, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  RotateCcw, 
  Zap, 
  Award,
  HelpCircle
} from 'lucide-react';
import { MathText, InlineMath } from '../lib/mathRenderer';

const PRACTICE_TOPICS = [
  'Fractions & Arithmetic',
  'Percentages & Ratios',
  'Linear Equations',
  'Quadratic Equations',
  'Polynomials & Factoring',
  'Pythagorean Theorem & Triangles',
  'Circles, Area & Volume',
  'Trigonometric Ratios',
  'Limits & Derivatives',
  'Integrals & Antiderivatives',
  'Descriptive Statistics & Mean',
  'Probability & Permutations'
];

interface PracticeModeProps {
  initialTopic?: string;
}

export const PracticeMode: React.FC<PracticeModeProps> = ({ initialTopic }) => {
  const { userProfile, awardXP, saveSolvedQuestion } = useAuth();

  const [topic, setTopic] = useState(initialTopic || 'Linear Equations');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [loading, setLoading] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<{
    id: string;
    question: string;
    topic: string;
    difficulty: Difficulty;
    options: string[];
    correctIndex: number;
    explanation: string;
    hints: string[];
  } | null>(null);

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [earnedXP, setEarnedXP] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchQuestion = async () => {
    setLoading(true);
    setError(null);
    setSelectedOption(null);
    setIsAnswered(false);
    setRevealedHints(0);
    setEarnedXP(null);

    try {
      const res = await fetch('/api/math/practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          difficulty,
          count: 1
        })
      });

      if (!res.ok) throw new Error('Practice service error');
      const data = await res.json();
      const q = Array.isArray(data) ? data[0] : data;
      setCurrentQuestion(q);
    } catch (err: any) {
      setError('Could not load practice problem. Generating fallback problem...');
      // Fallback sample question
      setCurrentQuestion({
        id: 'fallback_1',
        question: 'Solve for x: $3x - 7 = 14$',
        topic: 'Linear Equations',
        difficulty: 'Medium',
        options: ['$x = 5$', '$x = 7$', '$x = 8$', '$x = 21$'],
        correctIndex: 1,
        explanation: 'Add 7 to both sides: $3x = 21$. Then divide by 3: $x = 7$.',
        hints: ['Hint 1: Add 7 to both sides.', 'Hint 2: Divide both sides by 3.']
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (idx: number) => {
    if (isAnswered || !currentQuestion) return;
    setSelectedOption(idx);
    setIsAnswered(true);

    const isCorrect = idx === currentQuestion.correctIndex;
    const xpToAdd = isCorrect ? 25 : 5;
    setEarnedXP(xpToAdd);
    awardXP(xpToAdd, isCorrect ? 'Solved practice problem correctly' : 'Attempted practice problem');

    // Save to solved questions history
    saveSolvedQuestion({
      question: currentQuestion.question,
      topic: currentQuestion.topic || topic,
      difficulty: currentQuestion.difficulty || difficulty,
      steps: [
        {
          stepNumber: 1,
          title: 'Practice Solution',
          explanation: currentQuestion.explanation
        }
      ],
      finalAnswer: currentQuestion.options[currentQuestion.correctIndex],
      isCorrect,
      score: isCorrect ? 100 : 0
    });
  };

  const handleRevealNextHint = () => {
    if (currentQuestion && revealedHints < currentQuestion.hints.length) {
      setRevealedHints(prev => prev + 1);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="p-6 bg-linear-to-r from-amber-900 via-orange-950 to-slate-900 rounded-3xl text-white border border-amber-800/40 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-xs font-semibold text-amber-200">
              <Dumbbell className="w-3 h-3 text-amber-300" />
              <span>Adaptive Skill Training</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">Interactive Math Practice Mode</h1>
            <p className="text-xs text-amber-200/80">
              Solve dynamic questions at your level, unlock Socratic hints, and earn XP.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto font-mono text-xs font-bold bg-white/10 px-3 py-1.5 rounded-xl border border-white/15">
            <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span>XP: {userProfile?.xp || 0}</span>
          </div>
        </div>
      </div>

      {/* Configuration Selectors */}
      <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Select Mathematics Topic
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={loading}
              className="w-full py-2.5 px-3 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-amber-500 text-slate-900 dark:text-white"
            >
              {PRACTICE_TOPICS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Difficulty Tier
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {(['Easy', 'Medium', 'Hard', 'Expert'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                    difficulty === d
                      ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={fetchQuestion}
          disabled={loading}
          className="w-full py-3 bg-linear-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold text-sm rounded-xl shadow-md shadow-amber-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Generating Practice Problem...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>{currentQuestion ? 'Generate New Practice Problem' : 'Start Practice Problem'}</span>
            </>
          )}
        </button>
      </div>

      {/* Question Card */}
      {currentQuestion && (
        <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-6 animate-in slide-in-from-bottom-2 duration-300">
          
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              {currentQuestion.topic} • {currentQuestion.difficulty}
            </span>
            {currentQuestion.hints && currentQuestion.hints.length > 0 && !isAnswered && (
              <button
                type="button"
                onClick={handleRevealNextHint}
                disabled={revealedHints >= currentQuestion.hints.length}
                className="text-xs font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 disabled:opacity-40"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>{revealedHints === 0 ? 'Need a Hint?' : `Hint (${revealedHints}/${currentQuestion.hints.length})`}</span>
              </button>
            )}
          </div>

          {/* Question Statement */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 font-medium text-sm sm:text-base text-slate-900 dark:text-white leading-relaxed">
            <MathText content={currentQuestion.question} />
          </div>

          {/* Hints if revealed */}
          {revealedHints > 0 && (
            <div className="p-4 bg-amber-50/70 dark:bg-amber-950/30 rounded-2xl border border-amber-200 dark:border-amber-900 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5" /> Unlocked Hints
              </h4>
              {currentQuestion.hints.slice(0, revealedHints).map((h, i) => (
                <p key={i} className="text-xs text-slate-800 dark:text-slate-200 font-medium">
                  {h}
                </p>
              ))}
            </div>
          )}

          {/* Multiple Choice Options */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Choose Your Answer:</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQuestion.options.map((option, idx) => {
                let btnStyle = 'bg-white dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750';

                if (isAnswered) {
                  if (idx === currentQuestion.correctIndex) {
                    btnStyle = 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border-emerald-500 font-bold shadow-xs';
                  } else if (idx === selectedOption) {
                    btnStyle = 'bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 border-rose-500 font-bold';
                  } else {
                    btnStyle = 'bg-slate-50 dark:bg-slate-800/40 text-slate-400 border-slate-200 dark:border-slate-800 opacity-60';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    disabled={isAnswered}
                    className={`p-4 rounded-2xl border text-left text-xs sm:text-sm transition-all flex items-center justify-between gap-3 ${btnStyle}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <MathText content={option} />
                    </div>

                    {isAnswered && idx === currentQuestion.correctIndex && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )}
                    {isAnswered && idx === selectedOption && idx !== currentQuestion.correctIndex && (
                      <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Feedback & Step Explanation after answering */}
          {isAnswered && (
            <div className={`p-5 rounded-2xl border animate-in fade-in duration-300 space-y-3 ${
              selectedOption === currentQuestion.correctIndex
                ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {selectedOption === currentQuestion.correctIndex ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      <span className="font-extrabold text-sm text-emerald-900 dark:text-emerald-200">
                        Spot on! Correct answer. (+{earnedXP} XP)
                      </span>
                    </>
                  ) : (
                    <>
                      <HelpCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                      <span className="font-extrabold text-sm text-amber-900 dark:text-amber-200">
                        You're very close! Let's check the step breakdown. (+{earnedXP} XP)
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium pl-1">
                <p className="font-bold text-slate-900 dark:text-white mb-1">Step-by-Step Explanation:</p>
                <MathText content={currentQuestion.explanation} />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={fetchQuestion}
                  className="py-2.5 px-5 bg-linear-to-r from-amber-600 to-orange-600 hover:from-amber-500 text-white font-bold text-xs rounded-xl shadow-xs active:scale-95 transition-all flex items-center gap-2"
                >
                  <span>Next Practice Problem</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
