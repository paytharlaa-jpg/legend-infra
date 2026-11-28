/** Placeholder wordmark until the final logo is supplied. Swap the SVG/text here. */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 12, color: light ? "var(--ivory)" : "inherit" }}>
      <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden>
        <rect x="1" y="1" width="38" height="38" rx="2" fill="none" stroke="#c9a24b" strokeWidth="2" />
        <path d="M11 8v24h18" fill="none" stroke="#c9a24b" strokeWidth="3.2" />
        <path d="M18 8v17M24 14v11" stroke="currentColor" strokeWidth="2.2" />
      </svg>
      <span style={{ display: "flex", flexDirection: "column", lineHeight: 1 }}>
        <span style={{ fontFamily: "var(--font-display)", fontSize: 24, letterSpacing: "0.02em", fontWeight: 500 }}>Legend</span>
        <span style={{ fontSize: 9.5, letterSpacing: "0.42em", fontWeight: 700, color: "#c9a24b", marginTop: 3 }}>INFRA</span>
      </span>
    </span>
  );
}
