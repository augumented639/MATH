import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Difficulty, QuizQuestion, QuizResult } from '../types';
import { 
  CheckSquare, 
  Sparkles, 
  Clock, 
  Trophy, 
  AlertCircle, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  ArrowRight, 
  Zap, 
  BarChart2, 
  BookOpen 
} from 'lucide-react';
import { MathText, InlineMath } from '../lib/mathRenderer';

const QUIZ_TOPICS = [
  'General Mathematics Review',
  'Algebra Fundamentals & Factoring',
  'Linear & Quadratic Equations',
  'Geometry & Triangles',
  'Trigonometric Identities',
  'Calculus: Derivatives & Limits',
  'Statistics & Probability'
];

export const QuizGenerator: React.FC = () => {
  const { userProfile, saveQuizResult, awardXP } = useAuth();

  const [topic, setTopic] = useState(QUIZ_TOPICS[0]);
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [questionCount, setQuestionCount] = useState<number>(5);
  
  // Quiz active state
  const [quizStarted, setQuizStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [timerActive, setTimerActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Result state
  const [quizSummary, setQuizSummary] = useState<QuizResult | null>(null);

  // Timer countdown
  useEffect(() => {
    let interval: any;
    if (quizStarted && timerActive && timeRemaining > 0 && !quizSummary) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(interval);
            finishQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [quizStarted, timerActive, timeRemaining, quizSummary]);

  const startQuiz = async () => {
    setLoading(true);
    setError(null);
    setSelectedAnswers({});
    setCurrentIndex(0);
    setQuizSummary(null);

    try {
      const res = await fetch('/api/math/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          difficulty,
          count: questionCount
        })
      });

      if (!res.ok) throw new Error('Quiz generation service error');
      const data = await res.json();
      
      const qList: QuizQuestion[] = Array.isArray(data) ? data : data.questions || [];
      if (qList.length === 0) throw new Error('No questions returned');

      setQuestions(qList);
      setTimeRemaining(questionCount * 90); // 90 seconds per question
      setTimerActive(true);
      setQuizStarted(true);
    } catch (err: any) {
      setError('Could not generate custom quiz. Using standard curriculum test questions.');
      
      // Fallback 5-question test
      const fallbackQuestions: QuizQuestion[] = [
        {
          id: 'q1',
          question: 'Solve for x: $2x + 6 = 14$',
          options: ['$x = 3$', '$x = 4$', '$x = 5$', '$x = 10$'],
          correctIndex: 1,
          explanation: '$2x = 8 \\implies x = 4$'
        },
        {
          id: 'q2',
          question: 'What is the value of $\\sqrt{144} + 5^2$?',
          options: ['27', '37', '49', '50'],
          correctIndex: 1,
          explanation: '$\\sqrt{144} = 12$, $5^2 = 25$, $12 + 25 = 37$'
        },
        {
          id: 'q3',
          question: 'Factor $x^2 - 9$ completely:',
          options: ['$(x - 3)^2$', '$(x + 3)(x - 3)$', '$(x + 9)(x - 1)$', '$(x - 9)(x + 1)$'],
          correctIndex: 1,
          explanation: 'Difference of squares: $a^2 - b^2 = (a-b)(a+b)$'
        },
        {
          id: 'q4',
          question: 'If a triangle has sides $3$, $4$, and $c$, what is $c$ for a right triangle?',
          options: ['5', '6', '7', '8'],
          correctIndex: 0,
          explanation: '$3^2 + 4^2 = 9 + 16 = 25 = 5^2$'
        },
        {
          id: 'q5',
          question: 'What is the derivative $\\frac{d}{dx}(3x^2)$?',
          options: ['$3x$', '$6x$', '$6x^2$', '$9x$'],
          correctIndex: 1,
          explanation: 'Power rule: $\\frac{d}{dx}(a x^n) = a \\cdot n \\cdot x^{n-1} = 6x$'
        }
      ];

      setQuestions(fallbackQuestions);
      setTimeRemaining(questionCount * 90);
      setTimerActive(true);
      setQuizStarted(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = (optIndex: number) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [currentIndex]: optIndex
    }));
  };

  const finishQuiz = async () => {
    setTimerActive(false);

    let correctCount = 0;
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        correctCount++;
      }
    });

    const calculatedScore = Math.round((correctCount / questions.length) * 100);
    const xpGained = correctCount * 20 + 20;

    // Diagnose strengths & weaknesses
    const weakList = calculatedScore < 80 ? [`${topic} advanced step manipulation`] : [];
    const strengthList = calculatedScore >= 60 ? [`${topic} foundational properties`] : [];

    const result: QuizResult = {
      id: 'quiz_' + Date.now(),
      userId: userProfile?.userId || 'guest',
      topic,
      difficulty,
      totalQuestions: questions.length,
      correctCount,
      score: calculatedScore,
      weakTopics: weakList,
      strengths: strengthList,
      questions,
      completedAt: new Date().toISOString()
    };

    setQuizSummary(result);
    await saveQuizResult(result);
    awardXP(xpGained, `Completed ${topic} Quiz with score ${calculatedScore}%`);
  };

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="p-6 bg-linear-to-r from-violet-900 via-purple-950 to-slate-900 rounded-3xl text-white border border-violet-800/40 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-xs font-semibold text-violet-200">
              <CheckSquare className="w-3 h-3 text-violet-300" />
              <span>Assessment & Diagnostics</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">AI Mathematics Quiz Generator</h1>
            <p className="text-xs text-violet-200/80">
              Generate timed knowledge checks, diagnose weak spots, and earn trophy badges.
            </p>
          </div>
        </div>
      </div>

      {/* Quiz Configuration Panel (when not started or when resetting) */}
      {!quizStarted && !quizSummary && (
        <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Select Quiz Topic
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full py-2.5 px-3 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium focus:ring-2 focus:ring-violet-500 text-slate-900 dark:text-white"
              >
                {QUIZ_TOPICS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Difficulty Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDifficulty(d)}
                      className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                        difficulty === d
                          ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  Number of Questions
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[5, 10].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setQuestionCount(count)}
                      className={`py-2 text-xs font-bold rounded-xl border transition-all ${
                        questionCount === count
                          ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {count} Questions
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl flex items-center gap-2 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            onClick={startQuiz}
            disabled={loading}
            className="w-full py-3.5 bg-linear-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-bold text-sm rounded-2xl shadow-md shadow-violet-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Generating {topic} Quiz...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Begin Assessment ({questionCount} Questions)</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Active Quiz Session */}
      {quizStarted && !quizSummary && questions.length > 0 && (
        <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-6">
          
          {/* Top Progress & Timer Bar */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300 font-bold">
                {topic}
              </span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-xl font-mono text-xs font-bold">
              <Clock className="w-3.5 h-3.5 text-violet-500" />
              <span>{formatTimer(timeRemaining)}</span>
            </div>
          </div>

          {/* Question Body */}
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 font-medium text-sm sm:text-base text-slate-900 dark:text-white leading-relaxed">
            <MathText content={questions[currentIndex].question} />
          </div>

          {/* Multiple Choice Option Buttons */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Select Answer:</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {questions[currentIndex].options.map((opt, idx) => {
                const isSelected = selectedAnswers[currentIndex] === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectAnswer(idx)}
                    className={`p-4 rounded-2xl border text-left text-xs sm:text-sm font-medium transition-all flex items-center gap-3 ${
                      isSelected
                        ? 'bg-violet-50 dark:bg-violet-950/60 border-violet-600 text-violet-900 dark:text-violet-200 font-bold shadow-xs'
                        : 'bg-white dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <MathText content={opt} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="py-2 px-4 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl disabled:opacity-40"
            >
              Previous
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex(prev => prev + 1)}
                className="py-2 px-5 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={finishQuiz}
                className="py-2.5 px-6 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Submit & View Results</span>
              </button>
            )}
          </div>

        </div>
      )}

      {/* Quiz Completion & Weak Topic Diagnosis */}
      {quizSummary && (
        <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md space-y-6 animate-in slide-in-from-bottom-2 duration-300">
          
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800 text-center sm:text-left">
            <div>
              <span className="text-[10px] uppercase font-bold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950 px-2.5 py-1 rounded-full border border-violet-200 dark:border-violet-900">
                Assessment Report
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                {quizSummary.topic}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Completed on {new Date(quizSummary.completedAt).toLocaleDateString()}
              </p>
            </div>

            {/* Score Pill */}
            <div className="flex items-center gap-3 bg-violet-50 dark:bg-violet-950/40 p-4 rounded-2xl border border-violet-200 dark:border-violet-800">
              <div className="w-12 h-12 rounded-xl bg-violet-600 text-white flex items-center justify-center shadow-xs">
                <Trophy className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="text-[11px] font-bold uppercase text-violet-700 dark:text-violet-300">Final Score</p>
                <p className="text-2xl font-black text-violet-900 dark:text-white">
                  {quizSummary.score}% ({quizSummary.correctCount}/{quizSummary.totalQuestions})
                </p>
              </div>
            </div>
          </div>

          {/* Strengths & Weaknesses Analysis */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200 dark:border-emerald-900 space-y-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Strengths Identified
              </h4>
              <p className="text-xs text-slate-800 dark:text-slate-200 font-medium">
                Strong understanding of foundational {quizSummary.topic} equations and computational flow.
              </p>
            </div>

            <div className="p-4 bg-amber-50/70 dark:bg-amber-950/30 rounded-2xl border border-amber-200 dark:border-amber-900 space-y-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                Focus Recommendations
              </h4>
              <p className="text-xs text-slate-800 dark:text-slate-200 font-medium">
                {quizSummary.score < 80
                  ? 'Review multi-step algebraic operations and practice with hint mode.'
                  : 'Great job! Challenge yourself with Expert difficulty next.'}
              </p>
            </div>
          </div>

          {/* Full Question Review */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Detailed Question Review
            </h4>

            <div className="space-y-3">
              {quizSummary.questions.map((q, idx) => {
                const userAns = selectedAnswers[idx];
                const isCorrect = userAns === q.correctIndex;

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border space-y-2 ${
                      isCorrect
                        ? 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800'
                        : 'bg-rose-50/30 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Question #{idx + 1}
                      </span>
                      {isCorrect ? (
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" /> Incorrect
                        </span>
                      )}
                    </div>

                    <div className="text-xs sm:text-sm font-medium text-slate-900 dark:text-white">
                      <MathText content={q.question} />
                    </div>

                    <div className="text-xs space-y-1 text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                      <p>
                        <span className="font-semibold text-slate-700 dark:text-slate-300">Correct Answer: </span>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {q.options[q.correctIndex]}
                        </span>
                      </p>
                      {q.explanation && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                          <span className="font-semibold">Reasoning: </span>
                          <MathText content={q.explanation} />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setQuizStarted(false);
                setQuizSummary(null);
              }}
              className="py-2.5 px-5 bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs rounded-xl shadow-md active:scale-95 transition-all flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Take Another Quiz</span>
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
