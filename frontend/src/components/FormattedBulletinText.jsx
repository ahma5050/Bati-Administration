const ALIGN_CLASS_MAP = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
  justify: 'text-justify',
};

const SIZE_CLASS_MAP = {
  sm: 'text-[12.5px] sm:text-[13px]',
  base: 'text-[13px] sm:text-[13.5px]',
  lg: 'text-[14.5px] sm:text-[15.5px]',
};

const LEADING_CLASS_MAP = {
  snug: 'leading-snug',
  relaxed: 'leading-relaxed',
  loose: 'leading-loose',
};

function parseInlineTokens(text, keyPrefix) {
  const nodes = [];
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|==[^=]+==)/g;
  let lastIdx = 0;
  let match;
  let partIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      nodes.push(text.slice(lastIdx, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={`${keyPrefix}-b-${partIdx++}`} className="font-bold">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('==') && token.endsWith('==')) {
      nodes.push(
        <mark
          key={`${keyPrefix}-h-${partIdx++}`}
          className="px-1 py-0.5 rounded bg-amber-300/35 dark:bg-amber-400/20 text-amber-950 dark:text-amber-200 border border-amber-500/30 font-semibold"
        >
          {token.slice(2, -2)}
        </mark>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={`${keyPrefix}-i-${partIdx++}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else {
      nodes.push(token);
    }
    lastIdx = tokenRegex.lastIndex;
  }

  if (lastIdx < text.length) {
    nodes.push(text.slice(lastIdx));
  }
  return nodes;
}

/**
 * XSS-safe formatted bulletin content renderer supporting editorial alignment,
 * justification, text scale, line spacing, headings, callouts, lists, and highlights.
 */
export default function FormattedBulletinText({
  content = '',
  formatting = {},
  clamped = false,
  className = '',
  overrideSizeClass = '',
}) {
  const alignClass = ALIGN_CLASS_MAP[formatting?.align] || 'text-left';
  const sizeClass = overrideSizeClass || SIZE_CLASS_MAP[formatting?.fontSize] || SIZE_CLASS_MAP.base;
  const leadingClass = LEADING_CLASS_MAP[formatting?.lineSpacing] || LEADING_CLASS_MAP.relaxed;
  const useDropCap = Boolean(formatting?.dropCap) && !clamped;

  const rawText = String(content || '');

  if (clamped) {
    const flattened = rawText
      .replace(/^#{1,3}\s+/gm, '')
      .replace(/^>\s+/gm, '')
      .replace(/^---$/gm, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/==([^=]+)==/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1');
    return (
      <p className={`${alignClass} ${sizeClass} ${leadingClass} whitespace-pre-line line-clamp-3 ${className}`}>
        {flattened}
      </p>
    );
  }

  const lines = rawText.split(/\r?\n/);
  const firstParagraphIdx = useDropCap
    ? lines.findIndex((raw) => {
        const t = raw.trim();
        return (
          t &&
          t !== '---' &&
          t !== '***' &&
          !t.startsWith('## ') &&
          !t.startsWith('> ') &&
          !t.startsWith('- ') &&
          !t.startsWith('• ') &&
          !/^\d+\.\s+/.test(t)
        );
      })
    : -1;

  return (
    <div className={`space-y-1.5 ${alignClass} ${sizeClass} ${leadingClass} ${className}`}>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={`sp-${idx}`} className="h-1.5" />;
        }

        if (trimmed === '---' || trimmed === '***') {
          return <hr key={`hr-${idx}`} className="border-slate-200 dark:border-slate-800/80 my-2" />;
        }

        if (trimmed.startsWith('## ')) {
          return (
            <h4
              key={`h-${idx}`}
              className="text-[1.15em] font-extrabold tracking-tight text-indigo-700 dark:text-indigo-300 pt-1"
            >
              {parseInlineTokens(trimmed.slice(3), `h-${idx}`)}
            </h4>
          );
        }

        if (trimmed.startsWith('> ')) {
          return (
            <blockquote
              key={`q-${idx}`}
              className="border-l-2 border-indigo-500/80 dark:border-indigo-400/80 pl-3 py-0.5 italic text-slate-700 dark:text-slate-300 bg-indigo-500/5 rounded-r-lg"
            >
              {parseInlineTokens(trimmed.slice(2), `q-${idx}`)}
            </blockquote>
          );
        }

        if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
          return (
            <div key={`ul-${idx}`} className="flex items-start gap-2 text-left">
              <span className="text-indigo-600 dark:text-indigo-400 font-bold select-none shrink-0">•</span>
              <span className={`flex-1 min-w-0 ${alignClass}`}>
                {parseInlineTokens(trimmed.slice(2), `ul-${idx}`)}
              </span>
            </div>
          );
        }

        const numMatch = trimmed.match(/^(\d+\.)\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={`ol-${idx}`} className="flex items-start gap-2 text-left">
              <span className="text-indigo-600 dark:text-indigo-400 font-mono font-bold text-[0.82em] pt-0.5 shrink-0">
                {numMatch[1]}
              </span>
              <span className={`flex-1 min-w-0 ${alignClass}`}>
                {parseInlineTokens(numMatch[2], `ol-${idx}`)}
              </span>
            </div>
          );
        }

        const applyDropCap = useDropCap && idx === firstParagraphIdx;

        return (
          <p
            key={`p-${idx}`}
            className={
              applyDropCap
                ? 'first-letter:text-2xl first-letter:font-black first-letter:text-indigo-400 first-letter:mr-1 first-letter:float-left first-letter:leading-none'
                : undefined
            }
          >
            {parseInlineTokens(line, `p-${idx}`)}
          </p>
        );
      })}
    </div>
  );
}
