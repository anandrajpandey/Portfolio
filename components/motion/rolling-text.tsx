interface RollingTextProps {
  text: string;
  className?: string;
}

/**
 * Dual-layer kinetic rolling text — signature micro-interaction on nav links & CTAs.
 */
export function RollingText({ text, className = "" }: RollingTextProps) {
  return (
    <span className={`rolling-link ${className}`}>
      <span className="rolling-link-inner">{text}</span>
      <span aria-hidden="true" className="rolling-link-clone">
        {text}
      </span>
    </span>
  );
}
