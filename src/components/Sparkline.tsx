interface Props {
  values: number[];
  up: boolean;
}

export function Sparkline({ values, up }: Props) {
  if (values.length < 2) {
    return <svg viewBox="0 0 120 34" aria-hidden="true" />;
  }
  const w = 120;
  const h = 34;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pts = values.map((v, i) => {
    const x = i * (w / (values.length - 1));
    const y = h - 3 - ((v - min) / (max - min || 1)) * (h - 8);
    return [x, y] as [number, number];
  });
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  const color = up ? "var(--green)" : "var(--red)";
  const [ex, ey] = pts[pts.length - 1];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
      <path d={`${d} L${w} ${h} L0 ${h}Z`} fill={color} opacity={0.12} />
      <path d={d} fill="none" stroke={color} strokeWidth={1.6} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <circle cx={ex} cy={ey} r={2.4} fill={color} />
    </svg>
  );
}
