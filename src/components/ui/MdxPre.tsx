'use client';

import { isValidElement, type ReactNode } from 'react';
import { CodeBlock } from '@/components/ui/CodeBlock';

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join('');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return '';
}

function extractLanguage(node: ReactNode): string | undefined {
  if (isValidElement<{ className?: string }>(node)) {
    const cls = node.props.className ?? '';
    const match = /language-([A-Za-z0-9_+#-]+)/.exec(cls);
    if (match) return match[1];
  }
  return undefined;
}

export function MdxPre({ children }: { children?: ReactNode }) {
  const raw = extractText(children).replace(/\n$/, '');
  const language = extractLanguage(children);

  return (
    <div className="my-6">
      <CodeBlock code={raw} language={language} showLineNumbers />
    </div>
  );
}
