import { useState } from "react";
import C from "../styles/colors";
import { Card, Tile, Btn, Spin } from "./UI";
import { INIT_QUEUE } from "../data/mockData";

export default function LaterQueue() {
  const [queue, setQueue] = useState(INIT_QUEUE);
  const [processing, setProcessing] = useState(false);
  const [lastRun, setLastRun] = useState(null);

  const runScheduler = () => {
    setProcessing(true);
    setTimeout(() => {
      setQueue((q) =>
        q.map((i) =>
          i.status === "pending" && new Date(i.scheduledFor) <= new Date()
            ? { ...i, status: "delivered" }
            : i
        )
      );
      setLastRun(new Date().toISOString());
      setProcessing(false);
    }, 1800);
  };

  const statusColor = (s) =>
    s === "delivered" ? C.now : s === "failed" ? C.danger : C.warn;

  return (
    <div style={{ padding: 24, overflowY: "auto", flex: 1 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <div style={{ color: C.text, fontSize: 22, fontWeight: 800 }}>LATER Queue</div>
          <div style={{ color: C.sub, fontSize: 12, marginTop: 2 }}>
            Deferred events — processed by Spring Boot @Scheduled background job
          </div>
          {lastRun && (
            <div style={{ color: C.muted, fontSize: 11, marginTop: 2, fontFamily: "monospace" }}>
              Last run: {lastRun.replace("T", " ").split(".")[0]} UTC
            </div>
          )}
        </div>
        <Btn onClick={runScheduler} disabled={processing} variant="ghost">
          {processing ? <><Spin /> RUNNING…</> : "▶ TRIGGER SCHEDULER JOB"}
        </Btn>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 14, marginBottom: 20, flexWrap: "wrap" }}>
        <Tile label="Pending" value={queue.filter((i) => i.status === "pending").length} color={C.warn} />
        <Tile label="Delivered" value={queue.filter((i) => i.status === "delivered").length} color={C.now} />
        <Tile label="Failed" value={queue.filter((i) => i.status === "failed").length} color={C.danger} />
      </div>

      {/* Queue Items */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {queue.map((item) => (
          <Card key={item.id}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8, flexWrap: "wrap" }}>
                  <span style={{ color: C.accent, fontFamily: "monospace", fontSize: 12 }}>{item.id}</span>
                  <span
                    style={{
                      color: statusColor(item.status),
                      fontSize: 11,
                      fontWeight: 700,
                      background: statusColor(item.status) + "20",
                      padding: "2px 8px",
                      borderRadius: 99,
                    }}
                  >
                    ● {item.status.toUpperCase()}
                  </span>
                  {item.retries > 0 && (
                    <span style={{ color: C.warn, fontSize: 11 }}>
                      ↺ {item.retries} retr{item.retries === 1 ? "y" : "ies"}
                    </span>
                  )}
                </div>
                <div style={{ color: C.text, fontSize: 13, marginBottom: 6 }}>{item.message}</div>
                <div style={{ display: "flex", gap: 14, fontSize: 11, color: C.sub, fontFamily: "monospace", flexWrap: "wrap" }}>
                  <span>User: {item.user}</span>
                  <span>Type: {item.type}</span>
                  <span>Scheduled: {item.scheduledFor.replace("T", " ").split("Z")[0]}</span>
                  <span>Expires: {item.expires.replace("T", " ").split("Z")[0]}</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexShrink: 0, marginLeft: 12 }}>
                {item.status === "pending" && (
                  <Btn
                    onClick={() => setQueue((q) => q.map((i) => i.id === item.id ? { ...i, status: "delivered" } : i))}
                    variant="ghost"
                    size="sm"
                  >
                    SEND NOW
                  </Btn>
                )}
                {item.status === "failed" && (
                  <Btn
                    onClick={() => setQueue((q) => q.map((i) => i.id === item.id ? { ...i, status: "pending", retries: i.retries + 1 } : i))}
                    variant="secondary"
                    size="sm"
                  >
                    ↺ RETRY
                  </Btn>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
