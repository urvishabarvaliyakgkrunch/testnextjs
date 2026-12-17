"use client";

import { useEffect } from "react";

// Toggles a "scrolled" class on <html> (used by the sticky header).
// Scroll-reveal animations are pure CSS (animation-timeline: view()), so no DOM is touched
// before hydration.
export default function ScrollReveal() {
  useEffect(() => {
    const root = document.documentElement;
    const onScroll = () => root.classList.toggle("scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return null;
}
