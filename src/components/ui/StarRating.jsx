const STAR_PATH =
  "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z";

const StarGlyph = ({ fillPercent, size, className = "" }) => {
  const clamped = Math.max(0, Math.min(100, fillPercent));
  const height = (size * 19) / 20;

  return (
    <span
      aria-hidden="true"
      className={`relative inline-block shrink-0 ${className}`}
      style={{ width: size, height }}
    >
      <svg
        width={size}
        height={height}
        viewBox="2 2 20 19"
        className="block text-gray-200 dark:text-white/15 fill-current"
      >
        <path d={STAR_PATH} />
      </svg>

      {clamped > 0 && (
        <span
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${clamped}%` }}
        >
          <svg
            width={size}
            height={height}
            viewBox="2 2 20 19"
            className="block max-w-none text-[#F97316] fill-current"
          >
            <path d={STAR_PATH} />
          </svg>
        </span>
      )}
    </span>
  );
};

const StarRating = ({
  rating = 0,
  size = 15,
  mode = "row",
  className = "",
}) => {
  const safeRating = Math.max(0, Math.min(5, Number(rating) || 0));

  const label = `Rated ${safeRating.toFixed(1)} out of 5 stars`;

  if (mode === "single") {
    return (
      <span
        role="img"
        dir="ltr"
        title={label}
        aria-label={label}
        className={`inline-flex items-center shrink-0 ${className}`}
      >
        <StarGlyph fillPercent={(safeRating / 5) * 100} size={size} />
      </span>
    );
  }

  return (
    <span
      role="img"
      dir="ltr"
      title={label}
      aria-label={label}
      className={`inline-flex items-center gap-0.5 shrink-0 ${className}`}
    >
      {[0, 1, 2, 3, 4].map((index) => (
        <StarGlyph
          key={index}
          fillPercent={(safeRating - index) * 100}
          size={size}
        />
      ))}
    </span>
  );
};

export default StarRating;
