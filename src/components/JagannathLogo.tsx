interface JagannathLogoProps {
  className?: string;
}

export function JagannathLogo({ className = 'w-9 h-9 md:w-[42px] md:h-[42px]' }: JagannathLogoProps) {
  return (
    <span
      role="img"
      aria-label="Lord Jagannath Ji"
      title="Jai Jagannath"
      className={`jagannath-emblem ${className}`}
    >
      <span className="jagannath-crest" aria-hidden="true" />
      <span className="jagannath-crown" aria-hidden="true" />
      <span className="jagannath-face" aria-hidden="true">
        <span className="jagannath-tilak" />
        <span className="jagannath-eye jagannath-eye-left" />
        <span className="jagannath-eye jagannath-eye-right" />
        <span className="jagannath-nose" />
        <span className="jagannath-smile" />
        <span className="jagannath-chin-dot" />
      </span>
      <span className="jagannath-garland" aria-hidden="true" />
    </span>
  );
}
