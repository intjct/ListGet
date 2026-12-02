import { useState, type FormEvent, type ReactNode } from "react";
import type { AppData, BillCycle, Currency, PayLaterItem, Settings, SortMode, Subscription } from "../../types";
import { faviconUrl, guessDomain } from "../../lib/icons";
import { daysUntilBill, thb, THAI_MONTH_SHORT, type BillSchedule } from "../../lib/format";
import { IconAvatar } from "../IconAvatar";
import { IconChevronLeft, IconChevronRight, IconPlus, IconTrash } from "../Icons";

export interface ExpenseActions {
  addSubscription: (s: Omit<Subscription, "id">) => void;
  updateSubscription: (id: string, patch: Partial<Subscription>) => void;
  removeSubscription: (id: string) => void;
  addPaylater: (p: Omit<PayLaterItem, "id">) => void;
  updatePaylater: (id: string, patch: Partial<PayLaterItem>) => void;
  removePaylater: (id: string) => void;
}

type Editing = { kind: "sub" | "paylater"; id: string | null } | null;

const byNextBill = <T extends BillSchedule>(items: T[]) =>
  [...items].sort((a, b) => daysUntilBill(a) - daysUntilBill(b));

function colorFor(name: string): string {
  const palette = ["#e50914", "#1db954", "#ff3b30", "#10a37f", "#3b82f6", "#2a3f9d", "#5b5bd6", "#e8762b"];
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % palette.length;
  return palette[h];
}

type PageProps = ExpenseActions & { data: AppData; updateSettings: (patch: Partial<Settings>) => void };

export function ExpensesPage({ data, updateSettings, ...actions }: PageProps) {
  const [editing, setEditing] = useState<Editing>(null);
  const close = () => setEditing(null);

  if (editing?.kind === "sub") {
    const item = data.subscriptions.find((s) => s.id === editing.id);
    return (
      <SubForm
        initial={item}
        onBack={close}
        onDelete={() => {
          if (item) actions.removeSubscription(item.id);
          close();
        }}
        onSubmit={(values) => {
          if (item) actions.updateSubscription(item.id, values);
          else
            actions.addSubscription({
              ...values,
              color: colorFor(values.name),
              letter: values.name.charAt(0).toUpperCase(),
            });
          close();
        }}
      />
    );
  }

  if (editing?.kind === "paylater") {
    const item = data.paylater.find((p) => p.id === editing.id);
    return (
      <PaylaterForm
        initial={item}
        onBack={close}
        onDelete={() => {
          if (item) actions.removePaylater(item.id);
          close();
        }}
        onSubmit={(values) => {
          if (item) actions.updatePaylater(item.id, values);
          else actions.addPaylater(values);
          close();
        }}
      />
    );
  }

  return (
    <>
      <ListSection
        title="Subscription"
        onAdd={() => setEditing({ kind: "sub", id: null })}
        extra={<SortPicker value={data.settings.sortMode} onChange={(sortMode) => updateSettings({ sortMode })} />}
      >
        {(data.settings.sortMode === "manual" ? data.subscriptions : byNextBill(data.subscriptions)).map((s) => (
          <button className="srow" key={s.id} onClick={() => setEditing({ kind: "sub", id: s.id })}>
            <IconAvatar domain={s.iconDomain} color={s.color} letter={s.letter} />
            <span className="srow-n">
              <b>{s.name}</b>
              <small>
                {s.cycle === "yearly"
                  ? `รายปี · ${s.billDay} ${THAI_MONTH_SHORT[(s.billMonth ?? 1) - 1]}`
                  : `ทุกวันที่ ${s.billDay}`}
              </small>
            </span>
            <span className="srow-p">{s.currency === "USD" ? `$${s.amount}` : `฿${thb(s.amount)}`}</span>
            <IconChevronRight />
          </button>
        ))}
      </ListSection>

      <ListSection title="ผ่อน Shopee PayLater" onAdd={() => setEditing({ kind: "paylater", id: null })}>
        {byNextBill(data.paylater).map((p) => (
          <button className="srow" key={p.id} onClick={() => setEditing({ kind: "paylater", id: p.id })}>
            <span className="srow-n">
              <b>{p.name}</b>
              <small>
                งวด {p.currentInstallment}/{p.totalInstallments} · ทุกวันที่ {p.billDay}
              </small>
            </span>
            <span className="srow-p">฿{thb(p.installmentAmount)}</span>
            <IconChevronRight />
          </button>
        ))}
      </ListSection>
    </>
  );
}

function SortPicker({ value, onChange }: { value: SortMode; onChange: (v: SortMode) => void }) {
  const options: [SortMode, string][] = [
    ["date", "ตามวันตัดบิล"],
    ["manual", "จัดเอง"],
  ];
  return (
    <div className="ssort">
      <span className="sseg" role="group" aria-label="เรียงรายการ">
        {options.map(([v, text]) => (
          <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>
            {text}
          </button>
        ))}
      </span>
      {value === "manual" && <p className="snote">ลากรายการขึ้นลงบนวิดเจ็ตเพื่อจัดลำดับ</p>}
    </div>
  );
}

function ListSection({ title, onAdd, extra, children }: {
  title: string;
  onAdd: () => void;
  extra?: ReactNode;
  children: ReactNode[];
}) {
  return (
    <section className="sgrp">
      <div className="shead">
        <h2>{title}</h2>
        <button className="sbtn ghost" onClick={onAdd}>
          <IconPlus size={14} /> เพิ่ม
        </button>
      </div>
      {extra}
      <div className="scard slist">{children.length ? children : <p className="snote sempty">ยังไม่มีรายการ</p>}</div>
    </section>
  );
}

function Field({ label, hint, error, wide, children }: {
  label: string;
  hint?: string;
  error?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={wide ? "wide" : undefined}>
      {label}
      {children}
      {error ? (
        <span className="serr" role="alert">
          {error}
        </span>
      ) : (
        hint && <span className="shint">{hint}</span>
      )}
    </label>
  );
}

function DaySelect({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(Number(e.target.value))}>
      {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
        <option key={d} value={d}>
          {d}
        </option>
      ))}
    </select>
  );
}

function FormPage({ title, isNew, onBack, onDelete, onSubmit, children }: {
  title: string;
  isNew: boolean;
  onBack: () => void;
  onDelete: () => void;
  onSubmit: () => void;
  children: ReactNode;
}) {
  const [confirming, setConfirming] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    onSubmit();
  }

  return (
    <form className="sgrp" onSubmit={submit} noValidate>
      <div className="shead">
        <button type="button" className="sback" onClick={onBack}>
          <IconChevronLeft /> กลับ
        </button>
        <h2>{title}</h2>
      </div>
      <div className="scard sform">{children}</div>
      <div className="sactions">
        {!isNew &&
          (confirming ? (
            <span className="sconfirm">
              <button type="button" className="sbtn danger" onClick={onDelete}>
                ยืนยันลบ
              </button>
              <button type="button" className="sbtn ghost" onClick={() => setConfirming(false)}>
                ไม่ลบ
              </button>
            </span>
          ) : (
            <button type="button" className="sbtn ghost dangertext" onClick={() => setConfirming(true)}>
              <IconTrash size={14} /> ลบรายการ
            </button>
          ))}
        <span className="sactions-end">
          <button type="button" className="sbtn ghost" onClick={onBack}>
            ยกเลิก
          </button>
          <button type="submit" className="sbtn">
            บันทึก
          </button>
        </span>
      </div>
    </form>
  );
}

function SubForm({ initial, onSubmit, onBack, onDelete }: {
  initial?: Subscription;
  onSubmit: (v: Omit<Subscription, "id" | "color" | "letter">) => void;
  onBack: () => void;
  onDelete: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [currency, setCurrency] = useState<Currency>(initial?.currency ?? "THB");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [billDay, setBillDay] = useState(initial?.billDay ?? 1);
  const [cycle, setCycle] = useState<BillCycle>(initial?.cycle ?? "monthly");
  const [billMonth, setBillMonth] = useState(initial?.billMonth ?? new Date().getMonth() + 1);
  const [trialEndDate, setTrialEndDate] = useState(initial?.trialEndDate ?? "");
  const [iconDomain, setIconDomain] = useState(initial?.iconDomain ?? "");
  const [domainTouched, setDomainTouched] = useState(Boolean(initial));
  const [submitted, setSubmitted] = useState(false);

  const nameError = name.trim() ? undefined : "ใส่ชื่อบริการ";
  const amountError = amount !== "" && Number(amount) >= 0 ? undefined : "ใส่ราคา (0 ขึ้นไป)";

  return (
    <FormPage
      title={initial ? `แก้ไข ${initial.name}` : "เพิ่ม Subscription"}
      isNew={!initial}
      onBack={onBack}
      onDelete={onDelete}
      onSubmit={() => {
        setSubmitted(true);
        if (nameError || amountError) return;
        onSubmit({
          name: name.trim(),
          currency,
          amount: Number(amount),
          billDay,
          cycle,
          billMonth: cycle === "yearly" ? billMonth : undefined,
          // A tick from the old cycle would mean something else in the new one.
          ...(initial && cycle !== (initial.cycle ?? "monthly") ? { paidMonth: null } : {}),
          trialEndDate: trialEndDate || null,
          iconDomain: iconDomain.trim() || null,
        });
      }}
    >
      <Field label="ชื่อ" wide error={submitted ? nameError : undefined}>
        <input
          autoFocus
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!domainTouched) setIconDomain(guessDomain(e.target.value));
          }}
          placeholder="Netflix"
        />
      </Field>
      <Field label="รอบบิล" wide>
        <select value={cycle} onChange={(e) => setCycle(e.target.value as BillCycle)}>
          <option value="monthly">รายเดือน</option>
          <option value="yearly">รายปี</option>
        </select>
      </Field>
      <Field label={cycle === "yearly" ? "ราคาต่อปี" : "ราคาต่อเดือน"} error={submitted ? amountError : undefined}>
        <input type="number" min={0} step="any" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </Field>
      <Field label="สกุลเงิน">
        <select value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
          <option value="THB">บาท (฿)</option>
          <option value="USD">ดอลลาร์ ($)</option>
        </select>
      </Field>
      <Field label={cycle === "yearly" ? "ตัดบิลวันที่" : "ตัดบิลทุกวันที่"}>
        <DaySelect value={billDay} onChange={setBillDay} />
      </Field>
      {cycle === "yearly" && (
        <Field label="ตัดบิลเดือน">
          <select value={billMonth} onChange={(e) => setBillMonth(Number(e.target.value))}>
            {THAI_MONTH_SHORT.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
        </Field>
      )}
      <Field label="หมดทดลองฟรี" hint="เว้นว่างถ้าไม่มี">
        <input type="date" value={trialEndDate} onChange={(e) => setTrialEndDate(e.target.value)} />
      </Field>
      <Field label="เว็บไซต์" wide hint="ใช้ดึงไอคอน เช่น netflix.com">
        <span className="sicon-input">
          {iconDomain && <img src={faviconUrl(iconDomain, 32)} alt="" />}
          <input
            value={iconDomain}
            onChange={(e) => {
              setDomainTouched(true);
              setIconDomain(e.target.value);
            }}
          />
        </span>
      </Field>
    </FormPage>
  );
}

function PaylaterForm({ initial, onSubmit, onBack, onDelete }: {
  initial?: PayLaterItem;
  onSubmit: (v: Omit<PayLaterItem, "id">) => void;
  onBack: () => void;
  onDelete: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [amount, setAmount] = useState(initial ? String(initial.installmentAmount) : "");
  const [total, setTotal] = useState(initial ? String(initial.totalInstallments) : "");
  const [current, setCurrent] = useState(initial ? String(initial.currentInstallment) : "0");
  const [billDay, setBillDay] = useState(initial?.billDay ?? 1);
  const [endLabel, setEndLabel] = useState(initial?.endLabel ?? "");
  const [submitted, setSubmitted] = useState(false);

  const nameError = name.trim() ? undefined : "ใส่ชื่อสินค้า";
  const amountError = amount !== "" && Number(amount) >= 0 ? undefined : "ใส่ยอดผ่อน";
  const totalError = Number.isInteger(Number(total)) && Number(total) >= 1 ? undefined : "ใส่จำนวนงวด (1 ขึ้นไป)";
  const currentError =
    current !== "" && Number(current) >= 0 && (totalError || Number(current) <= Number(total))
      ? undefined
      : "ต้องไม่เกินจำนวนงวดทั้งหมด";

  return (
    <FormPage
      title={initial ? `แก้ไข ${initial.name}` : "เพิ่มรายการผ่อน"}
      isNew={!initial}
      onBack={onBack}
      onDelete={onDelete}
      onSubmit={() => {
        setSubmitted(true);
        if (nameError || amountError || totalError || currentError) return;
        onSubmit({
          name: name.trim(),
          installmentAmount: Number(amount),
          totalInstallments: Number(total),
          currentInstallment: Number(current),
          billDay,
          endLabel: endLabel.trim(),
        });
      }}
    >
      <Field label="ชื่อสินค้า" wide error={submitted ? nameError : undefined}>
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="หูฟังไร้สาย" />
      </Field>
      <Field label="ยอดผ่อนต่อเดือน (บาท)" error={submitted ? amountError : undefined}>
        <input type="number" min={0} step="any" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </Field>
      <Field label="ตัดบิลทุกวันที่">
        <DaySelect value={billDay} onChange={setBillDay} />
      </Field>
      <Field label="จำนวนงวดทั้งหมด" error={submitted ? totalError : undefined}>
        <input type="number" min={1} value={total} onChange={(e) => setTotal(e.target.value)} />
      </Field>
      <Field label="จ่ายไปแล้ว (งวด)" error={submitted ? currentError : undefined}>
        <input type="number" min={0} value={current} onChange={(e) => setCurrent(e.target.value)} />
      </Field>
      <Field label="ผ่อนหมดเมื่อ" wide hint="พิมพ์เป็นข้อความ เช่น ก.พ. 2027">
        <input value={endLabel} onChange={(e) => setEndLabel(e.target.value)} />
      </Field>
    </FormPage>
  );
}
