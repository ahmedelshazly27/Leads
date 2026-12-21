// Icons extracted from the Modulabs template (stroke icons) plus the footer social marks.
const sw = 1.5;

export function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const capIcons = [
  // scales
  "M7 21H17M12 3V21M3 7H5C7 7 10 6 12 5C14 6 17 7 19 7H21M16 16L19 8L22 16C21.13 16.65 20.08 17 19 17C17.92 17 16.87 16.65 16 16ZM2 16L5 8L8 16C7.13 16.65 6.08 17 5 17C3.92 17 2.87 16.65 2 16Z",
  // database
  "M21 5C21 6.65685 16.9706 8 12 8C7.02944 8 3 6.65685 3 5M21 5C21 3.34315 16.9706 2 12 2C7.02944 2 3 3.34315 3 5M21 5V19C21 19.7956 20.0518 20.5587 18.364 21.1213C16.6761 21.6839 14.3869 22 12 22C9.61305 22 7.32387 21.6839 5.63604 21.1213C3.94821 20.5587 3 19.7956 3 19V5M3 12C3 12.7956 3.94821 13.5587 5.63604 14.1213C7.32387 14.6839 9.61305 15 12 15C14.3869 15 16.6761 14.6839 18.364 14.1213C20.0518 13.5587 21 12.7956 21 12",
  // shapes
  "M17 3V13M12.6699 5.5L21.3299 10.5M12.6699 10.5L21.3299 5.5M9 17C9 16.4696 8.78929 15.9609 8.41421 15.5858C8.03914 15.2107 7.53043 15 7 15H5C4.46957 15 3.96086 15.2107 3.58579 15.5858C3.21071 15.9609 3 16.4696 3 17V19C3 19.5304 3.21071 20.0391 3.58579 20.4142C3.96086 20.7893 4.46957 21 5 21H7C7.53043 21 8.03914 20.7893 8.41421 20.4142C8.78929 20.0391 9 19.5304 9 19V17Z",
  // rocket
  "M12 15L9 12M12 15C13.3968 14.469 14.7369 13.799 16 13M12 15V20C12 20 15.03 19.45 16 18C17.08 16.38 16 13 16 13M9 12C9.53214 10.6197 10.2022 9.29631 11 8.05025C12.1652 6.18723 13.7876 4.6533 15.713 3.59434C17.6384 2.53538 19.8027 1.98662 22 2C22 4.72 21.22 9.5 16 13M9 12H4C4 12 4.55 8.97 6 8C7.62 6.92 11 8 11 8M4.5 16.5C3 17.76 2.5 21.5 2.5 21.5C2.5 21.5 6.24 21 7.5 19.5C8.21 18.66 8.2 17.37 7.41 16.59C7.02 16.22 6.51 16.01 5.97 15.99C5.44 15.97 4.91 16.16 4.5 16.5Z",
];

export function CapIcon({ i }: { i: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={capIcons[i]} stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19.92 19.92h-3.33v-5.22c0-1.25-.02-2.85-1.74-2.85-1.73 0-2 1.36-2 2.76v5.31H9.52V9.18h3.2v1.47h.04a3.5 3.5 0 0 1 3.16-1.73c3.38 0 4 2.22 4 5.11v5.89ZM5.76 7.72a1.94 1.94 0 1 1 0-3.87 1.94 1.94 0 0 1 0 3.87Zm1.66 12.2H4.09V9.18h3.33v10.74ZM21.58.75H2.41A1.64 1.64 0 0 0 .75 2.37v19.26c.01.9.75 1.63 1.66 1.62h19.17c.9.01 1.65-.72 1.66-1.62V2.37A1.64 1.64 0 0 0 21.58.75Z" />
    </svg>
  );
}

// Afterwave mark: three squares stepping forward, each brighter than the last (option K).
// The Impact mark: a 14×14 pixel splash. One colour, never re-coloured per pixel.
const IMPACT: [number, number][] = [
  [6, 0], [7, 0], [6, 13], [7, 13], [1, 1], [12, 1], [1, 12], [12, 12], [3, 3], [10, 3], [3, 10], [10, 10],
  [6, 3], [7, 3], [6, 10], [7, 10], [0, 6], [0, 7], [3, 6], [3, 7], [6, 6], [7, 6], [6, 7], [7, 7],
  [10, 6], [10, 7], [13, 6], [13, 7],
];
export function AfterwaveMark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" shapeRendering="crispEdges" aria-hidden="true" className={className}>
      {IMPACT.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x + 0.05} y={y + 0.05} width=".9" height=".9" fill="currentColor" />
      ))}
    </svg>
  );
}

/** Lowercase wordmark with a muted TM, as in the launch video lockup. */
export function AfterwaveWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`fx-wordmark ${className}`}>
      afterwave<sup>TM</sup>
    </span>
  );
}
