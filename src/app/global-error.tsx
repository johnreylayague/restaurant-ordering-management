"use client";

import { useEffect } from "react";
import { LuRefreshCw, LuTriangleAlert } from "react-icons/lu";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global application error:", error.digest ?? error.message);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "64px 16px",
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          backgroundColor: "#faf9f7",
          color: "#1c1917",
        }}
      >
        <main
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            maxWidth: "28rem",
            width: "100%",
          }}
        >
          <div
            style={{
              marginBottom: "16px",
              display: "flex",
              height: "56px",
              width: "56px",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "9999px",
              backgroundColor: "rgba(220, 38, 38, 0.1)",
              color: "#dc2626",
            }}
          >
            <LuTriangleAlert
              style={{ height: "28px", width: "28px" }}
              aria-hidden="true"
            />
          </div>
          <p
            style={{
              margin: 0,
              fontSize: "14px",
              fontWeight: 600,
              letterSpacing: "0.025em",
              textTransform: "uppercase",
              color: "#dc2626",
            }}
          >
            Error
          </p>
          <h1
            style={{
              margin: "8px 0 0",
              fontSize: "30px",
              fontWeight: 700,
              letterSpacing: "-0.025em",
              lineHeight: 1.2,
            }}
          >
            Something went wrong
          </h1>
          <p
            style={{
              margin: "8px 0 0",
              fontSize: "14px",
              lineHeight: 1.5,
              color: "#57534e",
            }}
          >
            An unexpected error prevented the application from loading. Please
            try again.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "24px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "10px 16px",
              fontSize: "14px",
              fontWeight: 500,
              borderRadius: "8px",
              border: "none",
              backgroundColor: "#c2410c",
              color: "#ffffff",
              cursor: "pointer",
            }}
          >
            <LuRefreshCw
              style={{ height: "16px", width: "16px" }}
              aria-hidden="true"
            />
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
