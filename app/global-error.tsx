"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global application error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', padding: '1rem', fontFamily: 'sans-serif' }}>
          <div style={{ maxWidth: '400px', width: '100%', padding: '2rem', border: '2px solid black', borderRadius: '8px', background: '#fff' }}>
            <h2 style={{ marginTop: 0, color: 'red' }}>Critical Error</h2>
            <p>A critical error occurred. Please try reloading the page.</p>
            <button 
              onClick={() => reset()}
              style={{ padding: '0.5rem 1rem', background: 'black', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
