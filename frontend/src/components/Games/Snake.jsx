import React, { useEffect, useRef, useState, useCallback } from "react";
import { api } from "../../services/api.js";

/* constants */
const CELL = 22;
const COLS = 24;
const ROWS = 18;
const TICK_MS = 160;
const FOODS_TARGET = 3;
const FOOD_EMOJIS = ["🍎","🍓","🍌","🍇","🥕","🥦","🌽","🍑"];

const randCell = () => [Math.floor(Math.random()*COLS), Math.floor(Math.random()*ROWS)];
const randEmoji = () => FOOD_EMOJIS[Math.floor(Math.random()*FOOD_EMOJIS.length)];

export default function Snake() {
  const [running, setRunning] = useState(false);
  const [snake, setSnake]   = useState([[Math.floor(COLS/2), Math.floor(ROWS/2)]]);
  const [dir, setDir]       = useState([1, 0]); // for UI; logic uses dirRef
  const [foods, setFoods]   = useState([]);
  const [score, setScore]   = useState(0);
  const [items, setItems]   = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [steps, setSteps]   = useState(0);
  const [best, setBest]     = useState(0);

  /* refs that the loop reads from (no re-creating interval) */
  const loopRef     = useRef(null);
  const dirRef      = useRef([1, 0]);
  const lastDirRef  = useRef([1, 0]); // to block instant reverse
  const snakeRef    = useRef(snake);
  const foodsRef    = useRef(foods);

  useEffect(() => { snakeRef.current = snake; }, [snake]);
  useEffect(() => { foodsRef.current = foods; }, [foods]);

  const reset = useCallback(() => {
    const start = [Math.floor(COLS/2), Math.floor(ROWS/2)];
    setSnake([start]);
    snakeRef.current = [[...start]];
    setDir([1, 0]);
    dirRef.current = [1, 0];
    lastDirRef.current = [1, 0];
    setFoods([]);
    foodsRef.current = [];
    setScore(0);
    setItems(0);
    setSteps(0);
    setShowResult(false);
  }, []);

  const start = useCallback(() => {
    reset();
    setRunning(true);
  }, [reset]);

  /* keyboard */
  useEffect(() => {
    function key(e) {
      const k = e.key.toLowerCase();
      if (!running) {
        if (k === "enter") start();
        return;
      }
      const [dx, dy] = lastDirRef.current;
      if ((k === "arrowup" || k === "w")    && dy !== 1)  { dirRef.current = [0, -1]; setDir([0,-1]); }
      else if ((k === "arrowdown" || k === "s") && dy !== -1) { dirRef.current = [0, 1];  setDir([0,1]);  }
      else if ((k === "arrowleft" || k === "a") && dx !== 1)  { dirRef.current = [-1,0]; setDir([-1,0]); }
      else if ((k === "arrowright" || k === "d")&& dx !== -1) { dirRef.current = [1, 0];  setDir([1,0]);  }
      else if (k === "escape") { end(); }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [running, start]);

  /* keep food count filled */
  const occupied = (cell, includeHead = true) => {
    const s = snakeRef.current;
    return s.some((seg, i) => (includeHead || i > 0) && seg[0] === cell[0] && seg[1] === cell[1]);
  };

  const ensureFoods = useCallback(() => {
    setFoods(prev => {
      const arr = [...prev];
      while (arr.length < FOODS_TARGET) {
        let c;
        do { c = randCell(); } while (occupied(c));
        arr.push({ pos: c, emoji: randEmoji() });
      }
      return arr;
    });
  }, []);

  useEffect(() => { if (running) ensureFoods(); }, [running, ensureFoods, snake, foods]);

  /* main loop: interval only depends on running */
  useEffect(() => {
    if (!running) return;
    clearInterval(loopRef.current);
    loopRef.current = setInterval(tick, TICK_MS);
    return () => clearInterval(loopRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  function tick() {
    setSteps(s => s + 1);

    const s = snakeRef.current;
    const [dx, dy] = dirRef.current;
    const head = s[0];
    const next = [head[0] + dx, head[1] + dy];
    lastDirRef.current = dirRef.current;

    // walls
    if (next[0] < 0 || next[0] >= COLS || next[1] < 0 || next[1] >= ROWS) {
      end();
      return;
    }

    // Will we eat?
    const foodsNow = foodsRef.current;
    const eatIndex = foodsNow.findIndex(f => f.pos[0] === next[0] && f.pos[1] === next[1]);
    const willGrow = eatIndex !== -1;

    // Self collision: if not growing, ignore tail (it moves away)
    const bodyLen = willGrow ? s.length : Math.max(0, s.length - 1);
    for (let i = 0; i < bodyLen; i++) {
      const seg = s[i];
      if (seg[0] === next[0] && seg[1] === next[1]) {
        end();
        return;
      }
    }

    // Build next snake
    const newSnake = [next, ...s];
    if (!willGrow) newSnake.pop();

    // Commit state
    setSnake(newSnake);
    snakeRef.current = newSnake;

    if (willGrow) {
      // remove eaten food, update score/items; foods will be refilled by ensureFoods
      setFoods(prev => {
        const arr = prev.slice();
        arr.splice(eatIndex, 1);
        return arr;
      });
      setScore(sc => sc + 10);
      setItems(it => it + 1);
      ensureFoods();
    }
  }

  function end() {
    setRunning(false);
    setShowResult(true);
    setBest(b => Math.max(b, score));
    (async () => { try { await api.submitScore("snake", score); } catch {} })();
  }

  /* UI */
  const w = COLS * CELL;
  const h = ROWS * CELL;

  return (
    <div id="snake" className="game-container active" style={{ textAlign: "center" }}>
      <h2>🐍 QA Snake</h2>
      <div className="score-display">
        <div className="score-item">Score: <span>{score}</span></div>
        <div className="score-item">Items: <span>{items}</span></div>
        <div className="score-item">Length: <span>{snake.length}</span></div>
        <div className="score-item">Best: <span>{best}</span></div>
      </div>

      {!running && !showResult && (
        <button onClick={start}>🎮 Start</button>
      )}

      <div
        style={{
          position: "relative",
          margin: "16px auto",
          width: w, height: h,
          background: "rgba(255,255,255,0.08)",
          borderRadius: 12,
          boxShadow: "0 0 0 1px rgba(255,255,255,0.15) inset",
        }}
      >
        {snake.map((s, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: s[0] * CELL,
              top: s[1] * CELL,
              width: CELL,
              height: CELL,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: i === 0 ? "16px" : "14px",
              color: "#fff",
              background: i === 0 ? "linear-gradient(135deg,#32d47a,#0b8f4d)" : "rgba(50,212,122,0.8)",
              borderRadius: 6,
              boxShadow: i === 0 ? "0 0 8px rgba(50,212,122,0.6)" : "0 0 4px rgba(50,212,122,0.4)",
            }}
          >
            {i === 0 ? "🧪" : ""}
          </div>
        ))}

        {foods.map((f, i) => (
          <div
            key={"f" + i}
            style={{
              position: "absolute",
              left: f.pos[0] * CELL,
              top: f.pos[1] * CELL,
              width: CELL,
              height: CELL,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "18px",
            }}
          >
            {f.emoji}
          </div>
        ))}
      </div>

      {showResult && (
        <div className="modal-overlay" role="dialog" aria-modal="true" onClick={() => setShowResult(false)}>
          <div className="modal-card" style={{ position: "relative", textAlign: "left", maxWidth: 420 }} onClick={e => e.stopPropagation()}>
            <button className="modal-close" aria-label="Close" onClick={() => setShowResult(false)}>✕</button>
            <h3 style={{ marginTop: 0 }}>🐍 Run Complete</h3>
            <p style={{ opacity: 0.85, lineHeight: 1.4 }}>QA Snake session summary.</p>
            <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", margin: "14px 0" }}>
              <Mini label="Score" value={score} />
              <Mini label="Length" value={snake.length} />
              <Mini label="Items" value={items} />
              <Mini label="Ticks" value={steps} />
              <Mini label="Best" value={best} />
            </div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button onClick={() => { setShowResult(false); start(); }}>🔁 Play Again</button>
              <button onClick={() => setShowResult(false)}>Close</button>
            </div>
            <div style={{ marginTop: 10, fontSize: ".7em", opacity: .6 }}>
              Arrow / WASD to move • ESC to end • Enter to restart
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Mini({ label, value }) {
  return (
    <div style={{
      background: "rgba(255,255,255,0.12)",
      padding: "12px 18px",
      borderRadius: "12px",
      minWidth: "90px",
      textAlign: "center",
      fontSize: "0.9em",
    }}>
      {label}<br /><strong>{value}</strong>
    </div>
  );
}
