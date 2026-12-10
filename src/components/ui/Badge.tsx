interface BadgeProps {
  children: string;
  className?: string;
}

export function Badge({ children, className = '' }: BadgeProps) {
  return <span className={`mono-pill-badge ${className}`}>{children}</span>;
}
