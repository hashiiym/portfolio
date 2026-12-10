import type { MDXComponents } from 'mdx/types';

const components: MDXComponents = {
  h1: ({ children }) => (
    <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl mt-8 mb-4">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="font-display text-2xl font-bold tracking-tight text-[#f0f0f0] mt-10 mb-3">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="font-sans text-xl font-semibold text-white mt-8 mb-2">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="font-sans text-[16px] leading-[1.75] text-[#aaaaaa] mb-5">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="list-disc pl-6 space-y-2 text-[#aaaaaa] mb-5">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-6 space-y-2 text-[#aaaaaa] mb-5">{children}</ol>
  ),
  a: ({ href, children }) => {
    const isExternal = typeof href === 'string' && href.startsWith('http');
    return (
      <a
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        className="text-white underline underline-offset-4 decoration-[#444444] hover:decoration-white transition-colors"
      >
        {children}
      </a>
    );
  },
  code: ({ children }) => (
    <code className="font-mono text-[13px] bg-[#181818] border border-[#262626] px-1.5 py-0.5 rounded text-[#f5f5f5]">
      {children}
    </code>
  ),
  pre: ({ children }) => (
    <pre className="font-mono text-[13px] leading-relaxed bg-[#111111] border border-[#262626] rounded p-4 overflow-x-auto my-6 text-[#f5f5f5]">
      {children}
    </pre>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l border-[#444444] pl-4 italic text-[#999999] my-6">
      {children}
    </blockquote>
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
