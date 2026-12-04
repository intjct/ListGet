import { useState, type ReactNode } from "react";
import logo from "../assets/spaylater.png";
import type { PayLaterItem } from "../types";
import { thb } from "../lib/format";
import { isPlActive, isPlDone, isPlPaid, togglePlPaid } from "../lib/paid";
import { useToday } from "../hooks/useToday";
import { IconCheck, IconChevronDown, IconChevronRight } from "./Icons";

interface Props {
  items: PayLaterItem[];
  onUpdate: (id: string, patch: Partial<PayLaterItem>) => void;
}

export function PayLaterBox({ items, onUpdate }: Props) {
  const [open, setOpen] = useState(true);
  const today = useToday();

  const active = items.filter((p) => isPlActive(p, today));
  const unpaid = active.filter((p) => !isPlPaid(p, today));
  const owed = unpaid.reduce((a, p) => a + p.installmentAmount, 0);
  const total = active.reduce((a, p) => a + p.installmentAmount, 0);

  let summary: ReactNode = (
    <>
      <span className="plcount">
        จ่ายแล้ว {active.length - unpaid.length}/{active.length} ·{" "}
      </span>
      ค้าง ฿{thb(owed)}
    </>
  );
  if (items.length === 0) summary = "ยังไม่มีรายการผ่อน";
  else if (active.length === 0) summary = "ผ่อนครบทุกรายการแล้ว";
  else if (unpaid.length === 0) summary = `จ่ายครบแล้ว · ฿${thb(total)}`;

  return (
    <div className="plbox">
      <div className="plh">
        <button className="plh-t" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <img src={logo} alt="" draggable={false} />
          <span>
            <b>
              SPayLater {open ? <IconChevronDown size={14} /> : <IconChevronRight size={14} />}
            </b>
            <small>{summary}</small>
          </span>
        </button>
        {unpaid.length > 0 && (
          <button
            className="plall"
            title="ติ๊กจ่ายแล้วทุกรายการของเดือนนี้"
            onClick={() => unpaid.forEach((p) => onUpdate(p.id, togglePlPaid(p, today)))}
          >
            จ่ายหมด
          </button>
        )}
      </div>

      {open &&
        items.map((p) => {
          const paid = isPlPaid(p, today);
          const done = isPlDone(p);
          const locked = done && !paid;
          return (
            <div className={`pl${paid ? " paid" : ""}${locked ? " done" : ""}`} key={p.id}>
              <button
                className="plck"
                aria-pressed={paid || done}
                aria-label={`จ่ายแล้ว: ${p.name}`}
                title={locked ? "ผ่อนครบแล้ว" : paid ? "กดเพื่อยกเลิก" : "กดเมื่อจ่ายแล้ว"}
                disabled={locked}
                onClick={() => onUpdate(p.id, togglePlPaid(p, today))}
              >
                <IconCheck size={14} />
              </button>
              <div className="plmain">
                <div className="top">
                  <span>{p.name}</span>
                  <span>฿{thb(p.installmentAmount)}</span>
                </div>
                <div className="bar">
                  <i style={{ width: `${Math.min(100, (p.currentInstallment / p.totalInstallments) * 100)}%` }} />
                </div>
                <div className="meta">
                  <span>
                    {paid && <em className="paidtag">จ่ายแล้ว</em>}
                    {locked ? "ผ่อนครบแล้ว · " : ""}งวด {p.currentInstallment}/{p.totalInstallments}
                    {!paid && !done && ` · ตัดวันที่ ${p.billDay}`}
                  </span>
                  <span className="plend">{paid && done ? "ผ่อนครบแล้ว" : `จบ ${p.endLabel}`}</span>
                </div>
              </div>
            </div>
          );
        })}
    </div>
  );
}
