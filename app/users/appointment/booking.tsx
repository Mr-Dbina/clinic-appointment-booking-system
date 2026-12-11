"use client";

/* eslint-disable @next/next/no-img-element -- appointment.css sizes the logos */
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

// Port of legacy/public/js/appointment.js (+ api/get_slots.php, which this replaces with a direct
// read of time_slots_status, and api/process_appointment.php, replaced by book_appointment()).

export type Service = { id: string; name: string; price: number; department: string; doctorIds: string[] };
type SlotRow = { id: string; slot_date: string; start_time: string; end_time: string; remaining: number; status: Status };
type Status = "available" | "limited" | "booked";
type Slot = { id: string; label: string; status: Status };
type Receipt = {
  appointment_no: string;
  payment_ref: string;
  amount: number;
  doctor_name: string;
  service_name: string;
  slot_date: string;
  start_time: string;
  end_time: string;
  patient_name: string;
  patient_email: string;
};

const WORDS = ["General Check-up", "Skin Consultation", "Prenatal Care", "Vaccination", "Skin Care"];
const LIMITED_THRESHOLD = 3;
const RANK: Record<Status, number> = { available: 3, limited: 2, booked: 1 };
// book_appointment() errors meant for the patient (002_functions.sql); anything else gets a generic message.
const DUPLICATE = "You already have an appointment in this time slot";

const pad = (n: number) => String(n).padStart(2, "0");
const isoDate = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const longDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
};
const time = (t: string) =>
  new Date(`1970-01-01T${t}`).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const peso = (n: number) => `₱${n.toFixed(2)}`;

// One row per start time across the department's doctors; the best status wins, like get_slots.php.
function groupByDate(rows: SlotRow[]) {
  const days: Record<string, Slot[]> = {};
  const byTime = new Map<string, Slot>();
  for (const r of rows) {
    const key = `${r.slot_date} ${r.start_time}`;
    const seen = byTime.get(key);
    if (!seen) {
      const slot = { id: r.id, label: `${time(r.start_time)} – ${time(r.end_time)}`, status: r.status };
      byTime.set(key, slot);
      (days[r.slot_date] ??= []).push(slot);
    } else if (RANK[r.status] > RANK[seen.status]) {
      seen.id = r.id;
      seen.status = r.status;
    }
  }
  return days;
}

export default function Booking({
  services,
  initial,
  loggedIn,
}: {
  services: Service[];
  initial: Service | null;
  loggedIn: boolean;
}) {
  const supabase = useMemo(() => createClient(), []);
  const today = useMemo(() => {
    const t = new Date();
    return isoDate(t.getFullYear(), t.getMonth(), t.getDate());
  }, []);

  const [query, setQuery] = useState(initial?.name ?? "");
  const [service, setService] = useState<Service | null>(initial);
  const [dropdown, setDropdown] = useState(false);
  const [word, setWord] = useState(0);

  const [panel, setPanel] = useState(false);
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [month, setMonth] = useState(() => new Date().getMonth());
  const [days, setDays] = useState<Record<string, Slot[]> | null>(null);
  const [slotError, setSlotError] = useState(false);
  const [reload, setReload] = useState(0);
  const [date, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [chosen, setChosen] = useState<{ date: string; slot: Slot } | null>(null);

  const [pay, setPay] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  // Rotating placeholder while the search box is empty.
  useEffect(() => {
    if (query) return;
    const id = setInterval(() => setWord((w) => (w + 1) % WORDS.length), 2000);
    return () => clearInterval(id);
  }, [query]);

  useEffect(() => {
    const close = () => setDropdown(false);
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPanel(false);
      if (!paying) setPay(false);
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", esc);
    };
  }, [paying]);

  useEffect(() => {
    document.body.style.overflow = panel || pay ? "hidden" : "";
  }, [panel, pay]);

  // Open slots for the shown month, for the doctors of the chosen service's department.
  useEffect(() => {
    if (!panel || !service) return;
    let stale = false;
    const last = new Date(year, month + 1, 0).getDate();
    supabase
      .from("time_slots_status")
      .select("id, slot_date, start_time, end_time, remaining, status")
      .in("doctor_id", service.doctorIds)
      .gte("slot_date", isoDate(year, month, 1))
      .lte("slot_date", isoDate(year, month, last))
      .order("slot_date")
      .order("start_time")
      .then(({ data, error }) => {
        if (stale) return;
        setSlotError(Boolean(error));
        setDays(groupByDate((data ?? []) as SlotRow[]));
      });
    return () => {
      stale = true;
    };
  }, [panel, service, year, month, reload, supabase]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const map = new Map<string, Service[]>();
    for (const s of services) {
      if (q && service?.name !== query && !s.name.toLowerCase().includes(q)) continue;
      map.set(s.department, [...(map.get(s.department) ?? []), s]);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [services, query, service]);

  function pick(s: Service) {
    setService(s);
    setQuery(s.name);
    setDropdown(false);
    setDays(null);
    setDate(null);
    setSlot(null);
    setChosen(null);
  }

  function clearService(e: React.MouseEvent) {
    e.stopPropagation();
    setQuery("");
    setService(null);
    setChosen(null);
    setWord(0);
  }

  function openPanel() {
    const now = new Date();
    setYear(now.getFullYear());
    setMonth(now.getMonth());
    setDays(null);
    setDate(null);
    setSlot(null);
    setPanel(true);
  }

  function changeMonth(dir: number) {
    const d = new Date(year, month + dir, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
    setDays(null);
  }

  function selectDate(iso: string) {
    if (!service) {
      alert("Please select a service first before choosing a date.");
      setPanel(false);
      return;
    }
    setDate(iso);
    setSlot(null);
  }

  function confirmBooking() {
    if (!service) {
      alert("Please select a service first.");
      return;
    }
    let pickedNow = chosen;
    if (date && slot) {
      pickedNow = { date, slot };
      setChosen(pickedNow);
      setPanel(false);
    }
    if (!pickedNow) {
      alert("Please select a date and time first.");
      return;
    }
    setPayError(null);
    setReceipt(null);
    setPay(true);
  }

  async function processPayment() {
    if (!service || !chosen) return;
    if (!loggedIn) {
      window.location.replace("/auth/login");
      return;
    }
    setPaying(true);
    setPayError(null);
    const { data, error } = await supabase.rpc("book_appointment", {
      p_service_id: service.id,
      p_time_slot_id: chosen.slot.id,
    });
    setPaying(false);

    if (error) {
      // P0001 = raise exception in book_appointment(); 23505 = the one-booking-per-slot index caught a race.
      setPayError(
        error.code === "23505" ? DUPLICATE : error.code === "P0001" ? error.message : "Booking failed. Please try again.",
      );
      setReload((r) => r + 1);
      return;
    }

    setReceipt(data as Receipt);
    setQuery("");
    setService(null);
    setChosen(null);
    setDate(null);
    setSlot(null);
  }

  function closePayment() {
    if (paying) return;
    setPay(false);
  }

  function printReceipt() {
    const card = document.querySelector(".receipt-card")?.outerHTML;
    const win = window.open("", "_blank");
    if (!card || !win) return;
    // outerHTML of React-rendered text, so values are already escaped.
    win.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Receipt – Happy Care Clinic</title>
      <style>
        body { font-family: sans-serif; padding: 32px; max-width: 480px; margin: auto; }
        .receipt-card { border: 2px solid #6366f1; border-radius: 16px; overflow: hidden; }
        .receipt-header { padding: 20px 22px 16px; border-bottom: 1px solid #e5e7eb; }
        .receipt-brand { display: flex; align-items: center; gap: 12px; margin-bottom: 6px; }
        .receipt-logo { width: 44px; height: 44px; border-radius: 50%; }
        .receipt-clinic-name { font-size: 1.4rem; color: #f472b6; }
        .receipt-tagline { font-size: .78rem; color: #9ca3af; }
        .receipt-section { padding: 14px 22px; border-bottom: 1px solid #f3f4f6; }
        .receipt-section-title { font-size: .68rem; font-weight: 700; text-transform: uppercase; margin-bottom: 10px; }
        .receipt-row { display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid #f3f4f6; }
        .receipt-label { font-size: .82rem; color: #4b5563; }
        .receipt-value { font-size: .82rem; font-weight: 600; text-align: right; }
        .receipt-vat-note { padding: 12px 22px; text-align: center; font-size: .78rem; font-weight: 700; }
      </style></head><body>${card}</body></html>`);
    win.document.close();
    win.print();
  }

  // Calendar cells.
  const first = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  const daySlots = date && days ? (days[date] ?? []) : [];
  const open = daySlots.filter((s) => s.status !== "booked").length;
  const dayStatus: Status = open === 0 ? "booked" : open < LIMITED_THRESHOLD ? "limited" : "available";
  const DAY = {
    available: { badge: "Available", color: "#16a34a", text: `${open} slots available` },
    limited: { badge: "Limited Slots", color: "#f59e0b", text: `${open} slots left` },
    booked: { badge: "Fully Booked", color: "#ef4444", text: "Fully Booked" },
  }[dayStatus];

  const dateTime = chosen ? `${longDate(chosen.date)} · ${chosen.slot.label}` : "Select date & time";
  const receiptTime = receipt
    ? `${longDate(receipt.slot_date)} · ${time(receipt.start_time)} – ${time(receipt.end_time)}`
    : "";

  return (
    <>
      <div className="appt-hero">
        <h1>Healthcare made simple</h1>
        <p>Find the right doctor and book in seconds</p>
        <div className="appointment-bar">
          <div className="appt-field" id="service-field" onClick={(e) => e.stopPropagation()}>
            <i className="fa-solid fa-magnifying-glass appt-icon"></i>
            <div className="appt-field-text">
              <span className={`appt-label word-rotator${query ? " hidden" : ""}`}>
                {WORDS.map((w, i) => (
                  <span key={w} className={`word${i === word ? " active" : ""}`}>
                    {w}
                  </span>
                ))}
              </span>
              <div className="appt-input-wrap">
                <input
                  type="text"
                  className="appt-value"
                  placeholder="Book Appointment"
                  aria-label="Service"
                  autoComplete="off"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setService(null);
                    setChosen(null);
                    setDropdown(e.target.value.length > 0);
                  }}
                  onClick={() => setDropdown(true)}
                />
                {query && (
                  <i className="fa-solid fa-xmark clear-btn" role="button" aria-label="Clear" onClick={clearService}></i>
                )}
              </div>
            </div>
            <div className={`service-dropdown${dropdown ? " open" : ""}`}>
              <div className="dropdown-list">
                {groups.map(([dept, list]) => (
                  <div key={dept}>
                    <div className="dropdown-group">{dept}</div>
                    {list.map((s) => (
                      <div className="dropdown-item" key={s.id} onClick={() => pick(s)}>
                        <div>
                          <div className="dropdown-name">{s.name}</div>
                          <div className="dropdown-sub">{dept}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
                {groups.length === 0 && (
                  <div className="dropdown-item" style={{ cursor: "default", pointerEvents: "none" }}>
                    <div>
                      <div className="dropdown-name" style={{ color: "#aaa", fontWeight: 500 }}>
                        No results found for &quot;{query}&quot;
                      </div>
                      <div className="dropdown-sub">Try a different keyword</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="appt-divider"></div>
          <div className={`appt-field${panel ? " active" : ""}`} id="datetime-field" onClick={openPanel}>
            <div className="appt-field-text">
              <span className="appt-label-static">Appointment</span>
              <span className="appt-value">{dateTime}</span>
            </div>
          </div>
          <div className="appt-divider"></div>
          <button type="button" className="appt-btn" onClick={confirmBooking}>
            Book Appointment
          </button>

          <div
            id="paymentOverlay"
            className={pay ? "active" : undefined}
            role="dialog"
            aria-modal="true"
            aria-labelledby="payModalTitle"
            onClick={(e) => e.target === e.currentTarget && closePayment()}
          >
            <div className="pay-modal">
              <div className="pay-header">
                <div className="pay-brand">
                  <img className="pay-brand-icon" src="/images/logo.png" alt="" />
                  <div className="pay-brand-name">
                    Happy Care Clinic
                    <span>Medical &amp; Wellness Center</span>
                  </div>
                </div>
                <div className="pay-secure">
                  <i className="fa-solid fa-lock"></i> Secure Payment
                </div>
              </div>

              <div className={`pay-main${receipt ? " hidden" : ""}`}>
                <div className="pay-body">
                  <p className="pay-section-title" id="payModalTitle">
                    Appointment Details
                  </p>
                  <div className="pay-details">
                    <PayRow icon="briefcase-medical" label="Service" value={service?.name ?? "—"} />
                    <PayRow icon="calendar" label="Date & Time" value={dateTime} />
                    <PayRow icon="peso-sign" label="Amount" value={service ? peso(service.price) : "—"} amount />
                  </div>
                  {payError ? (
                    <div className="pay-info-box" role="alert" style={{ color: "#b91c1c", background: "#fef2f2" }}>
                      <i className="fa-solid fa-circle-exclamation"></i>
                      <p>
                        <strong>Booking failed.</strong>
                        <br />
                        {payError}
                      </p>
                    </div>
                  ) : (
                    <div className="pay-info-box">
                      <i className="fa-solid fa-circle-info"></i>
                      <p>
                        <strong>You are about to complete your payment.</strong>
                        <br />A VAT invoice will be provided separately, if applicable.
                      </p>
                    </div>
                  )}
                </div>
                <div className="pay-actions">
                  <button type="button" className="btn-cancel" onClick={closePayment} disabled={paying}>
                    <i className="fa-solid fa-xmark"></i> Cancel
                  </button>
                  <button
                    type="button"
                    className={`btn-pay${paying ? " loading" : ""}`}
                    onClick={processPayment}
                    disabled={paying || payError !== null}
                  >
                    <div className="spinner"></div>
                    <i className="fa-solid fa-lock btn-pay-label"></i>
                    <span className="btn-pay-label">{loggedIn ? "Proceed to Pay" : "Log in to Pay"}</span>
                  </button>
                </div>
                <div className="pay-footer">
                  <p>
                    <i className="fa-solid fa-shield-halved"></i> Your information is secure and will not be shared
                    with third parties.
                  </p>
                </div>
              </div>

              <div className={`pay-success${receipt ? " show" : ""}`}>
                {receipt && (
                  <>
                    <div className="receipt-wrap">
                      <div className="receipt-card">
                        <div className="receipt-header">
                          <div className="receipt-brand">
                            <img className="receipt-logo" src="/images/logo.png" alt="" />
                            <div>
                              <div className="receipt-clinic-name">Happy Care Clinic</div>
                            </div>
                          </div>
                          <div className="receipt-tagline">This is your receipt</div>
                        </div>
                        <div className="receipt-section">
                          <div className="receipt-section-title">Your Details</div>
                          <ReceiptRow label="Name" value={receipt.patient_name} />
                          <ReceiptRow label="Email address" value={receipt.patient_email} />
                          <ReceiptRow label="Date" value={longDate(today)} />
                        </div>
                        <div className="receipt-section">
                          <div className="receipt-section-title">Appointment Details</div>
                          <ReceiptRow label="Doctor" value={receipt.doctor_name} />
                          <ReceiptRow label="Service" value={receipt.service_name} />
                          <ReceiptRow label="Date & Time" value={receiptTime} />
                          <ReceiptRow label="Payment reference" value={receipt.payment_ref} />
                          <ReceiptRow label="Appointment no." value={receipt.appointment_no} />
                          <ReceiptRow label="Amount" value={peso(Number(receipt.amount))} amount />
                        </div>
                        <div className="receipt-vat-note">
                          <p>This is your transaction — it can&apos;t be used to claim VAT</p>
                        </div>
                      </div>
                    </div>
                    <div className="receipt-actions">
                      <button type="button" className="btn-print" onClick={printReceipt}>
                        <i className="fa-solid fa-print"></i> Print Receipt
                      </button>
                      <button type="button" className="btn-done" onClick={closePayment}>
                        <i className="fa-solid fa-check"></i> Done
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        className={`dtp-overlay${panel ? " open" : ""}`}
        onMouseDown={(e) => e.target === e.currentTarget && setPanel(false)}
      >
        <div className="dtp-panel">
          <div className="dtp-panel-header">
            <div className="dtp-panel-header-left">
              <div className="dtp-panel-icon">
                <i className="fa-regular fa-calendar"></i>
              </div>
              <div>
                <div className="dtp-panel-title">Appointment Calendar</div>
                <div className="dtp-panel-sub">Choose a date to book your appointment</div>
              </div>
            </div>
            <div className="dtp-panel-header-right">
              <div className="dtp-legend">
                <div className="legend-item"><span className="legend-dot available"></span>Available</div>
                <div className="legend-item"><span className="legend-dot limited"></span>Limited Slot</div>
                <div className="legend-item"><span className="legend-dot booked"></span>Fully Booked</div>
                <div className="legend-item"><span className="legend-dot NA"></span>Not Available</div>
              </div>
              <button type="button" className="dtp-close-btn" aria-label="Close" onClick={() => setPanel(false)}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>

          <div className="dtp-panel-body">
            <div className="dtp-cal">
              <div className="cal-nav">
                <button type="button" className="cal-nav-btn" aria-label="Previous month" onClick={() => changeMonth(-1)}>
                  <i className="fa-solid fa-chevron-left"></i>
                </button>
                <span className="cal-month-label">
                  {new Date(year, month).toLocaleString("en-US", { month: "long", year: "numeric" })}
                </span>
                <button type="button" className="cal-nav-btn" aria-label="Next month" onClick={() => changeMonth(1)}>
                  <i className="fa-solid fa-chevron-right"></i>
                </button>
              </div>
              <div className="cal-grid-wrap">
                <div className="cal-day-headers">
                  <span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span>
                </div>
                <div className="cal-grid">
                  {Array.from({ length: first }, (_, i) => (
                    <div key={`e${i}`} className="cal-cell cal-empty"></div>
                  ))}
                  {Array.from({ length: count }, (_, i) => {
                    const iso = isoDate(year, month, i + 1);
                    const past = iso < today;
                    const slots = days?.[iso];
                    // Not loaded yet: assume bookable, like the legacy calendar did before its prefetch finished.
                    const none = !past && days !== null && !slots;
                    const free = slots?.filter((s) => s.status !== "booked").length;
                    const dot =
                      past || none
                        ? null
                        : free === undefined || free > LIMITED_THRESHOLD
                          ? "available"
                          : free === 0
                            ? "booked"
                            : "limited";
                    let cls = "cal-cell";
                    if (past) cls += " cal-past";
                    if (iso === today) cls += " cal-today";
                    if (iso === date) cls += " cal-selected";
                    if (none) cls += " cal-na";
                    return (
                      <div key={iso} className={cls} onClick={past || none ? undefined : () => selectDate(iso)}>
                        <span className="cal-num">{i + 1}</span>
                        {dot && <span className={`cal-dot ${dot}`}></span>}
                      </div>
                    );
                  })}
                </div>
              </div>
              {date && days && (
                <div className="cal-summary" style={{ display: "flex" }}>
                  <div className="cal-summary-left">
                    <div className="cal-summary-icon" style={{ color: DAY.color }}></div>
                    <div>
                      <div className="cal-summary-date">{longDate(date)}</div>
                      <span className={`cal-summary-badge ${dayStatus}`}>{DAY.badge}</span>
                    </div>
                  </div>
                  <div className="cal-summary-right">
                    <div className={`cal-summary-count ${dayStatus}`}>{open}</div>
                    <div className="cal-summary-count-label">
                      {open > 0 && (
                        <>
                          slots available
                          <br />
                          <small>You can book an appointment on this date.</small>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
              <p className="cal-hint">Click on a date to view available time slots.</p>
            </div>

            <div className="dtp-divider-v"></div>

            <div className="dtp-slots">
              {date && (
                <div className="slots-header" style={{ display: "flex" }}>
                  <div className="slots-header-icon"></div>
                  <div>
                    <div className="slots-date">{longDate(date)}</div>
                    <div className="slots-count" style={{ color: days ? DAY.color : "#6b7280" }}>
                      {days ? DAY.text : "Loading slots..."}
                    </div>
                  </div>
                </div>
              )}
              <div className="slot-list">
                {!date ? (
                  <div className="slots-empty">
                    <i className="fa-regular fa-calendar"></i>
                    <p>Select a date on the left to see available time slots.</p>
                  </div>
                ) : slotError ? (
                  <div className="slots-empty">
                    <i className="fa-solid fa-circle-exclamation" style={{ color: "#ef4444" }}></i>
                    <p>Failed to load slots. Please try again.</p>
                  </div>
                ) : !days ? (
                  <div className="slots-empty">
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    <p>Fetching available slots...</p>
                  </div>
                ) : daySlots.length === 0 ? (
                  <div className="slots-empty">
                    <i className="fa-regular fa-calendar"></i>
                    <p>No slots available for this date.</p>
                  </div>
                ) : (
                  daySlots.map((s) => {
                    const booked = s.status === "booked";
                    const selected = slot?.id === s.id;
                    return (
                      <div
                        key={s.id}
                        className={`slot-row${booked ? " slot-booked" : ""}${selected ? " slot-selected" : ""}`}
                        onClick={booked ? undefined : () => setSlot(s)}
                      >
                        <i className={`fa-regular fa-clock slot-icon ${booked ? "gray" : selected ? "blue" : "green"}`}></i>
                        <span className="slot-time">{s.label}</span>
                        <span className={`slot-badge ${s.status}`}>
                          {booked ? "Booked" : s.status === "limited" ? "Limited" : "Available"}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
              {date && slot && (
                <div className="slots-footer" style={{ display: "flex" }}>
                  <div className="slots-footer-info">
                    <div className="sfi-label">Selected Date &amp; Time</div>
                    <div className="sfi-value">
                      {longDate(date)} | {slot.label}
                    </div>
                  </div>
                  <button type="button" className="dtp-book-btn" onClick={confirmBooking}>
                    Book Appointment
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function PayRow({ icon, label, value, amount }: { icon: string; label: string; value: string; amount?: boolean }) {
  return (
    <div className="pay-row">
      <div className="pay-row-left">
        <i className={`fa-solid fa-${icon}`}></i> {label}
      </div>
      <div className={`pay-row-right${amount ? " amount" : ""}`}>{value}</div>
    </div>
  );
}

function ReceiptRow({ label, value, amount }: { label: string; value: string; amount?: boolean }) {
  return (
    <div className="receipt-row">
      <span className="receipt-label">{label}</span>
      <span className={`receipt-value${amount ? " amount" : ""}`}>{value}</span>
    </div>
  );
}
