interface TechnicalLabelProps {
  children: string;
  className?: string;
}

export function TechnicalLabel({ children, className = '' }: TechnicalLabelProps) {
  return <span className={`technical-label ${className}`}>{children}</span>;
}
