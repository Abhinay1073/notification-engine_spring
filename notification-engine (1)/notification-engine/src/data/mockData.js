// ── Initial Rules ─────────────────────────────────────────────────────────────
export const INIT_RULES = [
  { id: 1, name: "Critical System Alert", condition: "priority_hint === 'critical'", action: "NOW", enabled: true, hits: 142, priority: 1 },
  { id: 2, name: "Marketing Flood Gate", condition: "source === 'marketing' && freq > 3", action: "NEVER", enabled: true, hits: 891, priority: 2 },
  { id: 3, name: "Night-time Defer", condition: "hour >= 22 || hour < 7", action: "LATER", enabled: true, hits: 334, priority: 3 },
  { id: 4, name: "Security Events", condition: "event_type === 'security'", action: "NOW", enabled: true, hits: 67, priority: 4 },
  { id: 5, name: "Low-priority Batch", condition: "priority_hint === 'low'", action: "LATER", enabled: false, hits: 210, priority: 5 },
];

// ── Fatigue Defaults ──────────────────────────────────────────────────────────
export const INIT_FATIGUE = {
  maxPerHour: 5,
  maxPerDay: 20,
  windowMinutes: 60,
};

// ── Audit Log Seed Data ───────────────────────────────────────────────────────
export const INIT_AUDIT = [
  { id: "evt_001", ts: "2026-03-02T10:42:11Z", user: "u_4821", type: "payment_failed", source: "billing", channel: "push", decision: "NOW", rule: "Critical System Alert", reason: "AI: High urgency payment failure. User action required immediately.", ai: true, model: "claude-sonnet-4-20250514", confidence: 0.96, fallback: false, nearDup: false, dedupe: "sha256_a1b2c3d4" },
  { id: "evt_002", ts: "2026-03-02T10:41:05Z", user: "u_2201", type: "promo_email", source: "marketing", channel: "email", decision: "NEVER", rule: "Marketing Flood Gate", reason: "Rule: 4 marketing notifications sent in last hour. Fatigue threshold (max 3/hr) exceeded.", ai: false, model: null, confidence: 1.0, fallback: false, nearDup: false, dedupe: "sha256_d4e5f6g7" },
  { id: "evt_003", ts: "2026-03-02T10:39:52Z", user: "u_9913", type: "order_shipped", source: "order-service", channel: "push", decision: "LATER", rule: "Night-time Defer", reason: "AI: Informational shipping update. Non-urgent. Deferred to morning window.", ai: true, model: "claude-sonnet-4-20250514", confidence: 0.84, fallback: false, nearDup: false, dedupe: "sha256_g7h8i9j0" },
  { id: "evt_004", ts: "2026-03-02T10:38:00Z", user: "u_1105", type: "login_attempt", source: "auth-service", channel: "sms", decision: "NOW", rule: "Security Events", reason: "AI: Suspicious login from unrecognized device/IP. Immediate verification required.", ai: true, model: "claude-sonnet-4-20250514", confidence: 0.99, fallback: false, nearDup: false, dedupe: "sha256_j1k2l3m4" },
  { id: "evt_005", ts: "2026-03-02T10:36:44Z", user: "u_6672", type: "newsletter", source: "marketing", channel: "email", decision: "NEVER", rule: "Marketing Flood Gate", reason: "Near-duplicate suppressed. Cosine similarity 0.91 with evt_002 sent 12 min ago.", ai: false, model: null, confidence: 1.0, fallback: false, nearDup: true, dedupe: "sha256_m4n5o6p7" },
  { id: "evt_006", ts: "2026-03-02T10:34:10Z", user: "u_3310", type: "system_alert", source: "system", channel: "push", decision: "NOW", rule: "Priority Hint Fallback", reason: "Fallback rule-engine: AI unavailable after 3 retries (800ms·1.6s·3.2s backoff). Classified by priority_hint=critical.", ai: false, model: "rule-engine-v2", confidence: 0.72, fallback: true, nearDup: false, dedupe: "sha256_p7q8r9s0" },
];

// ── LATER Queue Seed ──────────────────────────────────────────────────────────
export const INIT_QUEUE = [
  { id: "q_001", user: "u_3341", type: "weekly_digest", scheduledFor: "2026-03-02T18:00:00Z", status: "pending", retries: 0, message: "Your weekly activity summary is ready", expires: "2026-03-03T18:00:00Z" },
  { id: "q_002", user: "u_7721", type: "report_ready", scheduledFor: "2026-03-02T14:30:00Z", status: "pending", retries: 1, message: "Q1 sales report has been generated", expires: "2026-03-05T14:30:00Z" },
  { id: "q_003", user: "u_0012", type: "reminder", scheduledFor: "2026-03-02T09:00:00Z", status: "delivered", retries: 0, message: "Daily standup starts in 15 minutes", expires: "2026-03-02T10:00:00Z" },
  { id: "q_004", user: "u_5544", type: "promo", scheduledFor: "2026-03-02T20:00:00Z", status: "pending", retries: 0, message: "Flash sale ends tonight at midnight", expires: "2026-03-03T00:00:00Z" },
  { id: "q_005", user: "u_8891", type: "invoice_ready", scheduledFor: "2026-03-02T08:00:00Z", status: "failed", retries: 3, message: "Invoice #INV-2026-0312 ready for download", expires: "2026-03-09T08:00:00Z" },
];

// ── Dead Letter Queue Seed ────────────────────────────────────────────────────
export const INIT_DLQ = [
  { id: "dlq_001", originalId: "evt_zombie_01", user: "u_2255", type: "payment_failed", reason: "Max retries (3) exhausted with exponential backoff. AI timeout + fallback rule-engine also failed to classify.", ts: "2026-03-02T09:12:00Z", retries: 3 },
];

// ── Hourly Metrics ────────────────────────────────────────────────────────────
export const METRICS_H = [
  { h: "00", now: 12, later: 8, never: 45 },
  { h: "02", now: 4, later: 11, never: 62 },
  { h: "04", now: 3, later: 15, never: 38 },
  { h: "06", now: 18, later: 22, never: 41 },
  { h: "08", now: 67, later: 34, never: 88 },
  { h: "10", now: 112, later: 78, never: 145 },
  { h: "12", now: 98, later: 91, never: 133 },
  { h: "14", now: 77, later: 55, never: 109 },
];
