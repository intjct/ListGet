import { useState } from "react";
import type { AppData, Currency, PayLaterItem, Subscription } from "../types";
import { ACCENTS } from "../types";
import { isTauri } from "../data/persist";
import { guessDomain, faviconUrl } from "../lib/icons";
import { IconEdit, IconClose } from "./Icons";
import { useResolvedTheme } from "../hooks/useResolvedTheme";

interface Props {
  data: AppData;
  updateSettings: (patch: Partial<AppData["settings"]>) => void;
  addSubscription: (s: Omit<Subscription, "id">) => void;
  updateSubscription: (id: string, patch: Partial<Subscription>) => void;
  removeSubscription: (id: string) => void;
  addPaylater: (p: Omit<PayLaterItem, "id">) => void;
  updatePaylater: (id: string, patch: Partial<PayLaterItem>) => void;
  removePaylater: (id: string) => void;
  onExport: () => void;
  onImport: () => void;
}

type Tab = "look" | "general" | "subs" | "paylater" | "data";

function colorFor(name: string): string {
  const palette = ["#e50914", "#1db954", "#ff3b30", "#10a37f", "#3b82f6", "#2a3f9d", "#5b5bd6", "#e8762b"];
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % palette.length;
  return palette[h];
}

export function SettingsPanel(props: Props) {
  const { data, updateSettings } = props;
  const [tab, setTab] = useState<Tab>("look");
  const s = data.settings;
  const theme = useResolvedTheme(s.theme);

  return (
    <div
      className="settings-root"
      data-wt={theme}
      style={{ "--acc": s.accent } as React.CSSProperties}
    >
      <div className="settings-panel">
        <div className="settings-tabs">
          <button aria-pressed={tab === "look"} onClick={() => setTab("look")}>
            ปรับแต่งหน้าตา
          </button>
          <button aria-pressed={tab === "general"} onClick={() => setTab("general")}>
            ทั่วไป
          </button>
          <button aria-pressed={tab === "subs"} onClick={() => setTab("subs")}>
            Subscription
          </button>
          <button aria-pressed={tab === "paylater"} onClick={() => setTab("paylater")}>
            PayLater
          </button>
          <button aria-pressed={tab === "data"} onClick={() => setTab("data")}>
            ข้อมูล
          </button>
        </div>
        <div className="settings-body">
          {tab === "look" && (
            <>
              <div className="sgrp">
                <div className="slbl">มุมวิดเจ็ต</div>
                <div className="sseg">
                  <button
                    aria-pressed={s.corners === "round" && s.background !== "acrylic"}
                    disabled={s.background === "acrylic"}
                    onClick={() => updateSettings({ corners: "round" })}
                  >
                    มน
                  </button>
                  <button aria-pressed={s.corners === "sharp" || s.background === "acrylic"} onClick={() => updateSettings({ corners: "sharp" })}>
                    เหลี่ยม
                  </button>
                </div>
                {s.background === "acrylic" && <p className="snote">พื้นหลังแบบเบลอใช้ได้กับมุมเหลี่ยมเท่านั้น</p>}
              </div>
              <div className="sgrp">
                <div className="slbl">ขอบ</div>
                <div className="sseg">
                  <button aria-pressed={!s.border} onClick={() => updateSettings({ border: false })}>
                    ไม่มีขอบ
                  </button>
                  <button aria-pressed={s.border} onClick={() => updateSettings({ border: true })}>
                    มีขอบ
                  </button>
                </div>
              </div>
              <div className="sgrp">
                <div className="slbl">พื้นหลัง</div>
                <div className="sseg">
                  {(["clear", "acrylic", "solid"] as const).map((bg) => (
                    <button key={bg} aria-pressed={s.background === bg} onClick={() => updateSettings({ background: bg })}>
                      {bg === "acrylic" ? "เบลอ (Acrylic)" : bg === "clear" ? "โปร่งใส" : "ทึบ"}
                    </button>
                  ))}
                </div>
                {s.background === "acrylic" && (
                  <p className="snote">โหมดเบลออาจทำให้ลากหรือย่อขยายวิดเจ็ตหน่วงบน Windows 10 ถ้าหน่วงให้เลือก "โปร่งใส"</p>
                )}
              </div>
              <div className="sgrp">
                <div className="slbl">ธีม</div>
                <div className="sseg">
                  <button aria-pressed={s.theme === "light"} onClick={() => updateSettings({ theme: "light" })}>
                    สว่าง
                  </button>
                  <button aria-pressed={s.theme === "dark"} onClick={() => updateSettings({ theme: "dark" })}>
                    มืด
                  </button>
                  <button aria-pressed={s.theme === "system"} onClick={() => updateSettings({ theme: "system" })}>
                    ตามระบบ
                  </button>
                </div>
              </div>
              <div className="sgrp">
                <div className="slbl">สีหลัก</div>
                <div className="ssw">
                  {ACCENTS.map((c) => (
                    <button
                      key={c}
                      style={{ background: c }}
                      aria-pressed={s.accent === c}
                      onClick={() => updateSettings({ accent: c })}
                      aria-label={c}
                    />
                  ))}
                </div>
              </div>
              <div className="sgrp">
                <div className="slbl">
                  <span>ความทึบ</span>
                  <span>{s.opacity}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={s.opacity}
                  onChange={(e) => updateSettings({ opacity: Number(e.target.value) })}
                />
              </div>
              <label className="stg">
                ปักหมุดตำแหน่ง (ล็อกไม่ให้ลากหรือย่อขยาย)
                <input
                  type="checkbox"
                  checked={s.locked}
                  onChange={(e) => updateSettings({ locked: e.target.checked })}
                />
              </label>
              <div className="sgrp">
                <div className="slbl">เปิด/ปิดส่วนต่างๆ</div>
                {(
                  [
                    ["budget", "แถบงบรายเดือน"],
                    ["paylater", "ผ่อน Shopee PayLater"],
                    ["calendar", "ปฏิทินวันจ่าย"],
                    ["pie", "หน้ากราฟวงกลม"],
                    ["stocks", "หน้าหุ้น"],
                  ] as const
                ).map(([key, label]) => (
                  <label className="stg" key={key}>
                    {label}
                    <input
                      type="checkbox"
                      checked={s.show[key]}
                      onChange={(e) => updateSettings({ show: { ...s.show, [key]: e.target.checked } })}
                    />
                  </label>
                ))}
              </div>
            </>
          )}

          {tab === "general" && <GeneralTab {...props} />}
          {tab === "subs" && <SubsTab {...props} />}
          {tab === "paylater" && <PaylaterTab {...props} />}
          {tab === "data" && <DataTab {...props} />}
        </div>
      </div>
    </div>
  );
}

function GeneralTab({ data, updateSettings }: Props) {
  const s = data.settings;
  return (
    <>
      <div className="sgrp">
        <div className="slbl">งบประมาณต่อเดือน (บาท)</div>
        <div className="sform">
          <input
            className="wide"
            type="number"
            min={0}
            value={s.budgetThb}
            onChange={(e) => updateSettings({ budgetThb: Number(e.target.value) })}
          />
        </div>
      </div>
      <div className="sgrp">
        <div className="slbl">แจ้งเตือนก่อนตัดบิลกี่วัน</div>
        <div className="sform">
          <input
            className="wide"
            type="number"
            min={0}
            max={14}
            value={s.reminderDaysBefore}
            onChange={(e) => updateSettings({ reminderDaysBefore: Number(e.target.value) })}
          />
        </div>
      </div>
      {isTauri && (
        <label className="stg">
          อยู่บนสุดเสมอ
          <input
            type="checkbox"
            checked={s.alwaysOnTop}
            onChange={(e) => updateSettings({ alwaysOnTop: e.target.checked })}
          />
        </label>
      )}
      <p className="snote">ซ่อนวิดเจ็ตด้วยปุ่มลบที่หัวมุมขวาบน แล้วเปิดกลับได้จากไอคอนในถาดระบบ (มุมขวาล่างของหน้าจอ) คลิกซ้ายสลับแสดง/ซ่อน คลิกขวาเปิดเมนู</p>
    </>
  );
}

function SubsTab({ data, addSubscription, updateSubscription, removeSubscription }: Props) {
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const editItem = typeof editing === "string" && editing !== "new" ? data.subscriptions.find((s) => s.id === editing) : null;

  return (
    <div className="sgrp">
      <div className="slbl">รายการ Subscription</div>
      {data.subscriptions.map((s) => (
        <div className="sitem" key={s.id}>
          <div className="n">
            <b>{s.name}</b>
            <span>
              {s.currency === "USD" ? `$${s.amount}` : `฿${s.amount}`} · ทุกวันที่ {s.billDay}
            </span>
          </div>
          <button onClick={() => setEditing(s.id)} aria-label="แก้ไข">
            <IconEdit />
          </button>
          <button onClick={() => removeSubscription(s.id)} aria-label="ลบ">
            <IconClose />
          </button>
        </div>
      ))}

      {editing === "new" || editItem ? (
        <SubForm
          initial={editItem ?? undefined}
          onCancel={() => setEditing(null)}
          onSubmit={(values) => {
            if (editItem) updateSubscription(editItem.id, values);
            else
              addSubscription({
                ...values,
                color: colorFor(values.name),
                letter: values.name.charAt(0).toUpperCase() || "?",
              });
            setEditing(null);
          }}
        />
      ) : (
        <button className="sbtn add" onClick={() => setEditing("new")}>
          + เพิ่ม Subscription
        </button>
      )}
    </div>
  );
}

function SubForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: Subscription;
  onSubmit: (v: Omit<Subscription, "id" | "color" | "letter">) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [currency, setCurrency] = useState<Currency>(initial?.currency ?? "THB");
  const [amount, setAmount] = useState(initial?.amount ?? 0);
  const [billDay, setBillDay] = useState(initial?.billDay ?? 1);
  const [trialEndDate, setTrialEndDate] = useState(initial?.trialEndDate ?? "");
  const [iconDomain, setIconDomain] = useState(initial?.iconDomain ?? guessDomain(initial?.name ?? ""));
  const [domainTouched, setDomainTouched] = useState(Boolean(initial));

  return (
    <div className="sform">
      <label className="wide">
        ชื่อ
        <input
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!domainTouched) setIconDomain(guessDomain(e.target.value));
          }}
          placeholder="เช่น Netflix"
        />
      </label>
      <label>
        สกุลเงิน
        <select value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
          <option value="THB">บาท (THB)</option>
          <option value="USD">ดอลลาร์ (USD)</option>
        </select>
      </label>
      <label>
        ราคา
        <input type="number" min={0} value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
      </label>
      <label>
        ตัดบิลวันที่
        <input type="number" min={1} max={31} value={billDay} onChange={(e) => setBillDay(Number(e.target.value))} />
      </label>
      <label>
        วันหมดทดลองฟรี (ถ้ามี)
        <input type="date" value={trialEndDate ?? ""} onChange={(e) => setTrialEndDate(e.target.value)} />
      </label>
      <label className="wide">
        เว็บไซต์ (สำหรับดึงไอคอน เช่น netflix.com) — เว้นว่างถ้าไม่มี
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {iconDomain && (
            <img
              src={faviconUrl(iconDomain, 32)}
              alt=""
              style={{ width: 20, height: 20, borderRadius: 4, flex: "none" }}
            />
          )}
          <input
            style={{ flex: 1 }}
            value={iconDomain}
            onChange={(e) => {
              setDomainTouched(true);
              setIconDomain(e.target.value);
            }}
            placeholder="netflix.com"
          />
        </div>
      </label>
      <div className="actions">
        <button className="sbtn ghost" onClick={onCancel}>
          ยกเลิก
        </button>
        <button
          className="sbtn"
          onClick={() =>
            name.trim() &&
            onSubmit({
              name: name.trim(),
              currency,
              amount,
              billDay,
              trialEndDate: trialEndDate || null,
              iconDomain: iconDomain.trim() || null,
            })
          }
        >
          บันทึก
        </button>
      </div>
    </div>
  );
}

function PaylaterTab({ data, addPaylater, updatePaylater, removePaylater }: Props) {
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const editItem = typeof editing === "string" && editing !== "new" ? data.paylater.find((p) => p.id === editing) : null;

  return (
    <div className="sgrp">
      <div className="slbl">รายการผ่อน Shopee PayLater</div>
      {data.paylater.map((p) => (
        <div className="sitem" key={p.id}>
          <div className="n">
            <b>{p.name}</b>
            <span>
              ฿{p.installmentAmount}/เดือน · งวด {p.currentInstallment}/{p.totalInstallments}
            </span>
          </div>
          <button onClick={() => setEditing(p.id)} aria-label="แก้ไข">
            <IconEdit />
          </button>
          <button onClick={() => removePaylater(p.id)} aria-label="ลบ">
            <IconClose />
          </button>
        </div>
      ))}

      {editing === "new" || editItem ? (
        <PaylaterForm
          initial={editItem ?? undefined}
          onCancel={() => setEditing(null)}
          onSubmit={(values) => {
            if (editItem) updatePaylater(editItem.id, values);
            else addPaylater(values);
            setEditing(null);
          }}
        />
      ) : (
        <button className="sbtn add" onClick={() => setEditing("new")}>
          + เพิ่มรายการผ่อน
        </button>
      )}
    </div>
  );
}

function PaylaterForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: PayLaterItem;
  onSubmit: (v: Omit<PayLaterItem, "id">) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [installmentAmount, setInstallmentAmount] = useState(initial?.installmentAmount ?? 0);
  const [totalInstallments, setTotalInstallments] = useState(initial?.totalInstallments ?? 1);
  const [currentInstallment, setCurrentInstallment] = useState(initial?.currentInstallment ?? 0);
  const [billDay, setBillDay] = useState(initial?.billDay ?? 1);
  const [endLabel, setEndLabel] = useState(initial?.endLabel ?? "");

  return (
    <div className="sform">
      <label className="wide">
        ชื่อสินค้า
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="เช่น หูฟังไร้สาย" />
      </label>
      <label>
        ยอดผ่อน/เดือน (บาท)
        <input
          type="number"
          min={0}
          value={installmentAmount}
          onChange={(e) => setInstallmentAmount(Number(e.target.value))}
        />
      </label>
      <label>
        จำนวนงวดทั้งหมด
        <input
          type="number"
          min={1}
          value={totalInstallments}
          onChange={(e) => setTotalInstallments(Number(e.target.value))}
        />
      </label>
      <label>
        จ่ายไปแล้วกี่งวด
        <input
          type="number"
          min={0}
          value={currentInstallment}
          onChange={(e) => setCurrentInstallment(Number(e.target.value))}
        />
      </label>
      <label>
        ตัดบิลวันที่
        <input type="number" min={1} max={31} value={billDay} onChange={(e) => setBillDay(Number(e.target.value))} />
      </label>
      <label className="wide">
        จบเมื่อ (ข้อความ เช่น ก.พ. 2027)
        <input value={endLabel} onChange={(e) => setEndLabel(e.target.value)} />
      </label>
      <div className="actions">
        <button className="sbtn ghost" onClick={onCancel}>
          ยกเลิก
        </button>
        <button
          className="sbtn"
          onClick={() =>
            name.trim() &&
            onSubmit({ name: name.trim(), installmentAmount, totalInstallments, currentInstallment, billDay, endLabel })
          }
        >
          บันทึก
        </button>
      </div>
    </div>
  );
}

function DataTab({ onExport, onImport }: Props) {
  return (
    <div className="sgrp">
      <div className="slbl">สำรอง / นำเข้าข้อมูล</div>
      <p className="snote">สำรองข้อมูลทั้งหมด (รายการ, การตั้งค่า) เป็นไฟล์ .json เก็บไว้ หรือกู้คืนจากไฟล์ที่เคยสำรองไว้</p>
      <div className="backup-row">
        <button className="sbtn" onClick={onExport}>
          สำรองข้อมูล
        </button>
        <button className="sbtn ghost" onClick={onImport}>
          นำเข้าข้อมูล
        </button>
      </div>
    </div>
  );
}
