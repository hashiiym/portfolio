'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  formatLanguageLabel,
  inferDownloadFilename,
  tokenizeCodeLines,
} from '@/lib/syntax-highlight';

interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  title?: string;
  description?: string;
  allowDownload?: boolean;
  showLineNumbers?: boolean;
  className?: string;
}

export function CodeBlock({
  code,
  language,
  filename,
  title,
  description,
  allowDownload = false,
  showLineNumbers = true,
  className = '',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const resetTimerRef = useRef<number | null>(null);

  const normalizedLines = useMemo(
    () => tokenizeCodeLines(code, language),
    [code, language]
  );

  const langLabel = formatLanguageLabel(language);
  const downloadName = inferDownloadFilename(
    filename,
    language,
    title ?? 'code-snippet'
  );
  const canDownload = allowDownload || Boolean(filename);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback(async () => {
    let didCopy = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
        didCopy = true;
      }
    } catch {
      didCopy = false;
    }

    if (!didCopy) {
      const textarea = document.createElement('textarea');
      textarea.value = code;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        didCopy = document.execCommand('copy');
      } catch {
        didCopy = false;
      }
      document.body.removeChild(textarea);
    }

    if (didCopy) {
      setCopied(true);
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    }
  }, [code]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = objectUrl;
    anchor.download = downloadName;
    anchor.rel = 'noopener';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
  }, [code, downloadName]);

  return (
    <div className={`code-block-shell ${className}`.trim()}>
      {(title || description) ? (
        <div className="code-block-intro">
          {title ? <h3 className="code-block-title">{title}</h3> : null}
          {description ? (
            <p className="code-block-desc">{description}</p>
          ) : null}
        </div>
      ) : null}

      <div className="code-block-toolbar">
        <div className="code-block-meta">
          <span className="code-block-lang">{langLabel}</span>
          {filename ? (
            <span className="code-block-filename">{filename}</span>
          ) : null}
        </div>

        <div className="code-block-actions">
          <button
            type="button"
            onClick={handleCopy}
            className="code-block-btn"
            aria-label={
              copied
                ? `Copied ${filename || title || 'code'}`
                : `Copy ${filename || title || 'code'} to clipboard`
            }
          >
            <span>{copied ? 'Copied ✓' : 'Copy'}</span>
          </button>

          {canDownload ? (
            <button
              type="button"
              onClick={handleDownload}
              className="code-block-btn"
              aria-label={`Download ${downloadName}`}
            >
              <span>Download ↓</span>
            </button>
          ) : null}
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        {copied ? 'Code copied to clipboard.' : ''}
      </span>

      <div className="code-block-scroll">
        <pre className="code-block-pre">
          <code className="code-block-code">
            {normalizedLines.map((lineTokens, lineIndex) => (
              <span key={lineIndex} className="code-block-line">
                {showLineNumbers ? (
                  <span className="code-block-ln" aria-hidden="true">
                    {lineIndex + 1}
                  </span>
                ) : null}
                <span className="code-block-line-content">
                  {lineTokens.map((tok, tokIdx) => (
                    <span key={tokIdx} className={`code-tok-${tok.type}`}>
                      {tok.text}
                    </span>
                  ))}
                  {lineTokens.length === 1 && lineTokens[0].text === ''
                    ? '\u200B'
                    : null}
                </span>
              </span>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
