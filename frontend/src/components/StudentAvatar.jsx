import { useEffect, useState } from 'react';

export default function StudentAvatar({
  src,
  name = '',
  size = 'md',
  shape = 'circle',
  className = '',
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const sizeClasses = {
    sm: 'w-9 h-9 text-sm',
    md: 'w-11 h-11 text-base',
    lg: 'w-16 h-16 text-2xl',
    xl: 'w-20 h-20 text-3xl',
  };

  const shapeClass = shape === 'rounded' ? 'rounded-2xl' : 'rounded-full';
  const initial = name?.trim()?.charAt(0)?.toUpperCase() || 'S';

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name ? `${name} profile photo` : 'Student profile photo'}
        onError={() => setImgError(true)}
        className={`${sizeClasses[size] || sizeClasses.md} ${shapeClass} object-cover shrink-0 border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses[size] || sizeClasses.md} ${shapeClass} bg-brand-600 text-white flex items-center justify-center font-bold shrink-0 ${className}`}
    >
      {initial}
    </div>
  );
}
