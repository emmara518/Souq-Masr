import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  count?: number;
  size?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

export const StarRating: React.FC<StarRatingProps> = ({ 
  rating, 
  count, 
  size = 16, 
  interactive = false,
  onChange 
}) => {
  const [hoverRating, setHoverRating] = React.useState(0);

  const currentRating = hoverRating || rating;

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex" onMouseLeave={() => setHoverRating(0)}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            className={`
              ${interactive ? 'cursor-pointer transition-transform hover:scale-110' : ''}
              ${star <= currentRating ? 'text-amber-400 fill-amber-400' : 'text-crate-brown/20 fill-crate-brown/10'}
            `}
            onMouseEnter={() => interactive && setHoverRating(star)}
            onClick={() => interactive && onChange?.(star)}
          />
        ))}
      </div>
      {count !== undefined && (
        <span className="text-sm font-bold text-chalkboard/60">
          ({count})
        </span>
      )}
    </div>
  );
};
