'use client';

import React from 'react';
import Link from 'next/link';

interface FormattedAiMarkdownProps {
  text: string;
  tone?: 'light' | 'dark';
  compact?: boolean;
}

function cleanAiText(raw: string): string {
  return String(raw || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/\r\n/g, '\n')
    .trim();
}

function renderInlineTokens(
  line: string,
  keyPrefix: string,
  tone: 'light' | 'dark'
): React.ReactNode[] {
  const tokenRegex =
    /(\[[^\]]+\]\([^)]+\)|\*\*[^*\n]+\*\*|__[^_\n]+__|`[^`\n]+`|\*[^*\n]+\*)/g;
  const parts = line.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;
    const k = `${keyPrefix}-${idx}`;

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, rawHref] = linkMatch;
      const href = rawHref.trim();
      const isInternal = href.startsWith('/') || href.startsWith('#');
      if (isInternal) {
        return (
          <Link
            key={k}
            href={href}
            className={
              tone === 'dark'
                ? 'inline-flex items-center rounded bg-emerald-500/20 px-1.5 py-0.5 font-semibold text-emerald-300 underline decoration-emerald-400/50 underline-offset-2 hover:bg-emerald-500/30'
                : 'inline-flex items-center rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-[#0A3B1E] underline decoration-emerald-600/40 underline-offset-2 hover:bg-emerald-100'
            }
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={k}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={
            tone === 'dark'
              ? 'font-semibold text-amber-300 underline underline-offset-2 hover:text-amber-200'
              : 'font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-900'
          }
        >
          {label}
        </a>
      );
    }

    const boldMatch = part.match(/^\*\*([^*]+)\*\*$/) || part.match(/^__([^_]+)__$/);
    if (boldMatch) {
      return (
        <strong
          key={k}
          className={tone === 'dark' ? 'font-bold text-white' : 'font-semibold text-slate-950'}
        >
          {boldMatch[1]}
        </strong>
      );
    }

    const codeMatch = part.match(/^`([^`]+)`$/);
    if (codeMatch) {
      return (
        <code
          key={k}
          className={
            tone === 'dark'
              ? 'rounded bg-white/10 px-1 py-0.5 font-mono text-[11px] text-amber-200'
              : 'rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px] text-slate-800'
          }
        >
          {codeMatch[1]}
        </code>
      );
    }

    const italicMatch = part.match(/^\*([^*]+)\*$/);
    if (italicMatch) {
      return (
        <em key={k} className="italic">
          {italicMatch[1]}
        </em>
      );
    }

    return <React.Fragment key={k}>{part}</React.Fragment>;
  });
}

function isTableRow(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith('|') && trimmed.endsWith('|') && trimmed.includes('|');
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  return /^\|[\s:|-]+\|$/.test(trimmed) && trimmed.includes('-');
}

function splitTableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

export function FormattedAiMarkdown({
  text,
  tone = 'light',
  compact = false,
}: FormattedAiMarkdownProps) {
  const normalized = cleanAiText(text);
  if (!normalized) return null;

  const lines = normalized.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  const baseTextCls = compact
    ? 'text-xs leading-relaxed'
    : 'text-xs sm:text-[13px] leading-relaxed';
  const bodyColorCls = tone === 'dark' ? 'text-slate-100' : 'text-slate-800';
  const headingColorCls = tone === 'dark' ? 'text-amber-300' : 'text-[#0A3B1E]';

  while (i < lines.length) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line) {
      i += 1;
      continue;
    }

    // Fenced code block
    if (line.startsWith('```')) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push(
        <pre
          key={`code-${i}`}
          className={
            tone === 'dark'
              ? 'overflow-x-auto rounded-lg border border-white/10 bg-black/50 p-2.5 font-mono text-[11px] text-emerald-200'
              : 'overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-2.5 font-mono text-[11px] text-emerald-200'
          }
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      blocks.push(
        <hr
          key={`hr-${i}`}
          className={tone === 'dark' ? 'border-white/15' : 'border-slate-200'}
        />
      );
      i += 1;
      continue;
    }

    // Markdown headings (#, ##, ###, ####)
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2];
      const sizeCls =
        level <= 2
          ? 'text-[13px] sm:text-sm font-bold tracking-tight pt-1'
          : 'text-xs font-bold uppercase tracking-wide pt-0.5';
      blocks.push(
        <div key={`h-${i}`} className={`${sizeCls} ${headingColorCls}`}>
          {renderInlineTokens(headingText, `h-${i}`, tone)}
        </div>
      );
      i += 1;
      continue;
    }

    // Markdown table (| col1 | col2 |)
    if (isTableRow(line)) {
      const tableLines: string[] = [];
      while (i < lines.length && isTableRow(lines[i])) {
        tableLines.push(lines[i]);
        i += 1;
      }

      const hasSeparator = tableLines.length >= 2 && isTableSeparator(tableLines[1]);
      const headers = hasSeparator ? splitTableCells(tableLines[0]) : [];
      const dataRows = (hasSeparator ? tableLines.slice(2) : tableLines)
        .filter((r) => !isTableSeparator(r))
        .map(splitTableCells);

      blocks.push(
        <div
          key={`tbl-${i}`}
          className={
            tone === 'dark'
              ? 'overflow-x-auto rounded-lg border border-white/15 bg-black/30'
              : 'overflow-x-auto rounded-lg border border-slate-200 bg-white'
          }
        >
          <table className="w-full border-collapse text-left text-[11px]">
            {headers.length > 0 && (
              <thead>
                <tr
                  className={
                    tone === 'dark'
                      ? 'border-b border-white/15 bg-white/10 text-amber-200'
                      : 'border-b border-slate-200 bg-emerald-50/70 text-[#0A3B1E]'
                  }
                >
                  {headers.map((h, hIdx) => (
                    <th key={hIdx} className="px-2.5 py-1.5 font-bold whitespace-nowrap">
                      {renderInlineTokens(h, `th-${i}-${hIdx}`, tone)}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {dataRows.map((cells, rIdx) => (
                <tr
                  key={rIdx}
                  className={
                    tone === 'dark'
                      ? 'border-b border-white/10 last:border-b-0 odd:bg-white/[0.02]'
                      : 'border-b border-slate-100 last:border-b-0 odd:bg-slate-50/50'
                  }
                >
                  {cells.map((cell, cIdx) => (
                    <td key={cIdx} className="px-2.5 py-1.5 align-top">
                      {renderInlineTokens(cell, `td-${i}-${rIdx}-${cIdx}`, tone)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Blockquote (> ...)
    if (line.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className={
            tone === 'dark'
              ? 'border-l-2 border-amber-400 bg-white/5 px-3 py-1.5 text-slate-200 italic rounded-r-lg'
              : 'border-l-2 border-[#0A3B1E] bg-emerald-50/60 px-3 py-1.5 text-slate-700 rounded-r-lg'
          }
        >
          {quoteLines.map((ql, qi) => (
            <p key={qi}>{renderInlineTokens(ql, `bq-${i}-${qi}`, tone)}</p>
          ))}
        </blockquote>
      );
      continue;
    }

    // Unordered list (- , * , • )
    if (/^[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="space-y-1 pl-4 list-disc marker:text-emerald-600">
          {items.map((item, li) => (
            <li key={li} className="pl-0.5">
              {renderInlineTokens(item, `ul-${i}-${li}`, tone)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (1. , 2. )
    if (/^\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+[.)]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[.)]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="space-y-1 pl-4 list-decimal marker:font-mono marker:font-semibold marker:text-emerald-700">
          {items.map((item, li) => (
            <li key={li} className="pl-0.5">
              {renderInlineTokens(item, `ol-${i}-${li}`, tone)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Plain paragraph (group consecutive plain lines until blank/block)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4}\s+|[-*•]\s+|\d+[.)]\s+|```|>|---|\*\*\*)/.test(lines[i].trim()) &&
      !isTableRow(lines[i])
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    blocks.push(
      <p key={`p-${i}`}>
        {renderInlineTokens(paraLines.join(' '), `p-${i}`, tone)}
      </p>
    );
  }

  return (
    <div className={`space-y-2 ${baseTextCls} ${bodyColorCls}`}>
      {blocks}
    </div>
  );
}
