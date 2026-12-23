/** The four-point star from the SK Labs logo, as an SVG path centred on (x, y). */
export function starPath(x: number, y: number, r: number) {
  const a = r * 0.12;
  const b = r * 0.42;
  return (
    `M${x} ${y - r}` +
    `C${x + a} ${y - b} ${x + b} ${y - a} ${x + r} ${y}` +
    `C${x + b} ${y + a} ${x + a} ${y + b} ${x} ${y + r}` +
    `C${x - a} ${y + b} ${x - b} ${y + a} ${x - r} ${y}` +
    `C${x - b} ${y - a} ${x - a} ${y - b} ${x} ${y - r}Z`
  );
}
