import type { ElementType, ReactNode } from "react";
import { stagger, useReveal } from "@/lib/motion";

/**
 * The single reveal gesture used across the proposal. `variant` picks which
 * drawn-line treatment applies; all three are defined in globals.css and all three
 * collapse to a static element under prefers-reduced-motion.
 */
export function Reveal({
  children,
  as: Tag = "div",
  variant = "draw-in",
  index = 0,
  className = "",
  style,
}: {
  /** Optional: a drawn rule reveals itself and has no content. */
  children?: ReactNode;
  as?: ElementType;
  variant?: "draw-in" | "draw-rule" | "draw-rule-v" | "wipe-line";
  index?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  const { ref, shown } = useReveal<HTMLElement>();

  return (
    <Tag
      ref={ref}
      data-shown={shown}
      style={{ ...stagger(index), ...style }}
      className={`${variant} ${className}`}
    >
      {variant === "wipe-line" ? <span>{children}</span> : children}
    </Tag>
  );
}

/** A headline split into mask-wiped lines, staggered like a film title card. */
export function WipeHeading({
  lines,
  className = "",
  as: Tag = "h1",
}: {
  lines: string[];
  className?: string;
  as?: ElementType;
}) {
  const { ref, shown } = useReveal<HTMLElement>();

  return (
    <Tag ref={ref} className={className}>
      {lines.map((line, i) => (
        <span key={line} className="wipe-line" data-shown={shown} style={stagger(i, 110)}>
          <span>{line}</span>
        </span>
      ))}
    </Tag>
  );
}
