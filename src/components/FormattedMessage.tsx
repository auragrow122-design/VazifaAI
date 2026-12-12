import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

function renderInlineSegments(text: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-[#1C1B19] text-[#F2EFE9] dark:bg-[#11100F] dark:text-[#F5EFE6] font-mono text-[0.88em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#191918] dark:text-[#F2EFE9]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function CodeBlock({
  language,
  code,
  copyLabel,
  copiedLabel,
}: {
  language: string;
  code: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="my-3 rounded-2xl overflow-hidden bg-[#141413] border border-[#2D2B27] text-[#F2EFE9] shadow-sm">
      <div className="px-4 py-2 bg-[#1D1C1A] border-b border-[#2D2B27] flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] font-medium text-[#A8A296]">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="min-h-[28px] px-2 py-1 rounded-lg text-[11px] font-medium text-[#D5D0C5] hover:text-white hover:bg-[#2B2926] flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span>{copiedLabel}</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>{copyLabel}</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto font-mono text-[13px] leading-relaxed text-[#F2EFE9]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

type Block =
  | { type: 'code'; language: string; content: string }
  | { type: 'text'; content: string };

function splitBlocks(raw: string): Block[] {
  const blocks: Block[] = [];
  const fenceRegex = /```([a-zA-Z0-9_+-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = fenceRegex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      blocks.push({
        type: 'text',
        content: raw.slice(lastIndex, match.index),
      });
    }
    blocks.push({
      type: 'code',
      language: match[1].trim(),
      content: match[2].replace(/\n$/, ''),
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < raw.length) {
    blocks.push({
      type: 'text',
      content: raw.slice(lastIndex),
    });
  }

  return blocks;
}

export function FormattedMessage({
  content,
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
}: {
  content: string;
  copyLabel?: string;
  copiedLabel?: string;
}) {
  const blocks = splitBlocks(content);

  return (
    <div className="space-y-2.5 text-[15px] leading-relaxed text-[#2C2B28] dark:text-[#DFDBD2]">
      {blocks.map((block, blockIdx) => {
        if (block.type === 'code') {
          return (
            <CodeBlock
              key={blockIdx}
              language={block.language}
              code={block.content}
              copyLabel={copyLabel}
              copiedLabel={copiedLabel}
            />
          );
        }

        const lines = block.content.split('\n');
        return (
          <div key={blockIdx} className="space-y-2">
            {lines.map((rawLine, index) => {
              const line = rawLine.trim();
              if (!line) {
                return <div key={index} className="h-1" />;
              }

              if (line === '---' || line === '***') {
                return (
                  <hr
                    key={index}
                    className="my-2 border-[#E6E2D8] dark:border-[#35332F]"
                  />
                );
              }

              if (line.startsWith('### ')) {
                return (
                  <h4
                    key={index}
                    className="text-sm font-semibold text-[#191918] dark:text-[#F2EFE9] pt-1"
                  >
                    {renderInlineSegments(line.slice(4))}
                  </h4>
                );
              }

              if (line.startsWith('## ') || line.startsWith('# ')) {
                const clean = line.replace(/^#{1,3}\s+/, '');
                return (
                  <h3
                    key={index}
                    className="text-base font-bold text-[#191918] dark:text-[#F2EFE9] pt-1.5"
                  >
                    {renderInlineSegments(clean)}
                  </h3>
                );
              }

              if (line.startsWith('> ')) {
                return (
                  <div
                    key={index}
                    className="px-3.5 py-2 rounded-xl bg-[#F3F1EC] dark:bg-[#262522] text-sm text-[#4B4842] dark:text-[#D5D0C5]"
                  >
                    {renderInlineSegments(line.slice(2))}
                  </div>
                );
              }

              const numberedMatch = line.match(/^(\d+[.)])\s+(.*)$/);
              if (numberedMatch) {
                return (
                  <div key={index} className="flex items-start gap-2.5 pl-0.5">
                    <span className="font-mono text-xs font-semibold text-[#C96442] dark:text-[#D97757] mt-1 shrink-0 tabular-nums">
                      {numberedMatch[1]}
                    </span>
                    <p className="flex-1">{renderInlineSegments(numberedMatch[2])}</p>
                  </div>
                );
              }

              if (line.startsWith('- ') || line.startsWith('* ')) {
                return (
                  <div key={index} className="flex items-start gap-2.5 pl-1">
                    <span className="text-[#9C978E] mt-0.5 shrink-0">•</span>
                    <p className="flex-1">{renderInlineSegments(line.slice(2))}</p>
                  </div>
                );
              }

              return <p key={index}>{renderInlineSegments(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}
