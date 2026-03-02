import { useState } from "react";
import C from "../styles/colors";
import { Card, FInput } from "./UI";

const DEMO_CREDS = [
  { role: "ADMIN", email: "admin@cyepro.com", pass: "Admin@123", c: C.accent },
  { role: "OPERATOR", email: "operator@cyepro.com", pass: "Op@456", c: C.info },
];

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("admin@cyepro.com");
  const [pass, setPass] = useState("Admin@123");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const submit = () => {
    setLoading(true);
    setErr("");
    setTimeout(() => {
      const m = DEMO_CREDS.find(
        (c) => c.email === email && c.pass === pass
      );
      if (m) {
        onLogin({ email, role: m.role.toLowerCase() });
      } else {
        setErr("Invalid credentials.");
        setLoading(false);
      }
    }, 700);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: C.bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'IBM Plex Mono',monospace",
        backgroundImage: `radial-gradient(ellipse 80% 60% at 20% 10%, ${C.accentDim} 0%, transparent 70%)`,
      }}
    >
      <div style={{ width: "100%", maxWidth: 420, padding: "0 20px" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 18,
              background: C.accentDim,
              border: `2px solid ${C.accentGlow}`,
              marginBottom: 18,
              boxShadow: `0 0 48px ${C.accentGlow}`,
            }}
          >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
              <path
                d="M18 8h1a4 4 0 010 8h-1M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4V8z"
                stroke={C.accent}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <line x1="6" y1="1" x2="6" y2="4" stroke={C.accent} strokeWidth="2" strokeLinecap="round" />
              <line x1="10" y1="1" x2="10" y2="4" stroke={C.accent} strokeWidth="2" strokeLinecap="round" />
              <line x1="14" y1="1" x2="14" y2="4" stroke={C.accent} strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ color: C.accent, fontSize: 24, fontWeight: 900, letterSpacing: 3 }}>
            NPE//SYSTEM
          </div>
          <div style={{ color: C.sub, fontSize: 12, marginTop: 4 }}>
            Notification Prioritization Engine · Stack 2
          </div>
          <div style={{ color: C.muted, fontSize: 11, marginTop: 2 }}>
            Java Spring Boot + Next.js · Cyepro Solutions
          </div>
        </div>

        {/* Login Form */}
        <Card glow>
          <FInput label="Email" value={email} onChange={setEmail} />
          <FInput label="Password" value={pass} onChange={setPass} type="password" />
          {err && (
            <div style={{ color: C.danger, fontSize: 12, marginBottom: 12 }}>
              {err}
            </div>
          )}
          <button
            onClick={submit}
            disabled={loading}
            style={{
              width: "100%",
              padding: "13px",
              background: loading ? C.muted : C.accent,
              color: "#000",
              border: "none",
              borderRadius: 8,
              fontWeight: 900,
              fontSize: 14,
              cursor: loading ? "not-allowed" : "pointer",
              fontFamily: "inherit",
              letterSpacing: 1,
              transition: "all 0.2s",
            }}
          >
            {loading ? "AUTHENTICATING…" : "SIGN IN →"}
          </button>
        </Card>

        {/* Demo Credentials */}
        <Card style={{ marginTop: 16, background: C.surface }}>
          <div style={{ color: C.sub, fontSize: 10, letterSpacing: 1.5, marginBottom: 12 }}>
            DEMO CREDENTIALS — click to auto-fill
          </div>
          {DEMO_CREDS.map((cr) => (
            <div
              key={cr.role}
              onClick={() => { setEmail(cr.email); setPass(cr.pass); }}
              style={{
                background: C.card,
                border: `1px solid ${cr.c}30`,
                borderRadius: 8,
                padding: "10px 14px",
                marginBottom: 8,
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: cr.c, fontSize: 11, fontWeight: 700 }}>{cr.role}</span>
                <span style={{ color: C.muted, fontSize: 9 }}>click →</span>
              </div>
              <div style={{ color: C.text, fontSize: 12, marginTop: 3 }}>{cr.email}</div>
              <div style={{ color: C.sub, fontSize: 11 }}>Password: {cr.pass}</div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
