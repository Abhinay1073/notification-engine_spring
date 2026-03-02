import { useState } from "react";
import C from "./styles/colors";

// Components
import Login from "./components/Login";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import Simulator from "./components/Simulator";
import AuditLog from "./components/AuditLog";
import LaterQueue from "./components/LaterQueue";
import DeadLetterQueue from "./components/DeadLetterQueue";
import RulesManager from "./components/RulesManager";
import Metrics from "./components/Metrics";

// Data
import { INIT_AUDIT, INIT_DLQ, INIT_FATIGUE } from "./data/mockData";

export default function App() {
  const [user, setUser] = useState(null);
  const [active, setActive] = useState("dashboard");
  const [circuitBreaker, setCircuitBreaker] = useState("CLOSED");
  const [fatigue, setFatigue] = useState(INIT_FATIGUE);
  const [auditLog, setAuditLog] = useState(INIT_AUDIT);
  const [dlq, setDlq] = useState(INIT_DLQ);

  const addAudit = (form, result) => {
    setAuditLog((prev) => [
      {
        id: `evt_${Date.now()}`,
        ts: new Date().toISOString(),
        user: form.user_id,
        type: form.event_type,
        source: form.source,
        channel: form.channel,
        decision: result.decision,
        rule: result.ruleMatched,
        reason: result.reason,
        ai: !result.fallback && result.model !== "rule-engine-v2",
        model: result.model,
        confidence: result.confidence,
        fallback: result.fallback,
        nearDup: result.nearDuplicate,
        dedupe: result.dedupeHash,
      },
      ...prev,
    ]);
  };

  // Show login screen if not authenticated
  if (!user) return <Login onLogin={setUser} />;

  const screens = {
    dashboard: <Dashboard circuitBreaker={circuitBreaker} setCircuitBreaker={setCircuitBreaker} />,
    simulator: <Simulator circuitBreaker={circuitBreaker} addAudit={addAudit} />,
    audit: <AuditLog entries={auditLog} />,
    queue: <LaterQueue />,
    dlq: <DeadLetterQueue items={dlq} setItems={setDlq} />,
    rules: <RulesManager userRole={user.role} fatigue={fatigue} setFatigue={setFatigue} />,
    metrics: <Metrics />,
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600;700;800;900&display=swap');
        *,*::before,*::after { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: ${C.bg}; color: ${C.text}; font-family: 'IBM Plex Mono', monospace; }
        select option { background: ${C.surface}; color: ${C.text}; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: ${C.bg}; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 3px; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(0.8); } }
        @keyframes slideIn { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: none; } }
      `}</style>
      <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
        <Sidebar
          active={active}
          setActive={setActive}
          user={user}
          onLogout={() => setUser(null)}
          dlqCount={dlq.length}
        />
        <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: C.bg }}>
          {screens[active]}
        </main>
      </div>
    </>
  );
}
