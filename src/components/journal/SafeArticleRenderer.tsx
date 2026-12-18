import type { ReactNode } from 'react';
import { sanitizePublicUrl } from '@/lib/sanitize-url';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { TiptapMark, TiptapNode } from '@/types/journal';

interface SafeArticleRendererProps {
  tiptapDoc?: TiptapNode | null;
  markdownBody?: string | null;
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
        <strong key={key} className="font-semibold text-white">
          {content}
        </strong>
      );
    } else if (mark.type === 'italic' || mark.type === 'em') {
      content = (
        <em key={key} className="italic">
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
          className="font-mono text-[13px] bg-[#181818] border border-[#262626] px-1.5 py-0.5 rounded text-[#f5f5f5]"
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
            className="text-white underline underline-offset-4 decoration-[#444444] hover:decoration-white transition-colors"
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
      return <div key={key}>{children}</div>;

    case 'text':
      return (
        <span key={key}>
          {applyTiptapMarks(node.text ?? '', node.marks, key)}
        </span>
      );

    case 'hardBreak':
      return <br key={key} />;

    case 'horizontalRule':
      return (
        <hr
          key={key}
          className="border-0 border-t border-[var(--color-border-subtle)] my-8"
        />
      );

    case 'paragraph':
      return (
        <p
          key={key}
          className="font-sans text-[16px] leading-[1.75] text-[#aaaaaa] mb-5"
        >
          {children}
        </p>
      );

    case 'heading': {
      const level = Number(node.attrs?.level ?? 2);
      const id = toHeadingId(getNodeText(node));
      if (level === 1) {
        return (
          <h1
            key={key}
            id={id || undefined}
            className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl mt-8 mb-4"
          >
            {children}
          </h1>
        );
      }
      if (level === 3 || level === 4) {
        return (
          <h3
            key={key}
            id={id || undefined}
            className="font-sans text-xl font-semibold text-white mt-8 mb-2"
          >
            {children}
          </h3>
        );
      }
      return (
        <h2
          key={key}
          id={id || undefined}
          className="font-display text-2xl font-bold tracking-tight text-[#f0f0f0] mt-10 mb-3"
        >
          {children}
        </h2>
      );
    }

    case 'bulletList':
      return (
        <ul
          key={key}
          className="list-disc pl-6 space-y-2 text-[#aaaaaa] mb-5"
        >
          {children}
        </ul>
      );

    case 'orderedList':
      return (
        <ol
          key={key}
          className="list-decimal pl-6 space-y-2 text-[#aaaaaa] mb-5"
        >
          {children}
        </ol>
      );

    case 'listItem':
      return <li key={key}>{children}</li>;

    case 'blockquote':
      return (
        <blockquote
          key={key}
          className="border-l border-[#444444] pl-4 italic text-[#999999] my-6"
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
        <div key={key} className="my-6">
          <CodeBlock code={getNodeText(node)} language={lang} showLineNumbers />
        </div>
      );
    }

    case 'image': {
      const src = sanitizePublicUrl(
        typeof node.attrs?.src === 'string' ? node.attrs.src : undefined
      );
      if (!src) return null;
      const alt =
        typeof node.attrs?.alt === 'string' ? node.attrs.alt : 'Article image';
      return (
        <figure key={key} className="my-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            className="w-full rounded border border-[var(--color-border-subtle)] bg-[#111111]"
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
    /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    const key = `${keyPrefix}-${idx++}`;

    if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={key}
          className="font-mono text-[13px] bg-[#181818] border border-[#262626] px-1.5 py-0.5 rounded text-[#f5f5f5]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={key} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={key} className="italic">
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
              className="text-white underline underline-offset-4 decoration-[#444444] hover:decoration-white transition-colors"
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

function renderSanitizedMarkdown(markdown: string): ReactNode {
  const lines = markdown.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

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
        <div key={`md-${blockKey++}`} className="my-6">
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
          key={`md-${blockKey++}`}
          className="border-0 border-t border-[var(--color-border-subtle)] my-8"
        />
      );
      i++;
      continue;
    }

    const headingMatch = /^(#{1,3})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      const id = toHeadingId(text);
      const key = `md-${blockKey++}`;
      const rendered = renderInlineMarkdown(text, key);
      if (level === 1) {
        blocks.push(
          <h1
            key={key}
            id={id || undefined}
            className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl mt-8 mb-4"
          >
            {rendered}
          </h1>
        );
      } else if (level === 2) {
        blocks.push(
          <h2
            key={key}
            id={id || undefined}
            className="font-display text-2xl font-bold tracking-tight text-[#f0f0f0] mt-10 mb-3"
          >
            {rendered}
          </h2>
        );
      } else {
        blocks.push(
          <h3
            key={key}
            id={id || undefined}
            className="font-sans text-xl font-semibold text-white mt-8 mb-2"
          >
            {rendered}
          </h3>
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
      const key = `md-${blockKey++}`;
      blocks.push(
        <blockquote
          key={key}
          className="border-l border-[#444444] pl-4 italic text-[#999999] my-6"
        >
          {renderInlineMarkdown(quoteLines.join(' '), key)}
        </blockquote>
      );
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      const key = `md-${blockKey++}`;
      blocks.push(
        <ul
          key={key}
          className="list-disc pl-6 space-y-2 text-[#aaaaaa] mb-5"
        >
          {items.map((item, idx) => (
            <li key={`${key}-li-${idx}`}>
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
      const key = `md-${blockKey++}`;
      blocks.push(
        <ol
          key={key}
          className="list-decimal pl-6 space-y-2 text-[#aaaaaa] mb-5"
        >
          {items.map((item, idx) => (
            <li key={`${key}-ol-${idx}`}>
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
      !/^(#{1,3})\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('>') &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    const key = `md-${blockKey++}`;
    blocks.push(
      <p
        key={key}
        className="font-sans text-[16px] leading-[1.75] text-[#aaaaaa] mb-5"
      >
        {renderInlineMarkdown(paraLines.join(' '), key)}
      </p>
    );
  }

  return <div>{blocks}</div>;
}

export function SafeArticleRenderer({
  tiptapDoc,
  markdownBody,
}: SafeArticleRendererProps) {
  if (tiptapDoc && tiptapDoc.type === 'doc') {
    return renderTiptapNode(tiptapDoc, 'tiptap-root');
  }

  if (markdownBody) {
    return renderSanitizedMarkdown(markdownBody);
  }

  return (
    <p className="font-sans text-[16px] leading-[1.75] text-[#aaaaaa]">
      Article content is not available yet.
    </p>
  );
}
