import C from "../styles/colors";
import { Badge } from "./UI";

const NAV_ITEMS = [
  { id: "dashboard", icon: "◈", label: "Dashboard" },
  { id: "simulator", icon: "⟁", label: "Event Simulator" },
  { id: "audit", icon: "≡", label: "Audit Log" },
  { id: "queue", icon: "◷", label: "LATER Queue" },
  { id: "dlq", icon: "☠", label: "Dead Letter Queue", badge: true },
  { id: "rules", icon: "⚙", label: "Rules Manager" },
  { id: "metrics", icon: "▲", label: "Metrics" },
];

export default function Sidebar({ active, setActive, user, onLogout, dlqCount }) {
  return (
    <div
      style={{
        width: 216,
        background: C.surface,
        borderRight: `1px solid ${C.border}`,
        display: "flex",
        flexDirection: "column",
        padding: "20px 0",
        flexShrink: 0,
        fontFamily: "'IBM Plex Mono',monospace",
      }}
    >
      {/* Logo */}
      <div style={{ padding: "0 18px 20px", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ color: C.accent, fontSize: 15, fontWeight: 900, letterSpacing: 2 }}>NPE//</div>
        <div style={{ color: C.muted, fontSize: 10, marginTop: 2 }}>Spring Boot Stack</div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: "14px 10px" }}>
        {NAV_ITEMS.map((n) => (
          <div
            key={n.id}
            onClick={() => setActive(n.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "9px 12px",
              borderRadius: 8,
              marginBottom: 2,
              cursor: "pointer",
              background: active === n.id ? C.accentDim : "transparent",
              border: `1px solid ${active === n.id ? C.accentGlow : "transparent"}`,
              color: active === n.id ? C.accent : C.sub,
              transition: "all 0.2s",
              fontSize: 13,
            }}
          >
            <span style={{ fontSize: 15, width: 18, textAlign: "center" }}>{n.icon}</span>
            <span style={{ flex: 1 }}>{n.label}</span>
            {n.badge && dlqCount > 0 && (
              <span
                style={{
                  background: C.danger + "33",
                  color: C.danger,
                  borderRadius: 99,
                  fontSize: 10,
                  padding: "1px 7px",
                  fontWeight: 700,
                }}
              >
                {dlqCount}
              </span>
            )}
          </div>
        ))}
      </nav>

      {/* User Footer */}
      <div style={{ padding: "14px 18px", borderTop: `1px solid ${C.border}` }}>
        <div style={{ color: C.text, fontSize: 12, marginBottom: 6 }}>{user.email}</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Badge
            label={user.role.toUpperCase()}
            color={user.role === "admin" ? C.accent : C.info}
          />
          <span
            onClick={onLogout}
            style={{ color: C.danger, fontSize: 11, cursor: "pointer" }}
          >
            logout
          </span>
        </div>
      </div>
    </div>
  );
}
