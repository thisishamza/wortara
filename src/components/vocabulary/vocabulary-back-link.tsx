"use client";

// Returns to the vocabulary list with the filters the learner last used.

import { useRouter } from "next/navigation";

export const VOCAB_LIST_URL_KEY = "wortara:vocab-list-url";

export function VocabularyBackLink() {
  const router = useRouter();

  return (
    <button
      type="button"
      className="rd-vdetail-back"
      onClick={() => {
        let target = "/vocabulary";
        try {
          const saved = window.sessionStorage.getItem(VOCAB_LIST_URL_KEY);
          if (saved && saved.startsWith("/vocabulary")) target = saved;
        } catch {
          // Ignore storage errors and use the plain list URL.
        }
        router.push(target);
      }}
    >
      <span aria-hidden="true">←</span> Back to vocabulary
    </button>
  );
}
