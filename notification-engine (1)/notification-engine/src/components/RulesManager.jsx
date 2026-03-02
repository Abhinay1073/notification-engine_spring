import { useState } from "react";
import C from "../styles/colors";
import { Card, Badge, Toggle, Btn } from "./UI";
import { INIT_RULES } from "../data/mockData";

const iS = {
  background: C.bg,
  border: `1px solid ${C.border}`,
  borderRadius: 6,
  padding: "7px 11px",
  color: C.text,
  fontSize: 12,
  outline: "none",
  fontFamily: "monospace",
  width: "100%",
  boxSizing: "border-box",
};

export default function RulesManager({ userRole, fatigue, setFatigue }) {
  const [rules, setRules] = useState(INIT_RULES);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [newRule, setNewRule] = useState({ name: "", condition: "", action: "NOW", priority: 99 });
  const [buf, setBuf] = useState({});
  const isAdmin = userRole === "admin";

  const toggle = (id) => setRules((r) => r.map((x) => x.id === id ? { ...x, enabled: !x.enabled } : x));
  const remove = (id) => setRules((r) => r.filter((x) => x.id !== id));
  const startEdit = (r) => { setEditing(r.id); setBuf({ ...r }); };
  const saveEdit = () => { setRules((r) => r.map((x) => x.id === editing ? { ...buf } : x)); setEditing(null); };
  const saveNew = () => {
    if (!newRule.name || !newRule.condition) return;
    setRules((r) => [...r, { ...newRule, id: Date.now(), enabled: true, hits: 0 }]);
    setNewRule({ name: "", condition: "", action: "NOW", priority: 99 });
    setCreating(false);
  };

  return (
    <div style={{ padding: 24, overflowY: "auto", flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <div style={{ color: C.text, fontSize: 22, fontWeight: 800 }}>Rules Manager</div>
          <div style={{ color: C.sub, fontSize: 12, marginTop: 2 }}>
            Runtime changes — no deployment or restart required. Evaluated before AI.
          </div>
        </div>
        {isAdmin && <Btn onClick={() => setCreating(!creating)} variant="ghost">+ NEW RULE</Btn>}
      </div>

      {/* Alert Fatigue Thresholds */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ color: C.text, fontSize: 14, fontWeight: 700, marginBottom: 4 }}>Alert Fatigue Thresholds</div>
        <div style={{ color: C.sub, fontSize: 11, marginBottom: 16 }}>
          Per-user notification limits — configurable at runtime from this UI, effective immediately
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
          {[
            { label: "Max / Hour", key: "maxPerHour", min: 1, max: 50 },
            { label: "Max / Day", key: "maxPerDay", min: 1, max: 200 },
            { label: "Window (min)", key: "windowMinutes", min: 5, max: 1440 },
          ].map(({ label, key, min, max }) => (
            <div key={key}>
              <div style={{ color: C.sub, fontSize: 10, letterSpacing: 1, marginBottom: 8 }}>{label.toUpperCase()}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <input
                  type="range"
                  min={min}
                  max={max}
                  value={fatigue[key]}
                  disabled={!isAdmin}
                  onChange={(e) => setFatigue((f) => ({ ...f, [key]: Number(e.target.value) }))}
                  style={{ flex: 1, accentColor: C.accent, cursor: isAdmin ? "pointer" : "not-allowed" }}
                />
                <span style={{ color: C.accent, fontFamily: "monospace", fontSize: 18, fontWeight: 900, minWidth: 36, textAlign: "right" }}>
                  {fatigue[key]}
                </span>
              </div>
              {!isAdmin && <div style={{ color: C.muted, fontSize: 10, marginTop: 4 }}>Admin only</div>}
            </div>
          ))}
        </div>
        {isAdmin && (
          <div style={{ color: C.now, fontSize: 11, marginTop: 14, paddingTop: 12, borderTop: `1px solid ${C.border}` }}>
            ✓ Thresholds are live — rule engine reads these values on every classification
          </div>
        )}
      </Card>

      {/* Create Form */}
      {creating && (
        <Card glow style={{ marginBottom: 20 }}>
          <div style={{ color: C.accent, fontSize: 13, fontWeight: 700, marginBottom: 14 }}>CREATE NEW RULE</div>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div>
              <div style={{ color: C.sub, fontSize: 10, marginBottom: 4 }}>RULE NAME</div>
              <input style={iS} value={newRule.name} onChange={(e) => setNewRule((r) => ({ ...r, name: e.target.value }))} placeholder="e.g. VIP Fast-Track" />
            </div>
            <div>
              <div style={{ color: C.sub, fontSize: 10, marginBottom: 4 }}>CONDITION (DSL)</div>
              <input style={iS} value={newRule.condition} onChange={(e) => setNewRule((r) => ({ ...r, condition: e.target.value }))} placeholder="user.tier === 'vip'" />
            </div>
            <div>
              <div style={{ color: C.sub, fontSize: 10, marginBottom: 4 }}>ACTION</div>
              <select style={iS} value={newRule.action} onChange={(e) => setNewRule((r) => ({ ...r, action: e.target.value }))}>
                <option>NOW</option><option>LATER</option><option>NEVER</option>
              </select>
            </div>
            <div>
              <div style={{ color: C.sub, fontSize: 10, marginBottom: 4 }}>PRIORITY</div>
              <input style={iS} type="number" value={newRule.priority} onChange={(e) => setNewRule((r) => ({ ...r, priority: Number(e.target.value) }))} />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={saveNew}>SAVE RULE</Btn>
            <Btn onClick={() => setCreating(false)} variant="secondary">CANCEL</Btn>
          </div>
        </Card>
      )}

      {/* Rules List */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {[...rules].sort((a, b) => a.priority - b.priority).map((rule) => (
          <Card key={rule.id} style={{ opacity: rule.enabled ? 1 : 0.55 }}>
            {editing === rule.id ? (
              <div>
                <div style={{ display: "grid", gridTemplateColumns: "2fr 2fr 1fr 1fr", gap: 12, marginBottom: 12 }}>
                  <div>
                    <div style={{ color: C.sub, fontSize: 10, marginBottom: 4 }}>NAME</div>
                    <input style={iS} value={buf.name} onChange={(e) => setBuf((b) => ({ ...b, name: e.target.value }))} />
                  </div>
                  <div>
                    <div style={{ color: C.sub, fontSize: 10, marginBottom: 4 }}>CONDITION</div>
                    <input style={iS} value={buf.condition} onChange={(e) => setBuf((b) => ({ ...b, condition: e.target.value }))} />
                  </div>
                  <div>
                    <div style={{ color: C.sub, fontSize: 10, marginBottom: 4 }}>ACTION</div>
                    <select style={iS} value={buf.action} onChange={(e) => setBuf((b) => ({ ...b, action: e.target.value }))}>
                      <option>NOW</option><option>LATER</option><option>NEVER</option>
                    </select>
                  </div>
                  <div>
                    <div style={{ color: C.sub, fontSize: 10, marginBottom: 4 }}>PRIORITY</div>
                    <input style={iS} type="number" value={buf.priority} onChange={(e) => setBuf((b) => ({ ...b, priority: Number(e.target.value) }))} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <Btn onClick={saveEdit} size="sm">SAVE</Btn>
                  <Btn onClick={() => setEditing(null)} variant="secondary" size="sm">CANCEL</Btn>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 6, flexWrap: "wrap" }}>
                    <span style={{ color: C.muted, fontSize: 10, fontFamily: "monospace" }}>P{rule.priority}</span>
                    <span style={{ color: C.text, fontSize: 14, fontWeight: 700 }}>{rule.name}</span>
                    <Badge label={rule.action} />
                    {!rule.enabled && <Badge label="DISABLED" color={C.muted} />}
                  </div>
                  <div style={{ color: C.accent, fontSize: 12, fontFamily: "monospace", marginBottom: 4 }}>
                    WHEN: <span style={{ color: C.sub }}>{rule.condition}</span>
                  </div>
                  <div style={{ color: C.muted, fontSize: 11 }}>{rule.hits.toLocaleString()} total matches</div>
                </div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
                  {isAdmin ? (
                    <>
                      <Toggle value={rule.enabled} onChange={() => toggle(rule.id)} />
                      <Btn onClick={() => startEdit(rule)} variant="secondary" size="sm">EDIT</Btn>
                      <Btn onClick={() => remove(rule.id)} variant="danger" size="sm">✕</Btn>
                    </>
                  ) : (
                    <span style={{ color: C.muted, fontSize: 11 }}>view only</span>
                  )}
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
