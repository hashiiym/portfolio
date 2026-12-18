import { Fragment, type ReactNode } from 'react';
import { sanitizePublicUrl } from '@/lib/sanitize-url';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { TiptapMark, TiptapNode } from '@/types/journal';

interface ProjectRichTextProps {
  doc?: TiptapNode | null;
  markdown?: string | null;
  text?: string | null;
  className?: string;
}

function toHeadingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function getNodeText(node: TiptapNode): string {
  if (typeof node.text === 'string') return node.text;
  if (!Array.isArray(node.content)) return '';
  return node.content.map(getNodeText).join('');
}

function applyTiptapMarks(
  text: string,
  marks: TiptapMark[] | undefined,
  keyPrefix: string
): ReactNode {
  let content: ReactNode = text;
  if (!Array.isArray(marks)) return content;

  marks.forEach((mark, idx) => {
    const key = `${keyPrefix}-m-${idx}`;
    if (mark.type === 'bold' || mark.type === 'strong') {
      content = (
        <strong key={key} className="font-semibold text-[#f5f5f5]">
          {content}
        </strong>
      );
    } else if (mark.type === 'italic' || mark.type === 'em') {
      content = (
        <em key={key} className="italic text-[#d4d4d4]">
          {content}
        </em>
      );
    } else if (mark.type === 'strike') {
      content = (
        <s key={key} className="line-through text-[var(--color-text-muted)]">
          {content}
        </s>
      );
    } else if (mark.type === 'code') {
      content = (
        <code
          key={key}
          className="font-mono text-[13px] bg-[#161616] border border-[#262626] px-1.5 py-0.5 rounded text-[#f5f5f5]"
        >
          {content}
        </code>
      );
    } else if (mark.type === 'link') {
      const safeHref = sanitizePublicUrl(
        typeof mark.attrs?.href === 'string' ? mark.attrs.href : undefined
      );
      if (safeHref) {
        const isExternal = safeHref.startsWith('http');
        content = (
          <a
            key={key}
            href={safeHref}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="text-white underline underline-offset-4 decoration-[#525252] hover:decoration-white transition-colors"
          >
            {content}
          </a>
        );
      }
    }
  });

  return content;
}

function renderTiptapNode(node: TiptapNode, key: string): ReactNode {
  const children = Array.isArray(node.content)
    ? node.content.map((child, idx) =>
        renderTiptapNode(child, `${key}-${idx}`)
      )
    : null;

  switch (node.type) {
    case 'doc':
      return <div key={key} className="project-prose">{children}</div>;

    case 'text':
      return (
        <Fragment key={key}>
          {applyTiptapMarks(node.text ?? '', node.marks, key)}
        </Fragment>
      );

    case 'hardBreak':
      return <br key={key} />;

    case 'horizontalRule':
      return (
        <hr
          key={key}
          className="border-0 border-t border-[var(--color-border-subtle)] my-7"
        />
      );

    case 'paragraph':
      return (
        <p
          key={key}
          className="font-sans text-[15.5px] sm:text-[16px] leading-[1.78] text-[#c2c2c2] mb-4 last:mb-0 max-w-[68ch]"
        >
          {children}
        </p>
      );

    case 'heading': {
      const level = Number(node.attrs?.level ?? 2);
      const id = toHeadingId(getNodeText(node));
      if (level <= 2) {
        return (
          <h3
            key={key}
            id={id || undefined}
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white mt-8 mb-3 first:mt-0"
          >
            {children}
          </h3>
        );
      }
      return (
        <h4
          key={key}
          id={id || undefined}
          className="font-sans text-base sm:text-lg font-semibold text-[#f5f5f5] mt-6 mb-2 first:mt-0"
        >
          {children}
        </h4>
      );
    }

    case 'bulletList':
      return (
        <ul
          key={key}
          className="list-disc pl-5 space-y-2 text-[#c2c2c2] font-sans text-[15.5px] sm:text-[16px] leading-[1.72] mb-4 last:mb-0 max-w-[68ch]"
        >
          {children}
        </ul>
      );

    case 'orderedList':
      return (
        <ol
          key={key}
          className="list-decimal pl-5 space-y-2.5 text-[#c2c2c2] font-sans text-[15.5px] sm:text-[16px] leading-[1.72] mb-4 last:mb-0 max-w-[68ch]"
        >
          {children}
        </ol>
      );

    case 'listItem':
      return <li key={key} className="pl-1">{children}</li>;

    case 'blockquote':
      return (
        <blockquote
          key={key}
          className="border-l-2 border-[#404040] pl-4 italic text-[#aaaaaa] my-5 max-w-[65ch]"
        >
          {children}
        </blockquote>
      );

    case 'codeBlock': {
      const lang =
        typeof node.attrs?.language === 'string'
          ? node.attrs.language
          : undefined;
      return (
        <div key={key} className="my-5">
          <CodeBlock code={getNodeText(node)} language={lang} showLineNumbers />
        </div>
      );
    }

    case 'table':
      return (
        <div
          key={key}
          className="my-6 overflow-x-auto rounded-lg border border-[var(--color-border-subtle)] bg-[#0c0c0c]"
        >
          <table className="w-full border-collapse text-left font-sans text-sm">
            <tbody>{children}</tbody>
          </table>
        </div>
      );

    case 'tableRow':
      return (
        <tr
          key={key}
          className="border-b border-[var(--color-border-subtle)] last:border-b-0"
        >
          {children}
        </tr>
      );

    case 'tableHeader':
      return (
        <th
          key={key}
          className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--color-text-muted)] bg-[#111111]"
        >
          {children}
        </th>
      );

    case 'tableCell':
      return (
        <td key={key} className="px-4 py-3 text-[#d4d4d4] align-top">
          {children}
        </td>
      );

    case 'image': {
      const src = sanitizePublicUrl(
        typeof node.attrs?.src === 'string' ? node.attrs.src : undefined
      );
      if (!src) return null;
      const alt =
        typeof node.attrs?.alt === 'string' ? node.attrs.alt : 'Project documentation image';
      return (
        <figure key={key} className="my-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            className="w-full max-h-[520px] object-contain rounded-lg border border-[var(--color-border-subtle)] bg-[#0b0b0b]"
            loading="lazy"
          />
          {typeof node.attrs?.title === 'string' && node.attrs.title ? (
            <figcaption className="mt-2 font-mono text-xs text-[var(--color-text-muted)]">
              {node.attrs.title}
            </figcaption>
          ) : null}
        </figure>
      );
    }

    default:
      return children ? <div key={key}>{children}</div> : null;
  }
}

function renderInlineMarkdown(text: string, keyPrefix: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const pattern =
    /(!\[[^\]]*\]\([^)]+\)|`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('![')) {
      const imgMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(token);
      if (imgMatch) {
        const safeSrc = sanitizePublicUrl(imgMatch[2]);
        if (safeSrc) {
          tokens.push(
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              key={key}
              src={safeSrc}
              alt={imgMatch[1] || 'Project inline image'}
              className="my-4 max-h-[420px] w-auto rounded-lg border border-[var(--color-border-subtle)] bg-[#0b0b0b]"
              loading="lazy"
            />
          );
        }
      }
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={key}
          className="font-mono text-[13px] bg-[#161616] border border-[#262626] px-1.5 py-0.5 rounded text-[#f5f5f5]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={key} className="font-semibold text-[#f5f5f5]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={key} className="italic text-[#d4d4d4]">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const safeHref = sanitizePublicUrl(linkMatch[2]);
        if (safeHref) {
          const isExternal = safeHref.startsWith('http');
          tokens.push(
            <a
              key={key}
              href={safeHref}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer' : undefined}
              className="text-white underline underline-offset-4 decoration-[#525252] hover:decoration-white transition-colors"
            >
              {linkMatch[1]}
            </a>
          );
        } else {
          tokens.push(linkMatch[1]);
        }
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

function isTableRowLine(line: string): boolean {
  const t = line.trim();
  return t.startsWith('|') && t.endsWith('|') && t.includes('|');
}

function isTableSeparatorLine(line: string): boolean {
  return /^\|?(\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?$/.test(line.trim());
}

function parseTableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function renderLinesWithBreaks(
  lines: string[],
  keyPrefix: string
): ReactNode[] {
  const out: ReactNode[] = [];
  lines.forEach((line, idx) => {
    if (idx > 0) {
      out.push(<br key={`${keyPrefix}-br-${idx}`} />);
    }
    out.push(
      <Fragment key={`${keyPrefix}-ln-${idx}`}>
        {renderInlineMarkdown(line, `${keyPrefix}-ln-${idx}`)}
      </Fragment>
    );
  });
  return out;
}

function renderMarkdownOrStructuredText(raw: string): ReactNode {
  const lines = raw.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const fenceMeta = trimmed.slice(3).trim();
      const [langToken, ...restTokens] = fenceMeta.split(/\s+/);
      const language = langToken || undefined;
      const fileMatch = restTokens
        .join(' ')
        .match(/(?:file|filename)=([^\s]+)/i);
      const filename = fileMatch ? fileMatch[1] : undefined;
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <div key={`pt-${blockKey++}`} className="my-5">
          <CodeBlock
            code={codeLines.join('\n')}
            language={language}
            filename={filename}
            showLineNumbers
          />
        </div>
      );
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push(
        <hr
          key={`pt-${blockKey++}`}
          className="border-0 border-t border-[var(--color-border-subtle)] my-7"
        />
      );
      i++;
      continue;
    }

    // Standalone image line
    const imageLineMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(trimmed);
    if (imageLineMatch) {
      const safeSrc = sanitizePublicUrl(imageLineMatch[2]);
      if (safeSrc) {
        blocks.push(
          <figure key={`pt-${blockKey++}`} className="my-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={safeSrc}
              alt={imageLineMatch[1] || 'Project documentation figure'}
              className="w-full max-h-[520px] object-contain rounded-lg border border-[var(--color-border-subtle)] bg-[#0b0b0b]"
              loading="lazy"
            />
            {imageLineMatch[1] ? (
              <figcaption className="mt-2 font-mono text-xs text-[var(--color-text-muted)]">
                {imageLineMatch[1]}
              </figcaption>
            ) : null}
          </figure>
        );
      }
      i++;
      continue;
    }

    // Markdown table
    if (
      i + 1 < lines.length &&
      isTableRowLine(lines[i]) &&
      isTableSeparatorLine(lines[i + 1])
    ) {
      const headers = parseTableCells(lines[i]);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && isTableRowLine(lines[i])) {
        rows.push(parseTableCells(lines[i]));
        i++;
      }
      const key = `pt-${blockKey++}`;
      blocks.push(
        <div
          key={key}
          className="my-6 overflow-x-auto rounded-lg border border-[var(--color-border-subtle)] bg-[#0c0c0c]"
        >
          <table className="w-full border-collapse text-left font-sans text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border-subtle)] bg-[#111111]">
                {headers.map((header, hIdx) => (
                  <th
                    key={`${key}-h-${hIdx}`}
                    className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--color-text-muted)]"
                  >
                    {renderInlineMarkdown(header, `${key}-h-${hIdx}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((rowCells, rIdx) => (
                <tr
                  key={`${key}-r-${rIdx}`}
                  className="border-b border-[var(--color-border-subtle)] last:border-b-0"
                >
                  {rowCells.map((cell, cIdx) => (
                    <td
                      key={`${key}-r-${rIdx}-c-${cIdx}`}
                      className="px-4 py-3 text-[#d4d4d4] align-top"
                    >
                      {renderInlineMarkdown(cell, `${key}-r-${rIdx}-c-${cIdx}`)}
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

    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2].trim();
      const id = toHeadingId(headingText);
      const key = `pt-${blockKey++}`;
      const rendered = renderInlineMarkdown(headingText, key);
      if (level <= 2) {
        blocks.push(
          <h3
            key={key}
            id={id || undefined}
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white mt-8 mb-3 first:mt-0"
          >
            {rendered}
          </h3>
        );
      } else {
        blocks.push(
          <h4
            key={key}
            id={id || undefined}
            className="font-sans text-base sm:text-lg font-semibold text-[#f5f5f5] mt-6 mb-2 first:mt-0"
          >
            {rendered}
          </h4>
        );
      }
      i++;
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      const key = `pt-${blockKey++}`;
      blocks.push(
        <blockquote
          key={key}
          className="border-l-2 border-[#404040] pl-4 italic text-[#aaaaaa] my-5 max-w-[65ch]"
        >
          {renderLinesWithBreaks(quoteLines, key)}
        </blockquote>
      );
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ''));
        i++;
      }
      const key = `pt-${blockKey++}`;
      blocks.push(
        <ul
          key={key}
          className="list-disc pl-5 space-y-2 text-[#c2c2c2] font-sans text-[15.5px] sm:text-[16px] leading-[1.72] mb-4 last:mb-0 max-w-[68ch]"
        >
          {items.map((item, idx) => (
            <li key={`${key}-li-${idx}`} className="pl-1">
              {renderInlineMarkdown(item, `${key}-li-${idx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      const key = `pt-${blockKey++}`;
      blocks.push(
        <ol
          key={key}
          className="list-decimal pl-5 space-y-2.5 text-[#c2c2c2] font-sans text-[15.5px] sm:text-[16px] leading-[1.72] mb-4 last:mb-0 max-w-[68ch]"
        >
          {items.map((item, idx) => (
            <li key={`${key}-ol-${idx}`} className="pl-1">
              {renderInlineMarkdown(item, `${key}-ol-${idx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('```') &&
      !/^(#{1,4})\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('>') &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,})$/.test(lines[i].trim()) &&
      !(i + 1 < lines.length && isTableRowLine(lines[i]) && isTableSeparatorLine(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trimEnd());
      i++;
    }
    const key = `pt-${blockKey++}`;
    blocks.push(
      <p
        key={key}
        className="font-sans text-[15.5px] sm:text-[16px] leading-[1.78] text-[#c2c2c2] mb-4 last:mb-0 max-w-[68ch]"
      >
        {renderLinesWithBreaks(paraLines, key)}
      </p>
    );
  }

  return <div className="project-prose">{blocks}</div>;
}

export function ProjectRichText({
  doc,
  markdown,
  text,
  className = '',
}: ProjectRichTextProps) {
  if (doc && doc.type === 'doc') {
    return (
      <div className={className}>
        {renderTiptapNode(doc, 'project-tiptap')}
      </div>
    );
  }

  const source = markdown || text;
  if (source && source.trim()) {
    return (
      <div className={className}>
        {renderMarkdownOrStructuredText(source)}
      </div>
    );
  }

  return null;
}
