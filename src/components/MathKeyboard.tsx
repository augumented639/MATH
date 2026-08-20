import React from 'react';

interface MathKeyboardProps {
  onInsert: (symbol: string) => void;
  className?: string;
}

export const MathKeyboard: React.FC<MathKeyboardProps> = ({ onInsert, className = '' }) => {
  const symbols = [
    { label: 'x²', insert: '^2', tip: 'Squared' },
    { label: 'xⁿ', insert: '^{n}', tip: 'Power' },
    { label: '√x', insert: '\\sqrt{x}', tip: 'Square Root' },
    { label: 'a/b', insert: '\\frac{a}{b}', tip: 'Fraction' },
    { label: 'π', insert: '\\pi', tip: 'Pi' },
    { label: 'θ', insert: '\\theta', tip: 'Theta' },
    { label: '±', insert: '\\pm', tip: 'Plus-minus' },
    { label: '≤', insert: '\\le', tip: 'Less than or equal' },
    { label: '≥', insert: '\\ge', tip: 'Greater than or equal' },
    { label: '≠', insert: '\\neq', tip: 'Not equal' },
    { label: '×', insert: '\\times', tip: 'Multiply' },
    { label: '÷', insert: '\\div', tip: 'Divide' },
    { label: '∫', insert: '\\int_{a}^{b}', tip: 'Integral' },
    { label: 'd/dx', insert: '\\frac{d}{dx}', tip: 'Derivative' },
    { label: 'lim', insert: '\\lim_{x \\to 0}', tip: 'Limit' },
    { label: '∑', insert: '\\sum_{i=1}^{n}', tip: 'Summation' },
    { label: '∞', insert: '\\infty', tip: 'Infinity' },
    { label: 'sin', insert: '\\sin(', tip: 'Sine' },
    { label: 'cos', insert: '\\cos(', tip: 'Cosine' },
    { label: 'tan', insert: '\\tan(', tip: 'Tangent' },
  ];

  return (
    <div className={`flex flex-wrap items-center gap-1.5 p-2 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60 ${className}`}>
      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1 select-none">Math Keypad:</span>
      {symbols.map((item, idx) => (
        <button
          key={idx}
          type="button"
          onClick={() => onInsert(item.insert)}
          title={item.tip}
          className="px-2.5 py-1 text-xs font-mono font-medium bg-white dark:bg-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-900/40 text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-300 rounded-lg border border-slate-200/80 dark:border-slate-600/70 shadow-xs active:scale-95 transition-all"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
};
