"use client";

import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";

interface ProductPurchaseButtonProps {
  productSlug: string;
  providerLabel: string;
  buttonLabel: string;
}

export function ProductPurchaseButton({
  productSlug,
  providerLabel,
  buttonLabel,
}: ProductPurchaseButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleBuy() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/outbound-click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productSlug,
          sourcePath: window.location.pathname,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.checkoutUrl) {
        setError(data.error || "External checkout is not currently available.");
        return;
      }
      window.open(data.checkoutUrl, "_blank", "noopener,noreferrer");
    } catch {
      setError("Could not open external checkout. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={loading}
        onClick={handleBuy}
        data-cursor="BUY"
        className="daw-cta-primary"
      >
        <span>{loading ? "Opening…" : buttonLabel}</span>
        <ArrowUpRight className="h-4 w-4 text-[#38e8ff]" />
      </button>
      <p className="text-xs text-[#6c7a8e]">
        Checkout and delivery are handled externally by {providerLabel}.
      </p>
      {error && <p className="text-xs text-[#ff3b9a]">{error}</p>}
    </div>
  );
}
