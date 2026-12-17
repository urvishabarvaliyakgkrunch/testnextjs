"use client";

import Icon from "@/components/Icon";

export default function QtyControl({ qty, max, onChange, small = false }) {
  return (
    <div className={`qty ${small ? "sm" : ""}`}>
      <button type="button" aria-label="Decrease quantity" onClick={() => onChange(qty - 1)}><Icon name="minus" size={14} /></button>
      <span aria-live="polite">{qty}</span>
      <button type="button" aria-label="Increase quantity" disabled={qty >= max} onClick={() => onChange(qty + 1)}><Icon name="plus" size={14} /></button>
    </div>
  );
}
