"use client";

import { useEffect, useRef } from "react";

// A soft light follows the cursor over the footer and reveals a faint dot grid beneath it.
// Nothing moves on its own; touch screens and "reduce motion" users just see the calm static footer.
export default function FooterSpotlight() {
  const ref = useRef(null);
  useEffect(() => {
    const panel = ref.current?.parentElement;
    if (!panel || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const move = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = panel.getBoundingClientRect();
        panel.style.setProperty("--mx", `${e.clientX - r.left}px`);
        panel.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    };
    panel.addEventListener("pointermove", move);
    return () => {
      panel.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return <div ref={ref} className="ft-spot" aria-hidden="true"><i className="ft-spot-glow" /><i className="ft-spot-grid" /></div>;
}
