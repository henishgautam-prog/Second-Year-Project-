import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackIcon: FallbackIcon = UtensilsCrossed,
}) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className={`flex items-center justify-center bg-[#121216] text-[#71717A] ${className}`}
        aria-label={alt}
      >
        <FallbackIcon className="h-5 w-5" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setErrored(true)}
      className={`object-cover ${className}`}
      loading="lazy"
    />
  );
}
