"use client";

import { useEffect, useRef, useState } from "react";

// Port of legacy/public/js/dob.js: calendar with a manual MM/DD/YYYY entry mode. Future dates are blocked.
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const short = (d: Date) => MONTHS[d.getMonth()].slice(0, 3);

export default function DobPicker({ onChange }: { onChange: (iso: string) => void }) {
  const field = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selected, setSelected] = useState<Date | null>(null);
  const [view, setView] = useState(() => {
    const t = new Date();
    return { year: t.getFullYear() - 25, month: t.getMonth() };
  });
  const [edit, setEdit] = useState({ month: "", day: "", year: "" });

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      // composedPath: the clicked node may already be unmounted by the re-render.
      if (!field.current || !e.composedPath().includes(field.current)) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [open]);

  function select(date: Date | null) {
    setSelected(date);
    if (date) setView({ year: date.getFullYear(), month: date.getMonth() });
    onChange(date ? toISO(date) : "");
    if (date) setTimeout(() => setOpen(false), 150);
  }

  function changeMonth(dir: number) {
    setView(({ year, month }) => {
      const m = month + dir;
      return m > 11 ? { year: year + 1, month: 0 } : m < 0 ? { year: year - 1, month: 11 } : { year, month: m };
    });
  }

  function startEdit() {
    const d = selected ?? new Date();
    setEdit({
      month: String(d.getMonth() + 1).padStart(2, "0"),
      day: String(d.getDate()).padStart(2, "0"),
      year: String(d.getFullYear()),
    });
    setEditMode(true);
  }

  function confirmEdit() {
    const m = parseInt(edit.month) - 1;
    const d = parseInt(edit.day);
    const y = parseInt(edit.year);
    if (isNaN(m) || isNaN(d) || isNaN(y)) return;
    const date = new Date(y, m, d);
    if (date > new Date()) return;
    select(date);
    setEditMode(false);
  }

  const today = new Date();
  const firstDay = new Date(view.year, view.month, 1).getDay();
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();

  return (
    <div className="field" ref={field}>
      <label htmlFor="dob">Date of birth</label>
      <div className="control">
        <button
          id="dob"
          type="button"
          className={`trigger${selected ? "" : " placeholder"}${open ? " open" : ""}`}
          onClick={() => {
            setEditMode(false);
            setOpen((o) => !o);
          }}
        >
          {selected ? `${short(selected)} ${selected.getDate()}, ${selected.getFullYear()}` : "Select date"}
        </button>
        <span className="icon">
          <i className="fa-solid fa-calendar-days"></i>
        </span>

        <div className={`dob-cal${open ? " active" : ""}`}>
          {open && (
            <>
              <div className="dob-header">
                <div className="dob-header-label">Date of birth</div>
                <div className="dob-header-date">
                  {selected ? `${DAYS[selected.getDay()]}, ${short(selected)} ${selected.getDate()}` : "Select date"}
                </div>
                <button type="button" className="dob-edit-btn" aria-label="Type the date" onClick={() => (editMode ? setEditMode(false) : startEdit())}>
                  <i className="fa-solid fa-pen"></i>
                </button>
              </div>

              {!editMode ? (
                <div>
                  <div className="dob-nav">
                    <button type="button" className="dob-nav-btn" aria-label="Previous month" onClick={() => changeMonth(-1)}>
                      <i className="fa-solid fa-chevron-left"></i>
                    </button>
                    <span className="dob-month-label">
                      {MONTHS[view.month]} {view.year}
                    </span>
                    <button type="button" className="dob-nav-btn" aria-label="Next month" onClick={() => changeMonth(1)}>
                      <i className="fa-solid fa-chevron-right"></i>
                    </button>
                  </div>
                  <div className="dob-day-headers">
                    {DAYS.map((d, i) => (
                      <span key={i}>{d[0]}</span>
                    ))}
                  </div>
                  <div className="dob-grid">
                    {Array.from({ length: firstDay }, (_, i) => (
                      <div key={`e${i}`} className="dob-day empty" />
                    ))}
                    {Array.from({ length: daysInMonth }, (_, i) => {
                      const date = new Date(view.year, view.month, i + 1);
                      const future = date > today;
                      const cls =
                        "dob-day" +
                        (future ? " disabled" : "") +
                        (sameDay(date, today) ? " today" : "") +
                        (selected && sameDay(date, selected) ? " selected" : "");
                      return (
                        <button key={i} type="button" className={cls} disabled={future} onClick={() => select(date)}>
                          {i + 1}
                        </button>
                      );
                    })}
                  </div>
                  <div className="dob-cal-footer">
                    <button type="button" className="dob-clear" onClick={() => select(null)}>
                      Clear
                    </button>
                    <button type="button" className="dob-today" onClick={() => select(new Date())}>
                      Today
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="dob-edit-wrap">
                    <p className="dob-edit-label">Enter Date</p>
                    <div className="dob-edit-fields">
                      {(
                        [
                          ["month", "Month", 1, 12, "MM"],
                          ["day", "Day", 1, 31, "DD"],
                          ["year", "Year", 1900, 2099, "YYYY"],
                        ] as const
                      ).map(([key, label, min, max, ph], i) => (
                        <div key={key} style={{ display: "contents" }}>
                          {i > 0 && <span className="dob-edit-sep">/</span>}
                          <div className="dob-edit-group">
                            <label htmlFor={`dobEdit-${key}`}>{label}</label>
                            <input
                              id={`dobEdit-${key}`}
                              type="number"
                              min={min}
                              max={max}
                              placeholder={ph}
                              value={edit[key]}
                              onChange={(e) => setEdit((v) => ({ ...v, [key]: e.target.value }))}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="dob-edit-format">Format: MM/DD/YYYY</p>
                  </div>
                  <div className="dob-cal-footer">
                    <button type="button" className="dob-clear" onClick={() => setEditMode(false)}>
                      Cancel
                    </button>
                    <button type="button" className="dob-today" onClick={confirmEdit}>
                      OK
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
