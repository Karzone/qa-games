import React, { useEffect, useRef, useState } from "react";
import { apiBase } from "../../services/apiBase.js"; // small helper below

function authHeader() {
  const t = localStorage.getItem("token");
  return t ? { Authorization: `Bearer ${t}` } : {};
}

// Shared bubble container style factory
const bubbleRow = (side) => ({
  display: "flex",
  flexDirection: side === "left" ? "row" : "row-reverse",
  alignItems: "flex-start",
  gap: 8,
  margin: "6px 0",
  maxWidth: "85%",
  alignSelf: side === "left" ? "flex-start" : "flex-end",
});

const avatarStyle = {
  width: 34,
  height: 34,
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 18,
  flexShrink: 0,
  boxShadow: "0 2px 6px rgba(0,0,0,0.4)",
};

function BotBubble({ text }) {
  // simple linkify (http/https)
  const parts = text.split(/(https?:\/\/[^\s)]+[^\s.,)])/g);
  return (
    <div style={bubbleRow("left")}>      
      <div style={{...avatarStyle, background:"linear-gradient(135deg,#667eea,#764ba2)", color:"#fff"}}>🤖</div>
      <div style={{
        background: "rgba(255,255,255,0.15)",
        padding: "10px 14px",
        borderRadius: 14,
        lineHeight: 1.4,
        fontSize: 14,
        backdropFilter: "blur(2px)",
        border: "1px solid rgba(255,255,255,0.15)",
        flexGrow: 1,
        whiteSpace: "pre-wrap",
        wordBreak: "break-word"
      }}>
        {parts.map((p,i)=> i%2===1 ? <a key={i} href={p} target="_blank" rel="noopener noreferrer" style={{color:'#8dc8ff', textDecoration:'underline'}}>{p}</a> : p)}
      </div>
    </div>
  );
}

function UserBubble({ text }) {
  return (
    <div style={bubbleRow("right")}>      
      <div style={{...avatarStyle, background:"linear-gradient(135deg,#f093fb,#f5576c)", color:"#fff"}}>🧑‍💻</div>
      <div style={{
        background: "rgba(255,255,255,0.92)",
        color: "#222",
        padding: "10px 14px",
        borderRadius: 14,
        lineHeight: 1.4,
        fontSize: 14,
        boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
        flexGrow: 1,
        whiteSpace: "pre-wrap",
        wordBreak: "break-word"
      }}>{text}</div>
    </div>
  );
}

export default function Chatbot({ fill = false, boxHeight = 360 }){
  const [messages, setMessages] = useState([
    { role:"assistant", content:"Hi! I’m QA Bot. Type /help for commands." }
  ]);
  const [input, setInput] = useState("");
  const [phase, setPhase] = useState("idle"); // idle | connecting | streaming | error
  const [error, setError] = useState(null);
  const boxRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    boxRef.current?.scrollTo({ top: boxRef.current.scrollHeight, behavior:"smooth" });
  }, [messages]);

  async function askLLM(history) {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    setPhase("connecting");
    setError(null);

    const res = await fetch(`${apiBase()}/llm/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeader() },
      body: JSON.stringify({ messages: history }),
      mode: "cors",
      credentials: "include",
      signal: ctrl.signal,
    });

    if (!res.ok || !res.body) {
      setPhase("error");
      throw new Error(`LLM HTTP ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let receivedAny = false;

    setMessages((m) => [...m, { role: "assistant", content: "" }]);

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const frames = buffer.split("\n\n");
      buffer = frames.pop() || "";

      for (const frame of frames) {
        // Heartbeats start with ':'; ignore
        if (frame.startsWith(":")) continue;
        const lines = frame.split(/\n/).filter(Boolean);
        for (const line of lines) {
          if (line.startsWith("data:")) {
            const payload = line.slice(5).trim();
            if (!payload) continue;
            if (payload === "[DONE]") {
              setPhase("idle");
              return;
            }
            if (!receivedAny) {
              receivedAny = true;
              setPhase("streaming");
            }
            // Append token
            setMessages((msgs) => {
              const copy = msgs.slice();
              const last = copy[copy.length - 1];
              if (last?.role === "assistant") last.content += payload;
              return copy;
            });
          } else if (line.startsWith("event: error")) {
            setPhase("error");
          }
        }
      }
    }
    setPhase(receivedAny ? "idle" : "error");
  }

  async function askLLMWithFallback(history){
    // streaming attempt with timeout
    let gotToken = false;
    const ctrl = new AbortController();
    const timeoutMs = 5000;
    const timer = setTimeout(() => { if (!gotToken) ctrl.abort(); }, timeoutMs);
    setPhase("connecting");
    setError(null);
    try {
  const res = await fetch(`${apiBase()}/llm/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ messages: history }),
        mode: "cors",
        credentials: "include",
        signal: ctrl.signal,
      });
      if (res.ok && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        setMessages(m => [...m, { role: "assistant", content: "" }]);
        let buffer = "";
        while (true) {
          const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const frames = buffer.split("\n\n");
            buffer = frames.pop() || "";
            for (const f of frames) {
              if (f.startsWith(":")) continue; // heartbeat
              if (f.startsWith("data:")) {
                const token = f.slice(5).trim();
                if (!token) continue;
                if (token === "[DONE]") continue;
                if (!gotToken) { gotToken = true; setPhase("streaming"); }
                setMessages(ms => {
                  const copy = ms.slice();
                  const last = copy[copy.length - 1];
                  if (last?.role === "assistant") last.content += token;
                  return copy;
                });
              }
            }
        }
        clearTimeout(timer);
        setPhase("idle");
        return;
      }
    } catch (e) {
      // aborted or failed -> fallback
    }
    clearTimeout(timer);
    // fallback non-streaming
    try {
      setPhase("connecting");
      const r2 = await fetch(`${apiBase()}/llm/chat_sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ messages: history }),
        mode: "cors",
        credentials: "include",
      });
      const j = await r2.json();
      setMessages(m => [...m, { role: "assistant", content: j.text || "(no response)" }]);
      setPhase(j.ok ? "idle" : "error");
      if (!j.ok) setError(j.error || "LLM error");
    } catch (err) {
      setMessages(m => [...m, { role: "assistant", content: "(fallback failed)" }]);
      setPhase("error");
      setError(err.message);
    }
  }

  async function handleSubmit(e){
    e.preventDefault();
    const text = input.trim();
    if (!text || phase === "connecting" || phase === "streaming") return;
    setInput("");
    setMessages((m)=>[...m, { role:"user", content:text }]);
    const history = messages
      .filter(m => m.role === "user" || m.role === "assistant")
      .concat({ role: "user", content: text });
    await askLLMWithFallback(history);
  }

  // Animated dots component
  const DotPulse = () => {
    const base = {
      width: 6, height: 6, borderRadius: 4, background: '#bbb', display: 'inline-block', margin: '0 3px',
      animation: 'qaDot 1s infinite ease-in-out'
    };
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center'}}>
        <span style={{ ...base, animationDelay: '0s'}} />
        <span style={{ ...base, animationDelay: '0.15s'}} />
        <span style={{ ...base, animationDelay: '0.30s'}} />
      </span>
    );
  };

  // Inject keyframes once
  useEffect(() => {
    const id = 'qa-dot-anim';
    if (!document.getElementById(id)) {
      const el = document.createElement('style');
      el.id = id;
      el.textContent = `@keyframes qaDot {0%,80%,100% {transform: scale(.4); opacity:.4;} 40% {transform: scale(1); opacity:1;}}`;
      document.head.appendChild(el);
    }
  }, []);

  function statusLabel(){
    if (phase === 'connecting') return <DotPulse/>;
    if (phase === 'streaming') return <span style={{opacity:.7}}>…</span>;
    if (phase === 'error') return <span style={{color:'#ff8080'}}>error</span>;
    return null;
  }

  // Wrapper style differs between full-panel (fill) and compact card modes
  const wrapStyle = fill ? {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    minHeight: 0,
    width: "100%",
    maxWidth: "100%",
    margin: 0,
  } : {
    maxWidth: 800,
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    height: "100%",
  };

  const listStyle = fill ? {
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    padding: 16,
    borderRadius: 16,
    background: "#2b2f34", // darker background for readability
  } : {
    height: boxHeight,
    overflowY: "auto",
    padding: 16,
    borderRadius: 16,
    background: "#2b2f34", // darker background for readability
    flexShrink: 0,
  };

  return (
    <div style={wrapStyle}>
      {!fill && <h2 style={{textAlign:"center"}}>🤖 QA Bot Chat</h2>}
      <div ref={boxRef} style={listStyle}>
        {messages.map((m,i)=> m.role==="assistant" ? <BotBubble key={i} text={m.content}/> : <UserBubble key={i} text={m.content}/>)}
        {statusLabel() && <div style={{opacity:.8, marginTop:6}}>{statusLabel()}</div>}
        {error && <div style={{color:"#ff8080", marginTop:4, fontSize:12}}>{error}</div>}
      </div>
      <form onSubmit={handleSubmit} style={{display:"flex", gap:8, marginTop:10, alignItems:"center"}}>
        <input
          value={input}
          onChange={(e)=>setInput(e.target.value)}
          placeholder="Ask anything… (/help)"
          style={{flex:1, padding:"12px 14px", borderRadius:24, border:"none", background:"rgba(255,255,255,0.9)", color:"#333"}}
        />
        <button type="submit" disabled={phase === "connecting" || phase === "streaming"}>Send</button>
        {phase === "connecting" || phase === "streaming" ? (
          <button type="button" onClick={()=>abortRef.current?.abort()} style={{background:"#444", color:"#fff"}}>Stop</button>
        ) : null}
        <button
          type="button"
          onClick={() => {
            abortRef.current?.abort();
            setMessages([{ role: "assistant", content: "Hi! I’m QA Bot. Type /help for commands." }]);
            setError(null);
            setPhase("idle");
          }}
          title="Clear chat"
          aria-label="Clear chat"
          style={{ background: "#333", color: "#fff", borderRadius: 24, padding: "10px 14px", border: "none" }}
        >
          ✕
        </button>
      </form>
    </div>
  );
}
