import React, { useMemo, useState } from "react";

export default function TestCaseGen(){
  const [feature, setFeature] = useState("");
  const [criteria, setCriteria] = useState("");
  const [level, setLevel] = useState("medium");
  const [types, setTypes] = useState({ functional:true, edge:true, negative:true, security:false, i18n:false, perf:false });

  const cases = useMemo(() => {
    if (!feature) return [];
    const out = [];
    const add = (title, steps, expected, tag) => out.push({ title, steps, expected, tag });

    if (types.functional){
      add(`Happy path - ${feature}`,
        ["Open app","Navigate to feature","Provide valid inputs per AC","Submit/Save"],
        "Operation succeeds per AC; UI and DB reflect changes", "functional");
    }
    if (types.edge){
      add("Boundary - min values", ["Enter minimum values at boundaries","Submit"], "Accepted or validated per AC", "edge");
      add("Boundary - max values", ["Enter maximum values at boundaries","Submit"], "Accepted or validated per AC", "edge");
      add("Empty/whitespace handling", ["Leave fields empty/whitespace","Submit"], "Validation messages shown; no crash", "edge");
    }
    if (types.negative){
      add("Invalid format", ["Enter invalid email/phone/ID","Submit"], "Relevant error; no data saved", "negative");
      add("Unauthorized action", ["Use non-privileged user","Attempt restricted action"], "Access denied; no data change", "negative");
    }
    if (types.security){
      add("XSS blocking", ["Paste `<script>alert(1)</script>` into text field","Save"], "Script not executed; stored safely", "security");
      add("Rate limit", ["Rapidly submit requests (>=20/10s)"], "429/limit behavior; app remains stable", "security");
    }
    if (types.i18n){
      add("Long text/RTL", ["Switch to Arabic/long strings","View layout"], "Layout intact; text readable & not clipped", "i18n");
    }
    if (types.perf){
      add("Perf smoke", ["Load feature with 1k records"], "Loads < 2s on baseline; no UI freeze", "perf");
    }

    if (criteria){
      add("AC coverage", ["Cross-check each AC item with steps"], "Each AC mapped to at least one test", "traceability");
    }
    return out;
  }, [feature, criteria, types]);

  function copyMarkdown(){
    const md = `# Test Cases for ${feature}\n\n` + cases.map((c,i)=>`## ${i+1}. ${c.title} [${c.tag}]\n- Steps:\n  - ${c.steps.join("\n  - ")}\n- Expected: ${c.expected}\n`).join("\n");
    navigator.clipboard.writeText(md);
    alert("Copied to clipboard");
  }

  return (
    <div className="game-container active">
      <h2 style={{textAlign:"center"}}>🧩 Test Case Generator</h2>
      <div style={{display:"grid", gap:10, maxWidth:900, margin:"0 auto"}}>
        <input style={input} placeholder="Feature / Module (e.g., Login, Create Ticket)"
               value={feature} onChange={e=>setFeature(e.target.value)} />
        <textarea style={{...input, minHeight:90}} placeholder="User Story / Acceptance Criteria (optional)"
                  value={criteria} onChange={e=>setCriteria(e.target.value)} />
        <div style={{display:"flex", flexWrap:"wrap", gap:10}}>
          <select style={input} value={level} onChange={e=>setLevel(e.target.value)}>
            <option value="low">Risk: Low</option>
            <option value="medium">Risk: Medium</option>
            <option value="high">Risk: High</option>
          </select>
          {["functional","edge","negative","security","i18n","perf"].map(k=>(
            <label key={k} style={{display:"flex",alignItems:"center",gap:6, background:"rgba(255,255,255,0.15)", padding:"8px 10px", borderRadius:12}}>
              <input type="checkbox" checked={types[k]} onChange={e=>setTypes({...types, [k]:e.target.checked})}/>
              {k}
            </label>
          ))}
        </div>
      </div>

      <div style={{maxWidth:900, margin:"14px auto"}}>
        {cases.length===0 ? <p style={{textAlign:"center"}}>Enter a feature to generate suggestions.</p> : (
          <>
            {cases.map((c,i)=>(
              <div key={i} className="stat-card" style={{marginTop:10, textAlign:"left"}}>
                <h4>{i+1}. {c.title} <small>({c.tag})</small></h4>
                <ul style={{marginTop:6}}>
                  {c.steps.map((s,si)=><li key={si}>{s}</li>)}
                </ul>
                <p><b>Expected:</b> {c.expected}</p>
              </div>
            ))}
            <div style={{textAlign:"center", marginTop:10}}>
              <button onClick={copyMarkdown}>📋 Copy as Markdown</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const input = {
  padding:"12px 14px", borderRadius:12, border:"none",
  background:"rgba(255,255,255,0.9)", color:"#333", width:"100%"
};
