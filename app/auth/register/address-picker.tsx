"use client";

import { useEffect, useRef, useState } from "react";

// Port of legacy/public/js/address.js: Region > Province > City/Municipality > Barangay from the PSGC API.
const PSGC = "https://psgc.gitlab.io/api";
const LABELS = ["Region", "Province", "City / Municipality", "Barangay"];
const ICONS = ["earth-asia", "map", "city", "house"];

type Place = { code: string; name: string };
export type Address = { region: string; province: string; city: string; barangay: string };

export default function AddressPicker({ onChange }: { onChange: (address: Address) => void }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const started = useRef(false);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  // Index = step. A region without provinces (NCR) leaves index 1 null.
  const [picked, setPicked] = useState<(Place | null)[]>([null, null, null, null]);
  const [items, setItems] = useState<Place[] | "loading" | "error">("loading");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const close = (e: MouseEvent) => {
      // composedPath: the clicked node may already be unmounted by the re-render.
      if (!wrapper.current || !e.composedPath().includes(wrapper.current)) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  async function load(s: number, p: (Place | null)[]): Promise<void> {
    setStep(s);
    setQuery("");
    setItems("loading");
    let url = `${PSGC}/regions/`;
    if (s === 1) url = `${PSGC}/regions/${p[0]!.code}/provinces/`;
    if (s === 2)
      url = p[1]
        ? `${PSGC}/provinces/${p[1].code}/cities-municipalities/`
        : `${PSGC}/regions/${p[0]!.code}/cities-municipalities/`;
    if (s === 3) url = `${PSGC}/cities-municipalities/${p[2]!.code}/barangays/`;

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`PSGC ${res.status}`);
      const data: Place[] = await res.json();
      if (s === 1 && data.length === 0) return load(2, p);
      setItems(data.sort((a, b) => a.name.localeCompare(b.name)));
    } catch (e) {
      console.error("PSGC error", e);
      setItems("error");
    }
  }

  function toggle(e: React.MouseEvent) {
    e.stopPropagation();
    if (open) return setOpen(false);
    setOpen(true);
    if (!started.current) {
      started.current = true;
      load(0, picked);
    }
    setTimeout(() => search.current?.focus(), 0);
  }

  function pick(item: Place) {
    const next = [...picked];
    next[step] = item;
    setPicked(next);
    onChange({
      region: next[0]?.name ?? "",
      province: next[1]?.name ?? "",
      city: next[2]?.name ?? "",
      barangay: next[3]?.name ?? "",
    });
    if (step < 3) load(step + 1, next);
    else setOpen(false);
  }

  const names = picked.filter((p): p is Place => p !== null).map((p) => p.name);
  const q = query.toLowerCase().trim();
  const hits = Array.isArray(items) && q ? items.filter((i) => i.name.toLowerCase().includes(q)) : items;

  return (
    <div className={`field span-2${open ? " focused" : ""}`} ref={wrapper}>
      <label htmlFor="address">Address</label>
      <div className="control">
        <button id="address" type="button" className={`trigger${open ? " open" : ""}`} onClick={toggle} aria-expanded={open}>
          <i className="fa-solid fa-location-dot addr-icon"></i>
          <span id="addressPillText" className={names.length ? undefined : "placeholder"}>
            {names.length ? names.join(" / ") : "Region, province, city or municipality, barangay"}
          </span>
          <i className="fa-solid fa-chevron-down addr-chevron"></i>
        </button>
        <div className={`addr-dropdown${open ? " open" : ""}`}>
          <input
            ref={search}
            type="text"
            className="addr-search"
            placeholder={`Search ${LABELS[step].toLowerCase()}…`}
            autoComplete="off"
            aria-label={`Search ${LABELS[step].toLowerCase()}`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
              if (e.key === "Enter") e.preventDefault(); // don't submit the form
            }}
          />
          <div className="addr-list">
            {hits === "loading" && (
              <div className="addr-loading">
                <i className="fa-solid fa-spinner fa-spin"></i> Loading {LABELS[step].toLowerCase()}…
              </div>
            )}
            {hits === "error" && (
              <div className="addr-no-result">
                <i className="fa-solid fa-circle-exclamation"></i> Failed to load. Try again.
              </div>
            )}
            {Array.isArray(hits) && (
              <>
                <div className="addr-step-header">
                  <i className={`fa-solid fa-${ICONS[step]}`}></i> Select {LABELS[step]}
                </div>
                {hits.length === 0 && (
                  <div className="addr-no-result">
                    <i className="fa-solid fa-circle-exclamation"></i> No results found
                  </div>
                )}
                {hits.map((item) => (
                  <div
                    key={item.code}
                    className="addr-item"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      pick(item);
                    }}
                  >
                    {item.name}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
