"use client";

import { useState } from "react";

type Props = {
  productId: number;
};

export default function ContactSellerButton({ productId }: Props) {
  const [loading, setLoading] = useState(false);

  async function handleContactSeller() {
    setLoading(true);

    try {
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Could not start conversation");
        return;
      }

      window.location.href = `/chat/${data.conversation.id}`;
    } catch (error) {
      console.error("Conversation error:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleContactSeller}
      disabled={loading}
      className="btn w-full py-3.5 text-sm sm:text-base"
    >
      <svg
        className="w-4 h-4 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
      <span>{loading ? "Opening Chat..." : "Contact Seller on Campzii"}</span>
    </button>
  );
}