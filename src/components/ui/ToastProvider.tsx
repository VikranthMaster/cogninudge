"use client";

import { Toaster } from "react-hot-toast";

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: {
          background: "var(--card)",
          color: "var(--text)",
          border: "1px solid var(--border)",
          fontFamily: "var(--font-dm-sans), sans-serif",
        },
        success: { iconTheme: { primary: "var(--brand)", secondary: "#fff" } },
        error: { iconTheme: { primary: "var(--accent)", secondary: "#fff" } },
      }}
    />
  );
}
