/** A dashed outline and a solid square: the class is drawn, the object is built. */
export function Logo() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
      <rect
        x="1.5"
        y="1.5"
        width="15"
        height="15"
        rx="1.5"
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth="2"
        strokeDasharray="3.2 2.2"
      />
      <rect x="9" y="9" width="15.5" height="15.5" rx="1.5" fill="var(--color-primary)" />
    </svg>
  );
}
