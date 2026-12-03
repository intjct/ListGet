import { useState } from "react";
import { thb } from "../lib/format";

export interface DonutPart {
  key: string;
  name: string;
  value: number;
  color: string;
}

const R = 70;
const C = 2 * Math.PI * R;
const SMALL_ROWS = 4;

// Keep the biggest three and fold the rest into one slice.
function groupSmall(parts: DonutPart[]): DonutPart[] {
  if (parts.length <= SMALL_ROWS) return parts;
  const rest = parts.slice(SMALL_ROWS - 1);
  return [
    ...parts.slice(0, SMALL_ROWS - 1),
    {
      key: "others",
      name: `อื่นๆ (${rest.length})`,
      value: rest.reduce((a, p) => a + p.value, 0),
      color: "#9aa0ac",
    },
  ];
}

// The widget shows one of the two views, chosen by its size (see widget.css).
export function Donut({ parts }: { parts: DonutPart[] }) {
  const sorted = [...parts].sort((a, b) => b.value - a.value);

  return (
    <>
      <DonutView parts={sorted} className="full" />
      <DonutView parts={groupSmall(sorted)} className="mini" />
    </>
  );
}

function DonutView({ parts, className }: { parts: DonutPart[]; className: string }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const sum = parts.reduce((a, b) => a + b.value, 0) || 1;
  const active = parts.find((p) => p.key === hovered);
  const percent = (value: number) => `${Math.round((value / sum) * 100)}%`;
  const hover = (key: string) => ({
    onMouseEnter: () => setHovered(key),
    onMouseLeave: () => setHovered(null),
  });
  const dim = (key: string) => (active && active.key !== key ? 0.35 : 1);

  let offset = 0;
  const arcs = parts.map((p) => {
    const len = (p.value / sum) * C;
    const dash = Math.max(len - 2, 0);
    const el = (
      <circle
        key={p.key}
        cx={100}
        cy={100}
        r={R}
        fill="none"
        stroke={p.color}
        strokeWidth={24}
        strokeDasharray={`${dash} ${C - dash}`}
        strokeDashoffset={-offset}
        transform="rotate(-90 100 100)"
        opacity={dim(p.key)}
        {...hover(p.key)}
      />
    );
    offset += len;
    return el;
  });

  return (
    <div className={`chart ${className}`}>
      <div className="donutbox">
        <svg viewBox="0 0 200 200" role="img" aria-label="สัดส่วนรายจ่าย">
          {arcs}
        </svg>
        <div className="donutc">
          <small>{active ? active.name : "รวม"}</small>
          <div className="big">฿{thb(active ? active.value : sum)}</div>
        </div>
      </div>
      <div className="sbar" aria-hidden="true">
        {parts.map((p) => (
          <i key={p.key} style={{ flexGrow: p.value, background: p.color, opacity: dim(p.key) }} {...hover(p.key)} />
        ))}
      </div>
      <div className="leg">
        {parts.map((p) => (
          <div key={p.key} style={{ opacity: dim(p.key) }} {...hover(p.key)}>
            <i style={{ background: p.color }} />
            <span title={p.name}>{p.name}</span>
            <span>฿{thb(p.value)}</span>
            <em>{percent(p.value)}</em>
          </div>
        ))}
      </div>
    </div>
  );
}
