import { thb } from "../lib/format";

export interface DonutPart {
  name: string;
  value: number;
  color: string;
}

interface Props {
  parts: DonutPart[];
}

export function Donut({ parts }: Props) {
  const sum = parts.reduce((a, b) => a + b.value, 0) || 1;
  const R = 70;
  const C = 2 * Math.PI * R;
  let offset = 0;
  const arcs = parts.map((p) => {
    const len = (p.value / sum) * C;
    const el = (
      <circle
        key={p.name}
        cx={100}
        cy={100}
        r={R}
        fill="none"
        stroke={p.color}
        strokeWidth={22}
        strokeDasharray={`${Math.max(len - 2, 0)} ${C - Math.max(len - 2, 0)}`}
        strokeDashoffset={-offset}
        transform="rotate(-90 100 100)"
      />
    );
    offset += len;
    return el;
  });

  const sorted = [...parts].sort((a, b) => b.value - a.value);

  return (
    <>
      <div className="donutbox">
        <svg viewBox="0 0 200 200" role="img" aria-label="สัดส่วนรายจ่าย">
          {arcs}
        </svg>
        <div className="donutc">
          <small>รวม</small>
          <div className="big" style={{ fontSize: 24 }}>
            ฿{thb(sum)}
          </div>
        </div>
      </div>
      <div className="leg">
        {sorted.map((p) => (
          <div key={p.name}>
            <i style={{ background: p.color }} />
            <span>{p.name}</span>
            <span>฿{thb(p.value)}</span>
            <em>{Math.round((p.value / sum) * 100)}%</em>
          </div>
        ))}
      </div>
    </>
  );
}
