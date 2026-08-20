import React from 'react';
import katex from 'katex';

interface MathTextProps {
  content: string;
  className?: string;
}

export const MathText: React.FC<MathTextProps> = ({ content, className = '' }) => {
  if (!content) return null;

  // Split content by $$...$$ (display mode) or $...$ (inline mode) or \(...\) / \[...\]
  const renderFormatted = () => {
    // Regex matching $$...$$, $...$, \[...\], \(...\)
    const regex = /(\$\$[\s\S]*?\$\$|\$[^\$\n]+?\$|\\\[[\s\S]*?\\\]|\\\([^\n]+?\\\))/g;
    const parts = content.split(regex);

    return parts.map((part, index) => {
      if (!part) return null;

      // Display math $$...$$ or \[...\]
      if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4) {
        const math = part.slice(2, -2).trim();
        try {
          const html = katex.renderToString(math, { displayMode: true, throwOnError: false });
          return (
            <div
              key={index}
              className="my-3 overflow-x-auto py-1 text-center"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return <pre key={index} className="my-2 p-2 font-mono text-sm bg-slate-100 dark:bg-slate-800 rounded">{math}</pre>;
        }
      }

      if (part.startsWith('\\[') && part.endsWith('\\]') && part.length > 4) {
        const math = part.slice(2, -2).trim();
        try {
          const html = katex.renderToString(math, { displayMode: true, throwOnError: false });
          return (
            <div
              key={index}
              className="my-3 overflow-x-auto py-1 text-center"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return <pre key={index} className="my-2 p-2 font-mono text-sm bg-slate-100 dark:bg-slate-800 rounded">{math}</pre>;
        }
      }

      // Inline math $...$ or \(...\)
      if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
        const math = part.slice(1, -1).trim();
        try {
          const html = katex.renderToString(math, { displayMode: false, throwOnError: false });
          return (
            <span
              key={index}
              className="inline-block px-1 align-baseline"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return <code key={index} className="font-mono px-1 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-xs">{math}</code>;
        }
      }

      if (part.startsWith('\\(') && part.endsWith('\\)') && part.length > 4) {
        const math = part.slice(2, -2).trim();
        try {
          const html = katex.renderToString(math, { displayMode: false, throwOnError: false });
          return (
            <span
              key={index}
              className="inline-block px-1 align-baseline"
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        } catch {
          return <code key={index} className="font-mono px-1 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-xs">{math}</code>;
        }
      }

      // Plain text with linebreaks and bold formatting
      return (
        <span key={index} className="whitespace-pre-wrap leading-relaxed">
          {renderInlineMarkdown(part)}
        </span>
      );
    });
  };

  return <div className={`math-content ${className}`}>{renderFormatted()}</div>;
};

// Simple bold / code helper for plain text segments
function renderInlineMarkdown(text: string): React.ReactNode {
  // Parse **bold** and *italic*
  const tokens = text.split(/(\*\*[^*]+?\*\*|\*[^*]+?\*|`[^`]+?`)/g);
  return tokens.map((token, i) => {
    if (token.startsWith('**') && token.endsWith('**')) {
      return <strong key={i} className="font-bold text-slate-900 dark:text-slate-100">{token.slice(2, -2)}</strong>;
    }
    if (token.startsWith('*') && token.endsWith('*')) {
      return <em key={i} className="italic text-slate-800 dark:text-slate-200">{token.slice(1, -1)}</em>;
    }
    if (token.startsWith('`') && token.endsWith('`')) {
      return <code key={i} className="px-1.5 py-0.5 rounded text-xs font-mono bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400">{token.slice(1, -1)}</code>;
    }
    return token;
  });
}

export const InlineMath: React.FC<{ latex: string; className?: string }> = ({ latex, className = '' }) => {
  try {
    const html = katex.renderToString(latex, { displayMode: false, throwOnError: false });
    return <span className={`inline-block align-baseline ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
  } catch {
    return <code className="font-mono text-xs">{latex}</code>;
  }
};

export const BlockMath: React.FC<{ latex: string; className?: string }> = ({ latex, className = '' }) => {
  try {
    const html = katex.renderToString(latex, { displayMode: true, throwOnError: false });
    return <div className={`my-2 overflow-x-auto ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
  } catch {
    return <pre className="p-2 font-mono text-sm bg-slate-100 dark:bg-slate-800 rounded">{latex}</pre>;
  }
};
