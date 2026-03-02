import { useState } from "react";
import C from "../styles/colors";
import { Card, Badge, Btn, Spin } from "./UI";

export default function DeadLetterQueue({ items, setItems }) {
  const [replaying, setReplaying] = useState(null);

  const replay = (id) => {
    setReplaying(id);
    setTimeout(() => {
      setItems((q) => q.filter((i) => i.id !== id));
      setReplaying(null);
    }, 1500);
  };

  return (
    <div style={{ padding: 24, overflowY: "auto", flex: 1 }}>
      <div style={{ marginBottom: 20 }}>
        <div style={{ color: C.text, fontSize: 22, fontWeight: 800 }}>Dead Letter Queue</div>
        <div style={{ color: C.sub, fontSize: 12, marginTop: 2 }}>
          Events that exhausted all retries — preserved forever, never silently dropped
        </div>
      </div>

      {/* Warning Banner */}
      <div
        style={{
          background: C.danger + "10",
          border: `1px solid ${C.danger}30`,
          borderRadius: 10,
          padding: "13px 18px",
          marginBottom: 20,
        }}
      >
        <div style={{ color: C.danger, fontSize: 13, fontWeight: 700, marginBottom: 4 }}>
          ☠ {items.length} event{items.length !== 1 ? "s" : ""} in Dead Letter Queue
        </div>
        <div style={{ color: C.sub, fontSize: 12 }}>
          Retry strategy: 3 attempts · Exponential backoff: 800ms → 1.6s → 3.2s. Events here require manual review and replay.
        </div>
      </div>

      {/* Empty State */}
      {items.length === 0 ? (
        <Card style={{ textAlign: "center", padding: 48 }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>✓</div>
          <div style={{ color: C.now, fontSize: 16, fontWeight: 700 }}>Dead Letter Queue is empty</div>
          <div style={{ color: C.sub, fontSize: 12, marginTop: 6 }}>All events processed successfully</div>
        </Card>
      ) : (
        items.map((item) => (
          <Card key={item.id} style={{ borderColor: C.danger + "40", marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 8 }}>
                  <span style={{ color: C.danger, fontFamily: "monospace", fontSize: 12 }}>{item.id}</span>
                  <Badge label="DEAD" color={C.danger} />
                  <span style={{ color: C.sub, fontSize: 11 }}>Original: {item.originalId}</span>
                </div>
                <div style={{ display: "flex", gap: 14, fontSize: 11, color: C.sub, fontFamily: "monospace", marginBottom: 10, flexWrap: "wrap" }}>
                  <span>User: {item.user}</span>
                  <span>Type: {item.type}</span>
                  <span>Retries: {item.retries}/3</span>
                  <span>Failed: {item.ts.replace("T", " ").split("Z")[0]}</span>
                </div>
                <div
                  style={{
                    background: C.danger + "10",
                    border: `1px solid ${C.danger}20`,
                    borderRadius: 6,
                    padding: "8px 12px",
                    color: C.sub,
                    fontSize: 12,
                    lineHeight: 1.6,
                  }}
                >
                  <span style={{ color: C.danger, fontWeight: 700 }}>Failure: </span>
                  {item.reason}
                </div>
              </div>
              <Btn
                onClick={() => replay(item.id)}
                disabled={replaying === item.id}
                variant="ghost"
                size="sm"
              >
                {replaying === item.id ? <><Spin /> REPLAYING…</> : "↺ REPLAY"}
              </Btn>
            </div>
          </Card>
        ))
      )}
    </div>
  );
}
