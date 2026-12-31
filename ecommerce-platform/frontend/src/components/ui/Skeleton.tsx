interface SkeletonProps {
  variant?: 'card' | 'line' | 'media';
  className?: string;
}

export function Skeleton({ variant = 'line', className = '' }: SkeletonProps) {
  if (variant === 'card') {
    return (
      <div className={`skeleton-card ${className}`} aria-hidden="true">
        <div className="skeleton skeleton-media" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-line-sm" />
      </div>
    );
  }
  if (variant === 'media') {
    return <div className={`skeleton skeleton-media ${className}`} aria-hidden="true" />;
  }
  return <div className={`skeleton skeleton-line ${className}`} aria-hidden="true" />;
}
