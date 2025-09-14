import React, { useEffect, useState } from "react";
import { api } from "../../services/api.js";

const LINES = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6],
];

function winner(cells){
  for (const [a,b,c] of LINES){
    if (cells[a] && cells[a]===cells[b] && cells[a]===cells[c]) return cells[a];
  }
  return null;
}

function aiMove(cells){
  // Simple AI: win > block > center > corner > random
  const empty = cells.map((v,i)=>v?null:i).filter(i=>i!==null);
  // try to win
  for (const i of empty){
    const test = cells.slice(); test[i]='O';
    if (winner(test)==='O') return i;
  }
  // block
  for (const i of empty){
    const test = cells.slice(); test[i]='X';
    if (winner(test)==='X') return i;
  }
  if (empty.includes(4)) return 4;
  const corners=[0,2,6,8].filter(i=>empty.includes(i));
  if (corners.length) return corners[Math.floor(Math.random()*corners.length)];
  return empty[Math.floor(Math.random()*empty.length)];
}

export default function TicTacToe(){
  const [cells, setCells] = useState(Array(9).fill(null));
  const [xTurn, setXTurn] = useState(true);
  const [showResult, setShowResult] = useState(false);
  const [resultMsg, setResultMsg] = useState("");
  const W = winner(cells);
  const full = cells.every(Boolean);

  useEffect(() => {
    if (!xTurn && !W && !full){
      const i = aiMove(cells);
      setTimeout(() => {
        setCells(prev => {
          if (prev[i]) return prev;
          const next = prev.slice(); next[i] = 'O'; return next;
        });
        setXTurn(true);
      }, 300);
    }
  }, [xTurn, W, full, cells]);

  useEffect(() => {
    if (W || full){
  let score = 0, msg = "It's a draw.";
  if (W === 'X'){ score = 120; msg = "You win! 🎉"; }
  else if (W === 'O'){ score = 20; msg = "You lose. 😅"; }
  (async () => { try { await api.submitScore("tictactoe", score); } catch {} })();
  setResultMsg(msg);
  setShowResult(true);
    }
  }, [W, full]);

  function clickCell(i){
    if (cells[i] || W) return;
    if (!xTurn) return; // wait for AI
    setCells(prev => { const next = prev.slice(); next[i]='X'; return next; });
    setXTurn(false);
  }

  function reset(){
    setCells(Array(9).fill(null));
    setXTurn(true);
  setShowResult(false);
  setResultMsg("");
  }

  return (
    <div id="tictactoe" className="game-container active" style={{textAlign:"center"}}>
      <h2>❌ Tic Tac Toe</h2>
      <div style={{
        display:"grid", gridTemplateColumns:"repeat(3,80px)", gap:"10px",
        justifyContent:"center", margin:"20px 0"
      }}>
        {cells.map((v,i)=>(
          <div key={i}
            onClick={()=>clickCell(i)}
            role="button" tabIndex={0}
            onKeyDown={(e)=>e.key==="Enter"&&clickCell(i)}
            style={{
              width:80,height:80, display:"flex", alignItems:"center", justifyContent:"center",
              background:"rgba(255,255,255,0.9)", color:"#333",
              borderRadius:12, fontSize:"2rem", fontWeight:700, userSelect:"none"
            }}>
            {v || ""}
          </div>
        ))}
      </div>
      <div>
        <button onClick={reset}>🔄 New Game</button>
      </div>
      {showResult && (
        <div className="modal-overlay" role="dialog" aria-modal="true" onClick={()=>setShowResult(false)}>
          <div className="modal-card" style={{position:'relative', textAlign:'left', maxWidth:420}} onClick={e=>e.stopPropagation()}>
            <button className="modal-close" aria-label="Close" onClick={()=>setShowResult(false)}>✕</button>
            <h3 style={{marginTop:0}}>{resultMsg.includes('win') ? '🏆 Victory' : resultMsg.includes('lose') ? '🧠 Challenge' : '🤝 Draw'}</h3>
            <p style={{opacity:.85, lineHeight:1.4}}>{resultMsg}</p>
            <div style={{display:'grid', gridTemplateColumns:'repeat(3,50px)', gap:'6px', margin:'14px 0'}}>
              {cells.map((c,i)=>(
                <div key={i} style={{
                  width:50,height:50, borderRadius:10,
                  background:'rgba(255,255,255,0.15)', display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:'1.4rem', fontWeight:600
                }}>{c || ''}</div>
              ))}
            </div>
            <div style={{display:'flex', gap:'10px', flexWrap:'wrap'}}>
              <button onClick={reset}>🔁 Play Again</button>
              <button onClick={()=>setShowResult(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
