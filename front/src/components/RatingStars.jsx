import { Star } from "lucide-react";
import { useState } from "react";

export default function RatingStars({
  interactive = false,
  onRate,
  rating = 0,
  size = 18,
}) {
  const starValues = [1, 2, 3, 4, 5];
  const [hoverRating, setHoverRating] = useState(0);

  // Enquanto o cursor passa pelas estrelas, a nota mostrada é a prévia.
  const displayedRating = interactive && hoverRating ? hoverRating : rating;

  return (
    <div
      aria-label={`${rating} star rating`}
      className="flex items-center gap-0.5"
      onMouseLeave={interactive ? () => setHoverRating(0) : undefined}
    >
      {starValues.map((starValue) => (
        <RatingStar
          interactive={interactive}
          isPreview={Boolean(hoverRating)}
          key={starValue}
          onHover={setHoverRating}
          onRate={onRate}
          rating={displayedRating}
          size={size}
          starValue={starValue}
        />
      ))}
    </div>
  );
}

function RatingStar({ interactive, isPreview, onHover, onRate, rating, size, starValue }) {
  const fillRatio = Math.max(0, Math.min(1, rating - (starValue - 1)));
  const fillPercent = fillRatio >= 1 ? 100 : fillRatio >= 0.5 ? 50 : 0;
  const isFilled = fillPercent > 0;

  const stack = (
    <span
      className="relative inline-block flex-none text-slate-700"
      style={{ height: size, width: size }}
    >
      <Star aria-hidden="true" className="absolute inset-0" size={size} strokeWidth={2} />
      <span
        className={`absolute inset-y-0 left-0 overflow-hidden transition-[width,color] duration-200 ease-out ${
          isPreview ? "text-amber-400" : "text-slate-400"
        }`}
        style={{ width: `${fillPercent}%` }}
      >
        <Star aria-hidden="true" fill="currentColor" size={size} strokeWidth={2} />
      </span>
    </span>
  );

  if (!interactive) {
    return stack;
  }

  function getValueFromPointer(event) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const isLeftHalf = event.clientX - bounds.left < bounds.width / 2;

    return isLeftHalf ? starValue - 0.5 : starValue;
  }

  return (
    <button
      aria-label={`Rate ${starValue - 0.5} or ${starValue} stars`}
      className={`rounded p-0.5 transition-transform duration-200 ease-out-back hover:scale-125 active:scale-95 ${
        isFilled ? "scale-105" : "scale-100"
      }`}
      onClick={(event) => onRate?.(getValueFromPointer(event))}
      onMouseMove={(event) => onHover(getValueFromPointer(event))}
      type="button"
    >
      {stack}
    </button>
  );
}
