import { useState } from "react";
import C from "../styles/colors";
import { Card, Badge, iBase } from "./UI";

export default function AuditLog({ entries }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sub, setSub] = useState("all");
  const [expanded, setExpanded] = useState(null);

  const filtered = entries.filter(
    (e) =>
      (filter === "all" || e.decision === filter) &&
      (sub === "all" ||
        (sub === "ai" && e.ai) ||
        (sub === "rule" && !e.ai && !e.fallback) ||
        (sub === "fallback" && e.fallback) ||
        (sub === "neardup" && e.nearDup)) &&
      (search === "" || e.user.includes(search) || e.type.includes(search) || e.id.includes(search))
  );

  return (
    <div style={{ padding: 24, overflowY: "auto", flex: 1 }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ color: C.text, fontSize: 22, fontWeight: 800 }}>Audit Log</div>
        <div style={{ color: C.sub, fontSize: 12, marginTop: 2 }}>
          Append-only — immutable decision history with reason, rule, model, and confidence for every event
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <input
          placeholder="Search ID, user, type…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 180, ...iBase }}
        />
        <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
          {["all", "NOW", "LATER", "NEVER"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: "7px 13px",
                borderRadius: 7,
                border: `1px solid ${filter === f ? C.accentGlow : C.border}`,
                background: filter === f ? C.accentDim : C.surface,
                color: filter === f ? C.accent : C.sub,
                cursor: "pointer",
                fontSize: 12,
                fontFamily: "inherit",
                fontWeight: 600,
              }}
            >
              {f}
            </button>
          ))}
          {["all", "ai", "rule", "fallback", "neardup"].map((f) => (
            <button
              key={f}
              onClick={() => setSub(f)}
              style={{
                padding: "7px 11px",
                borderRadius: 7,
                border: `1px solid ${sub === f ? C.info + "60" : C.border}`,
                background: sub === f ? C.info + "15" : C.surface,
                color: sub === f ? C.info : C.sub,
                cursor: "pointer",
                fontSize: 11,
                fontFamily: "inherit",
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div style={{ color: C.sub, fontSize: 11, marginBottom: 10 }}>
        {filtered.length} of {entries.length} entries
      </div>

      {/* Table */}
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}`, background: C.surface }}>
                {["Event ID", "Timestamp", "User", "Type / Source", "Decision", "Engine", "Confidence", "Flags"].map((h) => (
                  <th key={h} style={{ padding: "11px 13px", textAlign: "left", color: C.sub, fontSize: 10, letterSpacing: 1, fontWeight: 600, whiteSpace: "nowrap" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <>
                  <tr
                    key={e.id}
                    onClick={() => setExpanded(expanded === e.id ? null : e.id)}
                    style={{
                      borderBottom: `1px solid ${C.border}`,
                      cursor: "pointer",
                      background: expanded === e.id ? C.accentDim : "transparent",
                      transition: "background 0.15s",
                    }}
                  >
                    <td style={{ padding: "10px 13px", color: C.accent, fontSize: 12, fontFamily: "monospace" }}>{e.id}</td>
                    <td style={{ padding: "10px 13px", color: C.sub, fontSize: 11, fontFamily: "monospace", whiteSpace: "nowrap" }}>
                      {e.ts.replace("T", " ").split("Z")[0]}
                    </td>
                    <td style={{ padding: "10px 13px", color: C.text, fontSize: 12, fontFamily: "monospace" }}>{e.user}</td>
                    <td style={{ padding: "10px 13px" }}>
                      <div style={{ color: C.text, fontSize: 12 }}>{e.type}</div>
                      <div style={{ color: C.sub, fontSize: 10 }}>{e.source}</div>
                    </td>
                    <td style={{ padding: "10px 13px" }}><Badge label={e.decision} /></td>
                    <td style={{ padding: "10px 13px", fontSize: 11 }}>
                      <span style={{ color: e.fallback ? C.warn : e.ai ? C.accent : C.sub }}>
                        {e.fallback ? "⚠ Fallback" : e.ai ? "🤖 AI" : "⚙ Rule"}
                      </span>
                    </td>
                    <td style={{ padding: "10px 13px", color: C.text, fontSize: 12, fontFamily: "monospace" }}>
                      {(e.confidence * 100).toFixed(0)}%
                    </td>
                    <td style={{ padding: "10px 13px" }}>
                      {e.nearDup && <Badge label="NEAR-DUP" color={C.info} />}
                    </td>
                  </tr>
                  {expanded === e.id && (
                    <tr key={`${e.id}-x`} style={{ background: C.surface }}>
                      <td colSpan={8} style={{ padding: "16px 18px" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                          <div>
                            <div style={{ color: C.sub, fontSize: 10, letterSpacing: 1, marginBottom: 6 }}>REASON / DECISION LOG</div>
                            <div style={{ color: C.text, fontSize: 13, lineHeight: 1.7 }}>{e.reason}</div>
                          </div>
                          <div>
                            {[
                              { k: "Model", v: e.model || "rule-engine" },
                              { k: "Rule Triggered", v: e.rule || "None" },
                              { k: "Dedupe Hash", v: e.dedupe },
                              { k: "Channel", v: e.channel },
                              { k: "Near-Duplicate", v: e.nearDup ? "YES" : "No" },
                              { k: "Fallback Used", v: e.fallback ? "YES" : "No" },
                            ].map(({ k, v }) => (
                              <div key={k} style={{ display: "flex", gap: 12, marginBottom: 6 }}>
                                <span style={{ color: C.sub, fontSize: 11, minWidth: 100 }}>{k}:</span>
                                <span style={{ color: C.accent, fontSize: 11, fontFamily: "monospace" }}>{v}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={{ padding: 40, textAlign: "center", color: C.muted, fontSize: 13 }}>
              No entries match your filters
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
