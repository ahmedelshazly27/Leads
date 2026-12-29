"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

function useInView<T extends Element>(threshold = 0.15) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView] as const;
}

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`fx-reveal ${className}`} data-in={inView} style={{ transitionDelay: `${delay}s` }}>
      {children}
    </div>
  );
}

/** Sticky left column whose list highlights the card currently in view (as on the template). */
export function Capabilities({
  head,
  items,
  children,
}: {
  head: ReactNode;
  items: string[];
  children: ReactNode;
}) {
  const [active, setActive] = useState(0);
  const cardsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = cardsRef.current;
    if (!root) return;
    const cards = [...root.children];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(cards.indexOf(e.target));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);
  return (
    <section className="fx-caps" id="capabilities">
      <div className="fx-caps__left">
        {head}
        <ul className="fx-caps__list">
          {items.map((t, i) => (
            <li key={t} data-on={i === active}>
              {t}
            </li>
          ))}
        </ul>
      </div>
      <div className="fx-caps__cards" ref={cardsRef}>
        {children}
      </div>
    </section>
  );
}
