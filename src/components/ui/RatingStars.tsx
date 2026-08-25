// src/components/ui/RatingStars.tsx
import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  maxStars?: number;
  interactive?: boolean;
  onRate?: (rating: number) => void;
  size?: 'sm' | 'md' | 'lg';
  showNumber?: boolean;
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  maxStars = 5,
  interactive = false,
  onRate,
  size = 'md',
  showNumber = true,
}) => {
  const [hovered, setHovered] = useState<number | null>(null);

  const starSizes = {
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  };

  const activeValue = hovered !== null ? hovered : Math.round(rating);

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: maxStars }).map((_, idx) => {
          const val = idx + 1;
          const filled = val <= activeValue;

          return (
            <button
              key={idx}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onRate?.(val)}
              onMouseEnter={() => interactive && setHovered(val)}
              onMouseLeave={() => interactive && setHovered(null)}
              className={`transition-transform ${
                interactive ? 'cursor-pointer hover:scale-110 focus:outline-none' : 'cursor-default'
              }`}
            >
              <Star
                className={`${starSizes[size]} ${
                  filled ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-zinc-600'
                }`}
              />
            </button>
          );
        })}
      </div>
      {showNumber && (
        <span className="text-xs font-semibold text-zinc-300 ml-0.5">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
};
