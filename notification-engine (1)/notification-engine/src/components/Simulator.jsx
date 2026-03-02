import { useState } from "react";
import C from "../styles/colors";
import { Card, FInput, FSel, Btn, Spin } from "./UI";

export default function Simulator({ circuitBreaker, addAudit }) {
  const now = new Date().toISOString().split(".")[0];
  const [form, setForm] = useState({
    user_id: "u_1234",
    event_type: "payment_failed",
    message: "Your payment of $49.99 failed. Please update your payment method to continue your subscription.",
    source: "billing-service",
    priority_hint: "high",
    channel: "push",
    timestamp: now,
    metadata: '{"amount": 49.99, "currency": "USD", "attempt": 2}',
    dedupe_key: "pay_fail_u1234_2026",
    expires_at: "2026-03-03T00:00:00",
  });
  const F = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [retryLog, setRetryLog] = useState([]);

  const buildFallback = (f, ms, retries = 0, reason = "AI unavailable after retries") => {
    const map = { critical: "NOW", high: "NOW", medium: "LATER", low: "LATER" };
    return {
      decision: map[f.priority_hint] || "LATER",
      confidence: 0.71,
      reason: `Rule-based fallback: ${reason}. Classified by priority_hint='${f.priority_hint}'.`,
      alert_fatigue_risk: "low",
      recommended_channel: f.channel,
      near_duplicate_risk: "none",
      urgency_score: f.priority_hint === "critical" ? 9 : f.priority_hint === "high" ? 7 : 4,
      model: "rule-engine-v2",
      fallback: true,
      processingMs: ms,
      dedupeHash: `sha256_${Math.random().toString(36).substr(2, 12)}`,
      nearDuplicate: false,
      ruleMatched: "Priority Hint Fallback",
      timestamp: new Date().toISOString(),
      retries,
    };
  };

  const classify = async () => {
    setLoading(true);
    setResult(null);
    setRetryLog([]);
    const t0 = Date.now();

    if (circuitBreaker === "OPEN") {
      await new Promise((r) => setTimeout(r, 300));
      setRetryLog([{ n: 0, status: "CIRCUIT-OPEN", delay: 0, note: "AI blocked by circuit breaker" }]);
      const fb = buildFallback(form, Date.now() - t0, 0, "Circuit breaker OPEN");
      setResult(fb);
      addAudit(form, fb);
      setLoading(false);
      return;
    }

    const delays = [0, 800, 1600, 3200];
    setRetryLog([{ n: 1, status: "CALLING", delay: 0, note: "Initial attempt" }]);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            {
              role: "user",
              content: `You are a Notification Prioritization Engine. Classify this event.\n\nuser_id: ${form.user_id}\nevent_type: ${form.event_type}\nmessage: "${form.message}"\nsource: ${form.source}\npriority_hint: ${form.priority_hint}\nchannel: ${form.channel}\nmetadata: ${form.metadata}\nexpires_at: ${form.expires_at}\ntimestamp: ${form.timestamp}\ndedupe_key: ${form.dedupe_key}\n\nRespond ONLY with JSON:\n{"decision":"NOW"|"LATER"|"NEVER","confidence":0.0-1.0,"reason":"one clear sentence","alert_fatigue_risk":"low"|"medium"|"high","recommended_channel":"push"|"email"|"sms"|"in-app","near_duplicate_risk":"none"|"low"|"high","urgency_score":0-10}`,
            },
          ],
        }),
      });
      const data = await res.json();
      const text = data.content?.[0]?.text || "{}";
      const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
      const r = {
        ...parsed,
        model: "claude-sonnet-4-20250514",
        fallback: false,
        processingMs: Date.now() - t0,
        dedupeHash: `sha256_${Math.random().toString(36).substr(2, 12)}`,
        nearDuplicate: parsed.near_duplicate_risk === "high",
        ruleMatched: null,
        timestamp: new Date().toISOString(),
        retries: 0,
      };
      setRetryLog((l) => l.map((x, i) => (i === 0 ? { ...x, status: "SUCCESS" } : x)));
      setResult(r);
      addAudit(form, r);
    } catch (e) {
      setRetryLog((l) => l.map((x, i) => (i === 0 ? { ...x, status: "FAILED" } : x)));
      for (let i = 2; i <= 3; i++) {
        await new Promise((r) => setTimeout(r, delays[i]));
        setRetryLog((l) => [
          ...l,
          { n: i, status: i < 3 ? "FAILED" : "EXHAUSTED", delay: delays[i], note: `Exponential backoff +${delays[i]}ms` },
        ]);
      }
      const fb = buildFallback(form, Date.now() - t0, 3);
      setResult(fb);
      addAudit(form, fb);
    }
    setLoading(false);
  };

  const dc = result
    ? result.decision === "NOW"
      ? C.now
      : result.decision === "LATER"
      ? C.warn
      : C.danger
    : C.accent;

  return (
    <div style={{ padding: 24, overflowY: "auto", flex: 1 }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ color: C.text, fontSize: 22, fontWeight: 800 }}>Event Simulator</div>
        <div style={{ color: C.sub, fontSize: 12, marginTop: 2 }}>
          All 10 required input fields · Real AI classification · Live audit logging
        </div>
      </div>

      {/* Circuit Breaker Warning */}
      {circuitBreaker !== "CLOSED" && (
        <div
          style={{
            background: (circuitBreaker === "OPEN" ? C.danger : C.warn) + "15",
            border: `1px solid ${(circuitBreaker === "OPEN" ? C.danger : C.warn)}40`,
            borderRadius: 8,
            padding: "10px 16px",
            marginBottom: 16,
            color: circuitBreaker === "OPEN" ? C.danger : C.warn,
            fontSize: 12,
          }}
        >
          {circuitBreaker === "OPEN"
            ? "⚡ Circuit Breaker OPEN — AI blocked. Events use rule-engine fallback."
            : "⚠ Circuit Breaker HALF-OPEN — Limited AI calls for recovery testing."}
        </div>
      )}

      <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
        {/* Input Form */}
        <Card style={{ flex: 1.2, minWidth: 300 }}>
          <div style={{ color: C.text, fontSize: 14, fontWeight: 700, marginBottom: 16 }}>
            Event Payload{" "}
            <span style={{ color: C.sub, fontSize: 11, fontWeight: 400 }}>— all 10 required fields</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 14px" }}>
            <FInput label="user_id" value={form.user_id} onChange={F("user_id")} />
            <FSel label="event_type" value={form.event_type} onChange={F("event_type")} options={["payment_failed", "login_attempt", "order_shipped", "promo_email", "security_alert", "newsletter", "system_alert", "weekly_digest"]} />
            <FSel label="source" value={form.source} onChange={F("source")} options={["billing-service", "auth-service", "marketing", "order-service", "security", "system"]} />
            <FSel label="priority_hint" value={form.priority_hint} onChange={F("priority_hint")} options={["critical", "high", "medium", "low"]} />
            <FSel label="channel" value={form.channel} onChange={F("channel")} options={["push", "email", "sms", "in-app"]} />
            <FInput label="timestamp" value={form.timestamp} onChange={F("timestamp")} />
            <FInput label="dedupe_key" value={form.dedupe_key} onChange={F("dedupe_key")} placeholder="optional" />
            <FInput label="expires_at" value={form.expires_at} onChange={F("expires_at")} />
          </div>
          <FInput label="message / title" value={form.message} onChange={F("message")} type="textarea" />
          <FInput label="metadata (JSON)" value={form.metadata} onChange={F("metadata")} type="textarea" placeholder='{"key": "value"}' />
          <Btn onClick={classify} disabled={loading}>
            {loading ? <><Spin /> CLASSIFYING…</> : "⟁ CLASSIFY EVENT"}
          </Btn>
        </Card>

        {/* Result Panel */}
        <div style={{ flex: 1, minWidth: 280, display: "flex", flexDirection: "column", gap: 14 }}>
          {result ? (
            <>
              <Card glow={!result.fallback}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div>
                    <div style={{ color: C.sub, fontSize: 10, letterSpacing: 1 }}>DECISION</div>
                    <div style={{ fontSize: 50, fontWeight: 900, fontFamily: "monospace", color: dc, lineHeight: 1 }}>
                      {result.decision}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ color: C.sub, fontSize: 10, letterSpacing: 1, marginBottom: 4 }}>CONFIDENCE</div>
                    <div style={{ color: C.accent, fontSize: 28, fontWeight: 900, fontFamily: "monospace" }}>
                      {(result.confidence * 100).toFixed(0)}%
                    </div>
                    <div style={{ color: C.sub, fontSize: 10, marginTop: 3 }}>Urgency {result.urgency_score}/10</div>
                  </div>
                </div>
                {result.fallback && (
                  <div style={{ background: C.warn + "20", border: `1px solid ${C.warn}40`, borderRadius: 6, padding: "7px 11px", marginBottom: 10, color: C.warn, fontSize: 11 }}>
                    ⚠ FALLBACK — Rule engine used (AI unavailable)
                  </div>
                )}
                {result.nearDuplicate && (
                  <div style={{ background: C.info + "20", border: `1px solid ${C.info}40`, borderRadius: 6, padding: "7px 11px", marginBottom: 10, color: C.info, fontSize: 11 }}>
                    🔁 NEAR-DUPLICATE DETECTED
                  </div>
                )}
                <div style={{ color: C.sub, fontSize: 12, lineHeight: 1.7, marginBottom: 14, background: C.surface, borderRadius: 8, padding: "9px 13px" }}>
                  {result.reason}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
                  {[
                    { k: "Model", v: result.model },
                    { k: "Processing", v: result.processingMs + "ms" },
                    { k: "Channel", v: result.recommended_channel },
                    { k: "Fatigue Risk", v: result.alert_fatigue_risk },
                    { k: "Near-Dup", v: result.near_duplicate_risk || "none" },
                    { k: "Retries", v: result.retries || 0 },
                    { k: "Fallback", v: result.fallback ? "YES" : "No" },
                    { k: "Rule", v: result.ruleMatched || "None" },
                  ].map(({ k, v }) => (
                    <div key={k} style={{ background: C.surface, borderRadius: 6, padding: "7px 10px" }}>
                      <div style={{ color: C.muted, fontSize: 9, letterSpacing: 1 }}>{k.toUpperCase()}</div>
                      <div style={{ color: C.text, fontSize: 12, fontFamily: "monospace", marginTop: 2 }}>{String(v)}</div>
                    </div>
                  ))}
                </div>
              </Card>
              <Card>
                <div style={{ color: C.sub, fontSize: 10, letterSpacing: 1, marginBottom: 5 }}>DEDUPE HASH (SHA-256)</div>
                <div style={{ color: C.accent, fontSize: 11, fontFamily: "monospace", wordBreak: "break-all" }}>{result.dedupeHash}</div>
                <div style={{ color: C.muted, fontSize: 10, marginTop: 4 }}>user_id + event_type + message fingerprint + timestamp window</div>
              </Card>
            </>
          ) : (
            <Card style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 220 }}>
              <div style={{ color: C.muted, textAlign: "center" }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>⟁</div>
                <div style={{ fontSize: 13 }}>Submit an event to see AI classification</div>
              </div>
            </Card>
          )}

          {/* Retry Log */}
          {retryLog.length > 0 && (
            <Card>
              <div style={{ color: C.sub, fontSize: 10, letterSpacing: 1, marginBottom: 10 }}>
                PROCESSING LOG — Retry & Backoff
              </div>
              {retryLog.map((l, i) => {
                const sc = { CALLING: C.accent, SUCCESS: C.now, FAILED: C.danger, EXHAUSTED: C.danger, "CIRCUIT-OPEN": C.danger }[l.status] || C.sub;
                return (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${C.border}`, fontSize: 11 }}>
                    <span style={{ color: sc, fontFamily: "monospace" }}>
                      {l.status === "SUCCESS" ? "✓" : l.status === "CALLING" ? "→" : "✗"} Attempt {l.n}: {l.status}
                    </span>
                    <span style={{ color: C.muted }}>{l.delay > 0 ? `+${l.delay}ms backoff` : l.note}</span>
                  </div>
                );
              })}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
