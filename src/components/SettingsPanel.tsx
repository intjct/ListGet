import { useState, type CSSProperties, type ReactNode } from "react";
import type { AppData, Settings } from "../types";
import { ACCENTS } from "../types";
import { isTauri } from "../data/persist";
import { useResolvedTheme } from "../hooks/useResolvedTheme";
import { ExpensesPage, type ExpenseActions } from "./settings/ExpensesPage";
import { UpdatePage } from "./settings/UpdatePage";
import { IconDatabase, IconDownload, IconLayout, IconList, IconPalette, IconWallet } from "./Icons";

interface Props extends ExpenseActions {
  data: AppData;
  updateSettings: (patch: Partial<Settings>) => void;
  onExport: () => void;
  onImport: () => void;
}

const PAGES = [
  { id: "expenses", label: "รายการรายจ่าย", Icon: IconList },
  { id: "budget", label: "งบและแจ้งเตือน", Icon: IconWallet },
  { id: "look", label: "หน้าตาวิดเจ็ต", Icon: IconPalette },
  { id: "sections", label: "หน้าที่แสดง", Icon: IconLayout },
  { id: "data", label: "สำรองข้อมูล", Icon: IconDatabase },
  { id: "update", label: "อัปเดตโปรแกรม", Icon: IconDownload },
] as const;

type PageId = (typeof PAGES)[number]["id"];

const ACCENT_NAMES = ["ม่วง", "ส้ม", "เขียว", "ชมพู", "ฟ้า", "กรมท่า"];

export function SettingsPanel(props: Props) {
  const { data, updateSettings } = props;
  const [page, setPage] = useState<PageId>("expenses");
  const theme = useResolvedTheme(data.settings.theme);

  return (
    <div className="settings-root" data-wt={theme} style={{ "--acc": data.settings.accent } as CSSProperties}>
      <nav className="snav" aria-label="หมวดการตั้งค่า">
        {PAGES.map(({ id, label, Icon }) => (
          <button key={id} aria-current={page === id ? "page" : undefined} title={label} onClick={() => setPage(id)}>
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <main className="smain" key={page}>
        {page === "expenses" && <ExpensesPage {...props} />}
        {page === "budget" && <BudgetPage settings={data.settings} update={updateSettings} />}
        {page === "look" && <LookPage settings={data.settings} update={updateSettings} />}
        {page === "sections" && <SectionsPage settings={data.settings} update={updateSettings} />}
        {page === "data" && <DataPage onExport={props.onExport} onImport={props.onImport} />}
        {page === "update" && <UpdatePage />}
      </main>
    </div>
  );
}

interface PageProps {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="sgrp">
      <h2>{title}</h2>
      <div className="scard">{children}</div>
    </section>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="sline">
      <span className="sline-l">
        {label}
        {hint && <small>{hint}</small>}
      </span>
      {children}
    </div>
  );
}

function Seg<T extends string>({ label, value, options, onChange, disabled = [] }: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
  disabled?: T[];
}) {
  return (
    <span className="sseg" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button key={v} aria-pressed={value === v} disabled={disabled.includes(v)} onClick={() => onChange(v)}>
          {text}
        </button>
      ))}
    </span>
  );
}

function Toggle({ label, hint, checked, onChange }: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="sline">
      <span className="sline-l">
        {label}
        {hint && <small>{hint}</small>}
      </span>
      <input type="checkbox" className="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

function BudgetPage({ settings: s, update }: PageProps) {
  return (
    <>
      <Group title="งบรายเดือน">
        <Row label="งบประมาณ (บาท)" hint="ใช้คำนวณแถบงบในวิดเจ็ต">
          <input
            className="sinput"
            type="number"
            min={0}
            aria-label="งบประมาณต่อเดือน (บาท)"
            value={s.budgetThb || ""}
            placeholder="0"
            onChange={(e) => update({ budgetThb: Number(e.target.value) })}
          />
        </Row>
      </Group>
      <Group title="แจ้งเตือน">
        <Row label="เตือนก่อนตัดบิล">
          <select
            className="sinput"
            aria-label="เตือนก่อนตัดบิล"
            value={s.reminderDaysBefore}
            onChange={(e) => update({ reminderDaysBefore: Number(e.target.value) })}
          >
            {Array.from({ length: 15 }, (_, d) => (
              <option key={d} value={d}>
                {d === 0 ? "ในวันตัดบิล" : `${d} วัน`}
              </option>
            ))}
          </select>
        </Row>
      </Group>
    </>
  );
}

function LookPage({ settings: s, update }: PageProps) {
  const acrylic = s.background === "acrylic";
  return (
    <>
      <Group title="สีและธีม">
        <Row label="ธีม">
          <Seg
            label="ธีม"
            value={s.theme}
            options={[["light", "สว่าง"], ["dark", "มืด"], ["system", "ตามระบบ"]]}
            onChange={(theme) => update({ theme })}
          />
        </Row>
        <Row label="สีหลัก">
          <span className="ssw" role="group" aria-label="สีหลัก">
            {ACCENTS.map((c, i) => (
              <button
                key={c}
                style={{ background: c }}
                aria-pressed={s.accent === c}
                aria-label={ACCENT_NAMES[i]}
                title={ACCENT_NAMES[i]}
                onClick={() => update({ accent: c })}
              />
            ))}
          </span>
        </Row>
      </Group>

      <Group title="พื้นหลังและรูปทรง">
        <Row label="พื้นหลัง" hint={acrylic ? "เบลออาจทำให้ลากหรือย่อขยายหน่วงบน Windows 10" : undefined}>
          <Seg
            label="พื้นหลัง"
            value={s.background}
            options={[["clear", "โปร่งใส"], ["acrylic", "เบลอ"], ["solid", "ทึบ"]]}
            onChange={(background) => update({ background })}
          />
        </Row>
        {s.background !== "solid" && (
          <Row label={`ความทึบ ${s.opacity}%`}>
            <input
              type="range"
              min={20}
              max={100}
              aria-label="ความทึบ"
              value={s.opacity}
              onChange={(e) => update({ opacity: Number(e.target.value) })}
            />
          </Row>
        )}
        <Row label="มุม" hint={acrylic ? "พื้นหลังเบลอใช้ได้กับมุมเหลี่ยมเท่านั้น" : undefined}>
          <Seg
            label="มุม"
            value={acrylic ? "sharp" : s.corners}
            options={[["round", "มน"], ["sharp", "เหลี่ยม"]]}
            disabled={acrylic ? ["round"] : []}
            onChange={(corners) => update({ corners })}
          />
        </Row>
        <Toggle label="เส้นขอบสี" checked={s.border} onChange={(border) => update({ border })} />
      </Group>

      <Group title="ตำแหน่ง">
        <Toggle
          label="ปักหมุด"
          hint="ล็อกไม่ให้ลากหรือย่อขยาย"
          checked={s.locked}
          onChange={(locked) => update({ locked })}
        />
        {isTauri && (
          <>
            <Toggle
              label="อยู่บนสุดเสมอ"
              checked={s.alwaysOnTop}
              onChange={(alwaysOnTop) => update(alwaysOnTop ? { alwaysOnTop, onDesktop: false } : { alwaysOnTop })}
            />
            <Toggle
              label="ฝังบนเดสก์ท็อป"
              hint="กด Win+D แล้ววิดเจ็ตไม่พับ แต่หน้าต่างอื่นทับได้"
              checked={s.onDesktop}
              onChange={(onDesktop) => update(onDesktop ? { onDesktop, alwaysOnTop: false } : { onDesktop })}
            />
          </>
        )}
      </Group>
      <p className="snote">
        ซ่อนวิดเจ็ตด้วยปุ่มลบมุมขวาบน เปิดกลับได้จากไอคอนในถาดระบบ (ข้างนาฬิกา) คลิกซ้ายสลับแสดง/ซ่อน คลิกขวาเปิดเมนู
      </p>
    </>
  );
}

function SectionsPage({ settings: s, update }: PageProps) {
  const items = [
    ["budget", "แถบงบรายเดือน"],
    ["paylater", "ผ่อน Shopee PayLater"],
    ["pie", "หน้ากราฟวงกลม"],
    ["calendar", "ปฏิทินวันจ่าย (ในหน้ากราฟ)"],
    ["stocks", "หน้าหุ้น"],
  ] as const;
  return (
    <Group title="แสดงในวิดเจ็ต">
      {items.map(([key, label]) => (
        <Toggle
          key={key}
          label={label}
          checked={s.show[key]}
          onChange={(v) => update({ show: { ...s.show, [key]: v } })}
        />
      ))}
    </Group>
  );
}

function DataPage({ onExport, onImport }: { onExport: () => void; onImport: () => void }) {
  return (
    <Group title="สำรองข้อมูล">
      <Row label="บันทึกเป็นไฟล์" hint="รายการและการตั้งค่าทั้งหมด (.json)">
        <button className="sbtn" onClick={onExport}>
          สำรองข้อมูล
        </button>
      </Row>
      <Row label="กู้คืนจากไฟล์" hint="ข้อมูลปัจจุบันจะถูกแทนที่ทั้งหมด">
        <button className="sbtn ghost" onClick={onImport}>
          นำเข้าข้อมูล
        </button>
      </Row>
    </Group>
  );
}
