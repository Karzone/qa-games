import React, { useMemo, useState, useEffect } from "react";

function rand(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function num(n){ return Math.floor(Math.random()*n); }

function genOne(kind){
  const first = rand(["Alex","Sam","Jordan","Taylor","Casey","Drew","Morgan","Riley"]);
  const last  = rand(["Lee","Patel","Nguyen","Garcia","Brown","Smith","Wong","Khan"]);
  const email = `${first}.${last}${num(999)}@example.test`.toLowerCase();
  const phone = `07${num(9)}${num(9)}${num(9)}-${num(9)}${num(9)}${num(9)}-${num(9)}${num(9)}${num(9)}`;
  const address = `${100+num(900)} ${rand(["Oak","Maple","Cedar","Birch","Elm","Pine"])} St, ${rand(["London","Leeds","Bristol","Manchester"])}`;
  const card = `${4000+num(999)}`.padEnd(16, `${num(10)}`);
  const post = `${String.fromCharCode(65+num(26))}${String.fromCharCode(65+num(26))}${num(9)} ${num(9)}${String.fromCharCode(65+num(26))}${String.fromCharCode(65+num(26))}`;

  const base = { first, last, email, phone, address, postcode: post, cardNumber: card };
  if (kind==="Profile") return { first, last, email, phone };
  if (kind==="Payment") return { name: `${first} ${last}`, cardNumber: card, cvv: `${100+num(900)}`, expiry: `${String(1+num(12)).padStart(2,"0")}/${24+num(5)}` };
  if (kind==="Address") return { name: `${first} ${last}`, address, postcode: post };
  return base;
}

export default function DataGen(){
  const [kind, setKind] = useState("Profile");
  const [count, setCount] = useState(5);
  const [copied, setCopied] = useState(false);
  const rows = useMemo(() => Array.from({length: Math.min(200, Math.max(1, Number(count)||1))}, () => genOne(kind)), [kind, count]);

  function copyJSON(){
    navigator.clipboard.writeText(JSON.stringify(rows, null, 2));
    setCopied(true);
  }

  useEffect(()=>{
    if(!copied) return;
    const t = setTimeout(()=>setCopied(false), 1400);
    return ()=>clearTimeout(t);
  }, [copied]);

  return (
    <div className="game-container active">
      <h2 style={{textAlign:"center"}}>🧪 Data Generator</h2>
      <div style={{display:"flex", gap:10, justifyContent:"center", flexWrap:"wrap", marginBottom:10}}>
        <select value={kind} onChange={e=>setKind(e.target.value)} style={sel}>
          {["Profile","Payment","Address","Everything"].map(k=><option key={k}>{k}</option>)}
        </select>
        <input type="number" min="1" max="200" value={count} onChange={e=>setCount(e.target.value)} style={sel}/>
        <div style={{position:"relative"}}>
          <button onClick={copyJSON}>📋 Copy JSON</button>
          {copied && (
            <span style={{
              position:"absolute", left:"50%", top:"-8px", transform:"translate(-50%, -100%)",
              background:"#32d47a", color:"#062d18", padding:"4px 10px", borderRadius:20,
              fontSize:12, fontWeight:600, letterSpacing:.5,
              boxShadow:"0 2px 6px rgba(0,0,0,0.35)",
              animation:"flashPop 1.2s ease forwards"
            }}>copied to clipboard</span>
          )}
        </div>
      </div>

      <div className="leaderboard" style={{maxHeight:320, overflow:"auto"}}>
        <ul className="leaderboard-list">
          {rows.map((r,i)=>(
            <li key={i} className="leaderboard-item">
              <span>#{i+1}</span>
              <code style={{fontSize:12, background:"rgba(0,0,0,0.2)", padding:"4px 6px", borderRadius:6, whiteSpace:"pre"}}>
                {JSON.stringify(r)}
              </code>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
const sel = { padding:"10px 12px", borderRadius:12, border:"none", background:"rgba(255,255,255,0.9)", color:"#333" };

// Inline keyframes (could be moved to global.css). Using a style tag injection once.
if (typeof document !== 'undefined' && !document.getElementById('flashPopStyles')){
  const style = document.createElement('style');
  style.id = 'flashPopStyles';
  style.innerHTML = `@keyframes flashPop {0%{opacity:0;transform:translate(-50%,-90%) scale(.6);}20%{opacity:1;transform:translate(-50%,-100%) scale(1);}80%{opacity:1;transform:translate(-50%,-100%) scale(1);}100%{opacity:0;transform:translate(-50%,-110%) scale(.92);} }`;
  document.head.appendChild(style);
}
