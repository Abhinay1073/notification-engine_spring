import C from "../styles/colors";
import { Card, Tile } from "./UI";
import { METRICS_H } from "../data/mockData";

export default function Metrics() {
  const total = { now: 1247, later: 389, never: 5821 };
  const grand = total.now + total.later + total.never;
  const maxH = Math.max(...METRICS_H.flatMap((d) => [d.now, d.later, d.never]));

  return (
    <div style={{ padding: 24, overflowY: "auto", flex: 1 }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ color: C.text, fontSize: 22, fontWeight: 800 }}>Metrics</div>
        <div style={{ color: C.sub, fontSize: 12, marginTop: 2 }}>
          System performance, AI analytics, and throughput trends
        </div>
      </div>

      {/* KPI Tiles */}
      <div style={{ display: "flex", gap: 14, marginBottom: 20, flexWrap: "wrap" }}>
        <Tile label="Events / hr avg" value="421" sub="↑ 8% from yesterday" color={C.accent} />
        <Tile label="AI p99 Latency" value="486ms" sub="SLA <500ms ✓" color={C.now} />
        <Tile label="Fallback Rate" value="2.1%" sub="↓ from 3.8% yesterday" color={C.warn} />
        <Tile label="Dedup Savings" value="38%" sub="Near: 22% · Exact: 16%" color={C.accent} />
      </div>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
        {/* Decision Distribution */}
        <Card style={{ flex: 1.2, minWidth: 260 }}>
          <div style={{ color: C.text, fontSize: 14, fontWeight: 700, marginBottom: 18 }}>
            Decision Distribution Today
          </div>
          {[
            { label: "NOW", count: total.now, color: C.now },
            { label: "LATER", count: total.later, color: C.warn },
            { label: "NEVER", count: total.never, color: C.danger },
          ].map((d) => (
            <div key={d.label} style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 7 }}>
                <span style={{ color: d.color, fontWeight: 700, fontSize: 13, fontFamily: "monospace" }}>{d.label}</span>
                <span style={{ color: C.sub, fontSize: 12, fontFamily: "monospace" }}>
                  {d.count.toLocaleString()} · {((d.count / grand) * 100).toFixed(1)}%
                </span>
              </div>
              <div style={{ height: 8, background: C.border, borderRadius: 4, overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${(d.count / grand) * 100}%`,
                    background: d.color,
                    borderRadius: 4,
                    boxShadow: `0 0 8px ${d.color}66`,
                    transition: "width 1.2s ease",
                  }}
                />
              </div>
            </div>
          ))}
        </Card>

        {/* Hourly Chart */}
        <Card style={{ flex: 2, minWidth: 280 }}>
          <div style={{ color: C.text, fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Hourly Volume (Today)</div>
          <div style={{ display: "flex", gap: 14, marginBottom: 14 }}>
            {[{ l: "NOW", c: C.now }, { l: "LATER", c: C.warn }, { l: "NEVER", c: C.danger }].map((i) => (
              <div key={i.l} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: i.c }} />
                <span style={{ color: C.sub, fontSize: 11 }}>{i.l}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 100 }}>
            {METRICS_H.map((d, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2, alignItems: "stretch" }}>
                {[{ v: d.now, c: C.now }, { v: d.later, c: C.warn }, { v: d.never, c: C.danger }].map((b, j) => (
                  <div
                    key={j}
                    style={{
                      height: Math.max(3, (b.v / maxH) * 75) + "px",
                      background: b.c + "cc",
                      borderRadius: 3,
                      transition: "height 0.7s ease",
                    }}
                  />
                ))}
                <div style={{ color: C.muted, fontSize: 9, textAlign: "center", marginTop: 3 }}>{d.h}h</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* AI Engine Config */}
      <Card>
        <div style={{ color: C.text, fontSize: 14, fontWeight: 700, marginBottom: 16 }}>
          AI Engine — Circuit Breaker Config
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(175px, 1fr))", gap: 10 }}>
          {[
            { k: "Model", v: "claude-sonnet-4-20250514" },
            { k: "Avg Latency", v: "312ms" },
            { k: "p50", v: "198ms" },
            { k: "p95", v: "481ms" },
            { k: "p99", v: "486ms" },
            { k: "Total AI Calls", v: "7,241" },
            { k: "Circuit Breaker", v: "CLOSED ✓" },
            { k: "Failure Threshold", v: "5 fails / 30s" },
            { k: "Recovery Window", v: "60 seconds" },
            { k: "Retry Max", v: "3 attempts" },
            { k: "Backoff Sequence", v: "800ms·1.6s·3.2s" },
            { k: "Fallback Today", v: "152 events" },
          ].map(({ k, v }) => (
            <div key={k} style={{ background: C.surface, borderRadius: 8, padding: "11px 13px" }}>
              <div style={{ color: C.muted, fontSize: 9, letterSpacing: 1, marginBottom: 4 }}>{k.toUpperCase()}</div>
              <div style={{ color: C.text, fontSize: 12, fontFamily: "monospace" }}>{v}</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
