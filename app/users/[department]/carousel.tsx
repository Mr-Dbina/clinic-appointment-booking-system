"use client";

import { useEffect, useRef, useState } from "react";

const GAP = 18; // matches .carousel-track gap in service_service.css
const SWIPE = 40;

// Port of legacy/public/js/service_service.js: endless carousel with arrows, dots and swipe.
// The first and last `vis` cards are cloned at the ends so the loop wraps without a jump.
export default function Carousel({ cards }: { cards: React.ReactNode[] }) {
  const total = cards.length;
  const container = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(3);
  const [step, setStep] = useState(0); // card width + gap, in px
  const [current, setCurrent] = useState(0);
  const [animate, setAnimate] = useState(false);
  const dragStart = useRef<number | null>(null);

  useEffect(() => {
    const measure = () => {
      const el = container.current;
      if (!el) return;
      const w = el.offsetWidth;
      setVis(w < 601 ? 1 : w < 861 ? 2 : 3);
      const card = el.querySelector<HTMLElement>(".service-card");
      setStep(card ? card.offsetWidth + GAP : 0);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [vis]);

  function go(next: number) {
    if (animate || total === 0) return;
    setAnimate(true);
    setCurrent(next);
  }

  // After sliding onto a clone, jump without animation to the real card it copies.
  function settle() {
    setAnimate(false);
    setCurrent((c) => ((c % total) + total) % total);
  }

  const track = [...cards.slice(-vis), ...cards, ...cards.slice(0, vis)];
  const active = ((current % total) + total) % total;

  return (
    <div className="carousel-wrapper">
      <button type="button" className="carousel-arrow carousel-prev" aria-label="Previous" onClick={() => go(current - 1)}>
        <i className="fa-solid fa-chevron-left"></i>
      </button>
      <button type="button" className="carousel-arrow carousel-next" aria-label="Next" onClick={() => go(current + 1)}>
        <i className="fa-solid fa-chevron-right"></i>
      </button>
      <div
        className="carousel-track-container"
        ref={container}
        onPointerDown={(e) => (dragStart.current = e.clientX)}
        onPointerUp={(e) => {
          if (dragStart.current === null) return;
          const dx = e.clientX - dragStart.current;
          dragStart.current = null;
          if (Math.abs(dx) >= SWIPE) go(current + (dx < 0 ? 1 : -1));
        }}
      >
        <div
          className="carousel-track"
          onTransitionEnd={(e) => e.target === e.currentTarget && settle()}
          style={{
            transform: `translateX(-${(current + vis) * step}px)`,
            transition: animate ? "transform 0.42s cubic-bezier(0.4,0,0.2,1)" : "none",
          }}
        >
          {track.map((card, i) => (
            <div key={i} style={{ display: "contents" }}>
              {card}
            </div>
          ))}
        </div>
      </div>
      <div className="carousel-controls">
        <div className="carousel-dots">
          {cards.map((_, i) => (
            <div key={i} className={`dot${i === active ? " active" : ""}`} onClick={() => i !== active && go(i)} />
          ))}
        </div>
      </div>
    </div>
  );
}
