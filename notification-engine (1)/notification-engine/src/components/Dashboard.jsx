import { useState, useEffect } from "react";
import C from "../styles/colors";
import { Card, Tile, Badge } from "./UI";

export default function Dashboard({ circuitBreaker, setCircuitBreaker }) {
  const [time, setTime] = useState(new Date());
  const [feed, setFeed] = useState([
    { id: 1, decision: "NOW", type: "payment_failed", user: "u_4821", ts: Date.now() - 4000 },
    { id: 2, decision: "NEVER", type: "promo_email", user: "u_2201", ts: Date.now() - 11000 },
    { id: 3, decision: "LATER", type: "order_shipped", user: "u_9913", ts: Date.now() - 22000 },
    { id: 4, decision: "NOW", type: "login_attempt", user: "u_1105", ts: Date.now() - 35000 },
  ]);
  const [counts, setCounts] = useState({ now: 1247, later: 389, never: 5821 });

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    const f = setInterval(() => {
      const types = ["payment_failed", "login_alert", "newsletter", "order_update", "promo", "security_event", "system_alert"];
      const decisions = ["NOW", "LATER", "NEVER"];
      const d = decisions[Math.floor(Math.random() * 3)];
      setFeed((prev) => [
        { id: Date.now(), decision: d, type: types[Math.floor(Math.random() * types.length)], user: `u_${Math.floor(Math.random() * 9999)}`, ts: Date.now() },
        ...prev.slice(0, 11),
      ]);
      setCounts((prev) => ({ ...prev, [d.toLowerCase()]: prev[d.toLowerCase()] + 1 }));
    }, 2500);
    return () => { clearInterval(t); clearInterval(f); };
  }, []);

  const cbStates = ["CLOSED", "HALF-OPEN", "OPEN"];
  const cbCol = { CLOSED: C.now, "HALF-OPEN": C.warn, OPEN: C.danger };

  return (
    <div style={{ padding: 24, overflowY: "auto", flex: 1 }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <div style={{ color: C.text, fontSize: 22, fontWeight: 800 }}>Live Dashboard</div>
          <div style={{ color: C.sub, fontSize: 12, marginTop: 2 }}>Real-time system activity — no manual refresh</div>
        </div>
        <div style={{ color: C.accent, fontFamily: "monospace", fontSize: 13 }}>
          {time.toISOString().replace("T", " ").split(".")[0]} UTC
        </div>
      </div>

      {/* Tiles */}
      <div style={{ display: "flex", gap: 14, marginBottom: 20, flexWrap: "wrap" }}>
        <Tile label="NOW Dispatched" value={counts.now.toLocaleString()} sub="↑ 12% vs yesterday" color={C.now} />
        <Tile label="LATER Queued" value={counts.later.toLocaleString()} sub="83 due next hour" color={C.warn} />
        <Tile label="NEVER Blocked" value={counts.never.toLocaleString()} sub="Fatigue protection" color={C.danger} />
        <Tile label="AI Accuracy" value="97.3%" sub="Fallback: 2.1%" color={C.accent} />
      </div>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        {/* System Health + Circuit Breaker */}
        <Card style={{ flex: 1, minWidth: 260 }}>
          <div style={{ color: C.text, fontSize: 14, fontWeight: 700, marginBottom: 16 }}>System Health</div>
          {[
            { k: "Database (PostgreSQL)", v: "healthy", c: C.now },
            { k: "Scheduler (@Scheduled)", v: "healthy", c: C.now },
            { k: "AI Service", v: circuitBreaker === "OPEN" ? "unavailable" : "healthy", c: circuitBreaker === "OPEN" ? C.danger : C.now },
            { k: "Fallback Engine", v: circuitBreaker === "OPEN" ? "ACTIVE" : "standby", c: circuitBreaker === "OPEN" ? C.warn : C.sub },
            { k: "Dedup Cache", v: "healthy", c: C.now },
            { k: "Dead Letter Queue", v: "1 item", c: C.warn },
          ].map(({ k, v, c }) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ color: C.sub, fontSize: 12 }}>{k}</span>
              <span style={{ color: c, fontSize: 12, fontFamily: "monospace", fontWeight: 700 }}>● {v}</span>
            </div>
          ))}

          {/* Circuit Breaker Controls */}
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${C.border}` }}>
            <div style={{ color: C.sub, fontSize: 10, letterSpacing: 1, marginBottom: 10 }}>
              CIRCUIT BREAKER — INTERACTIVE DEMO
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {cbStates.map((s) => (
                <button
                  key={s}
                  onClick={() => setCircuitBreaker(s)}
                  style={{
                    flex: 1,
                    padding: "6px 0",
                    borderRadius: 6,
                    border: `1px solid ${circuitBreaker === s ? cbCol[s] : C.border}`,
                    background: circuitBreaker === s ? cbCol[s] + "22" : C.surface,
                    color: circuitBreaker === s ? cbCol[s] : C.muted,
                    cursor: "pointer",
                    fontFamily: "monospace",
                    fontSize: 10,
                    fontWeight: 700,
                    transition: "all 0.2s",
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 10 }}>
              <Badge label={circuitBreaker} color={cbCol[circuitBreaker]} />
              <span style={{ color: C.sub, fontSize: 11 }}>
                {circuitBreaker === "CLOSED"
                  ? "AI calls flowing normally"
                  : circuitBreaker === "HALF-OPEN"
                  ? "Testing recovery with limited calls"
                  : "All AI blocked — rule-engine fallback active"}
              </span>
            </div>
          </div>
        </Card>

        {/* Live Feed */}
        <Card style={{ flex: 2, minWidth: 300 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ color: C.text, fontSize: 14, fontWeight: 700 }}>Live Event Feed</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.accent, animation: "pulse 1s infinite" }} />
              <span style={{ color: C.accent, fontSize: 11 }}>LIVE</span>
            </div>
          </div>
          <div style={{ maxHeight: 310, overflowY: "auto" }}>
            {feed.map((e) => (
              <div
                key={e.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "8px 0",
                  borderBottom: `1px solid ${C.border}`,
                  animation: "slideIn 0.3s ease",
                }}
              >
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <Badge label={e.decision} />
                  <div>
                    <div style={{ color: C.text, fontSize: 12, fontFamily: "monospace" }}>{e.type}</div>
                    <div style={{ color: C.sub, fontSize: 10 }}>{e.user}</div>
                  </div>
                </div>
                <div style={{ color: C.muted, fontSize: 10, fontFamily: "monospace" }}>
                  {Math.round((Date.now() - e.ts) / 1000)}s ago
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
