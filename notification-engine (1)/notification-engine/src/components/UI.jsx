import { useState } from "react";
import C from "../styles/colors";

// ── Shared Input Base Style ───────────────────────────────────────────────────
export const iBase = {
  background: C.surface,
  border: `1px solid ${C.border}`,
  borderRadius: 8,
  padding: "9px 13px",
  color: C.text,
  fontSize: 13,
  outline: "none",
  fontFamily: "inherit",
  width: "100%",
  boxSizing: "border-box",
};

// ── Badge ─────────────────────────────────────────────────────────────────────
export function Badge({ label, color }) {
  const clr =
    color ||
    (label === "NOW"
      ? C.now
      : label === "LATER"
      ? C.later
      : label === "NEVER"
      ? C.never
      : label === "OPEN"
      ? C.danger
      : label === "CLOSED"
      ? C.now
      : C.info);
  return (
    <span
      style={{
        background: clr + "20",
        color: clr,
        border: `1px solid ${clr}40`,
        padding: "2px 10px",
        borderRadius: 99,
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: 0.8,
        fontFamily: "monospace",
      }}
    >
      {label}
    </span>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style, glow }) {
  return (
    <div
      style={{
        background: C.card,
        border: `1px solid ${glow ? C.accentGlow : C.border}`,
        borderRadius: 12,
        padding: 20,
        boxShadow: glow ? `0 0 28px ${C.accentGlow}` : "0 2px 8px #00000033",
        transition: "border 0.2s",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ── Tile ──────────────────────────────────────────────────────────────────────
export function Tile({ label, value, sub, color }) {
  return (
    <Card style={{ flex: 1, minWidth: 130 }}>
      <div
        style={{
          color: C.sub,
          fontSize: 10,
          letterSpacing: 1.5,
          textTransform: "uppercase",
          marginBottom: 8,
        }}
      >
        {label}
      </div>
      <div
        style={{
          color: color || C.accent,
          fontSize: 28,
          fontWeight: 900,
          fontFamily: "monospace",
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      {sub && (
        <div style={{ color: C.sub, fontSize: 11, marginTop: 5 }}>{sub}</div>
      )}
    </Card>
  );
}

// ── Toggle ────────────────────────────────────────────────────────────────────
export function Toggle({ value, onChange, disabled }) {
  return (
    <div
      onClick={() => !disabled && onChange(!value)}
      style={{
        width: 38,
        height: 20,
        borderRadius: 10,
        background: value ? C.accent : C.muted,
        position: "relative",
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "background 0.3s",
        flexShrink: 0,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 2,
          left: value ? 20 : 2,
          width: 16,
          height: 16,
          borderRadius: "50%",
          background: "#fff",
          transition: "left 0.3s",
          boxShadow: "0 1px 3px #0006",
        }}
      />
    </div>
  );
}

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spin() {
  return (
    <div
      style={{
        width: 16,
        height: 16,
        border: `2px solid ${C.border}`,
        borderTop: `2px solid ${C.accent}`,
        borderRadius: "50%",
        animation: "spin 0.7s linear infinite",
        display: "inline-block",
      }}
    />
  );
}

// ── Button ────────────────────────────────────────────────────────────────────
export function Btn({ children, onClick, disabled, variant = "primary", size = "md" }) {
  const [h, setH] = useState(false);
  const v = {
    primary: {
      background: disabled ? C.muted : h ? "#00ffcc" : C.accent,
      color: "#000",
      border: "none",
    },
    ghost: {
      background: h ? C.accentDim : "transparent",
      color: C.accent,
      border: `1px solid ${C.accentGlow}`,
    },
    danger: {
      background: h ? "#ff3333" : "transparent",
      color: C.danger,
      border: `1px solid ${C.danger}44`,
    },
    secondary: {
      background: h ? C.border : C.surface,
      color: C.sub,
      border: `1px solid ${C.border}`,
    },
  };
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => setH(true)}
      onMouseLeave={() => setH(false)}
      style={{
        ...v[variant],
        padding: size === "sm" ? "5px 11px" : "9px 18px",
        borderRadius: 8,
        cursor: disabled ? "not-allowed" : "pointer",
        fontFamily: "monospace",
        fontSize: size === "sm" ? 11 : 13,
        fontWeight: 700,
        transition: "all 0.18s",
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
      }}
    >
      {children}
    </button>
  );
}

// ── Form Input ────────────────────────────────────────────────────────────────
export function FInput({ label, value, onChange, type = "text", placeholder }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && (
        <div
          style={{
            color: C.sub,
            fontSize: 10,
            letterSpacing: 1.2,
            marginBottom: 5,
            textTransform: "uppercase",
          }}
        >
          {label}
        </div>
      )}
      {type === "textarea" ? (
        <textarea
          style={{ ...iBase, height: 68, resize: "vertical" }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      ) : (
        <input
          style={iBase}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

// ── Form Select ───────────────────────────────────────────────────────────────
export function FSel({ label, value, onChange, options }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && (
        <div
          style={{
            color: C.sub,
            fontSize: 10,
            letterSpacing: 1.2,
            marginBottom: 5,
            textTransform: "uppercase",
          }}
        >
          {label}
        </div>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ ...iBase }}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}
