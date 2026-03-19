import { useState, useMemo, useEffect } from "react";

// ═══════════════════════════════════════════════════════
//  CONSTANTS & HELPERS
// ═══════════════════════════════════════════════════════
const C = {
  black:"#0a0a0a", deep:"#111", panel:"#161616", card:"#1c1c1c", border:"#2a2a2a",
  gDark:"#2e2e2e", gMid:"#555", gLight:"#888", gPale:"#b0b0b0",
  white:"#f5f5f5", pure:"#fff", pass:"#6fcf6f", fail:"#cf6f6f", warn:"#cfb36f",
};

const KEYS = {
  students:  "adede_students_v2",
  classes:   "adede_classes_v2",
  passMark:  "adede_passmark_v2",
  authToken: "adede_auth_v2",
  pwHash:    "adede_pwhash",
};

const DEFAULT_CLASSES   = ["Form 1","Form 2","Form 3","Form 4"];
const DEFAULT_PASSWORD  = "adede2025";
const SESSION_HOURS     = 24;

const GC = {
  A:{bg:"rgba(111,207,111,.18)",fg:"#6fcf6f",bd:"rgba(111,207,111,.4)"},
  B:{bg:"rgba(111,150,207,.18)",fg:"#8fbcf5",bd:"rgba(111,150,207,.4)"},
  C:{bg:"rgba(207,179,111,.18)",fg:"#cfb36f",bd:"rgba(207,179,111,.4)"},
  D:{bg:"rgba(207,140,111,.18)",fg:"#cf9b6f",bd:"rgba(207,140,111,.4)"},
  F:{bg:"rgba(207,111,111,.18)",fg:"#cf6f6f",bd:"rgba(207,111,111,.4)"},
};
const BC = {
  A:"rgba(111,207,111,.65)", B:"rgba(111,150,207,.65)",
  C:"rgba(207,179,111,.65)", D:"rgba(207,140,111,.65)", F:"rgba(207,111,111,.65)",
};

const gradeOf  = s => s>=75?"A":s>=60?"B":s>=50?"C":s>=40?"D":"F";
const remarkOf = s => s>=80?"Excellent":s>=70?"Very Good":s>=60?"Good":s>=50?"Satisfactory":s>=40?"Below Average":"Needs Improvement";

function simpleHash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) { h = ((h<<5)-h)+str.charCodeAt(i); h|=0; }
  return h.toString(36);
}

function loadLS(key, fallback) {
  try { const v=localStorage.getItem(key); return v?JSON.parse(v):fallback; } catch { return fallback; }
}
function saveLS(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

// ═══════════════════════════════════════════════════════
//  SHARED STYLE OBJECTS
// ═══════════════════════════════════════════════════════
const IS = {
  background:C.card, border:`1px solid ${C.border}`, color:C.white,
  borderRadius:8, padding:"9px 14px", fontSize:".875rem",
  fontFamily:"'Outfit',sans-serif", width:"100%", outline:"none",
};
const LS = {
  fontFamily:"'DM Mono',monospace", fontSize:".62rem", letterSpacing:".1em",
  textTransform:"uppercase", color:C.gLight, display:"block", marginBottom:6,
};
const TH = {
  fontFamily:"'DM Mono',monospace", fontSize:".6rem", letterSpacing:".12em",
  textTransform:"uppercase", color:"#888", fontWeight:400, textAlign:"left",
  padding:"12px 16px", background:"#1c1c1c", borderBottom:"1px solid #2a2a2a",
};
const TD = {
  padding:"12px 16px", borderBottom:"1px solid #2a2a2a",
  color:"#b0b0b0", verticalAlign:"middle",
};

// ═══════════════════════════════════════════════════════
//  SHARED UI ATOMS
// ═══════════════════════════════════════════════════════
const GradePill = ({ score }) => {
  const g=gradeOf(score), c=GC[g];
  return (
    <span style={{
      display:"inline-flex", alignItems:"center", justifyContent:"center",
      width:28, height:28, borderRadius:"50%", fontSize:".72rem",
      fontFamily:"'DM Mono',monospace", fontWeight:600,
      background:c.bg, color:c.fg, border:`1px solid ${c.bd}`,
    }}>{g}</span>
  );
};

const StatusBadge = ({ ok }) => (
  <span style={{
    padding:"2px 10px", borderRadius:20, fontSize:".68rem",
    fontFamily:"'DM Mono',monospace", fontWeight:500,
    background:ok?"rgba(111,207,111,.12)":"rgba(207,111,111,.12)",
    color:ok?C.pass:C.fail,
    border:`1px solid ${ok?"rgba(111,207,111,.3)":"rgba(207,111,111,.3)"}`,
  }}>{ok?"Pass":"Fail"}</span>
);

const ScoreBar = ({ score }) => {
  const col = score>=70?C.pass:score>=50?C.warn:C.fail;
  return (
    <div style={{display:"flex",alignItems:"center",gap:10}}>
      <div style={{flex:1,height:5,borderRadius:3,background:C.gDark,overflow:"hidden"}}>
        <div style={{height:"100%",width:`${score}%`,background:col,borderRadius:3,transition:"width .5s"}}/>
      </div>
      <span style={{fontFamily:"'DM Mono',monospace",fontSize:".76rem",minWidth:30,textAlign:"right",color:C.gPale}}>{score}</span>
    </div>
  );
};

const Panel = ({ children, style }) => (
  <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:12,padding:24,...style}}>
    {children}
  </div>
);

const SecTitle = ({ children }) => (
  <span style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.1rem",color:C.pure}}>
    {children}
  </span>
);

const Empty = ({ icon, msg }) => (
  <div style={{textAlign:"center",padding:"48px 24px",color:C.gMid}}>
    <i className={`bi ${icon}`} style={{fontSize:"2.5rem",display:"block",marginBottom:12}}/>
    <p style={{fontSize:".875rem"}}>{msg}</p>
  </div>
);

const Btn = ({ children, onClick, variant="white", style={} }) => {
  const base = {
    borderRadius:8, padding:"9px 20px", fontFamily:"'Outfit',sans-serif",
    fontSize:".83rem", fontWeight:700, cursor:"pointer", border:"none",
    display:"inline-flex", alignItems:"center", gap:6, transition:"opacity .15s",
    ...style,
  };
  const variants = {
    white:  {background:C.white,  color:C.black},
    ghost:  {background:"transparent", color:C.gPale,  border:`1px solid ${C.border}`},
    danger: {background:"transparent", color:C.fail,   border:"1px solid rgba(207,111,111,.3)"},
  };
  return (
    <button onClick={onClick} style={{...base,...variants[variant]}}
      onMouseEnter={e=>e.currentTarget.style.opacity=".85"}
      onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
      {children}
    </button>
  );
};

// ═══════════════════════════════════════════════════════
//  PRINT HELPERS
// ═══════════════════════════════════════════════════════
function printStudent(student, pm) {
  const g = gradeOf(student.score);
  const html = `<!DOCTYPE html><html><head><title>Report - ${student.name}</title>
  <style>
    body{font-family:'Segoe UI',sans-serif;background:#fff;color:#111;padding:40px;max-width:700px;margin:0 auto;}
    .header{border-bottom:2px solid #111;padding-bottom:16px;margin-bottom:24px;}
    .school{font-size:1.4rem;font-weight:700;letter-spacing:.05em;}
    .sub{font-size:.8rem;color:#555;margin-top:4px;text-transform:uppercase;letter-spacing:.1em;}
    .section-title{font-size:1rem;font-weight:600;margin:20px 0 12px;text-transform:uppercase;letter-spacing:.08em;border-left:4px solid #111;padding-left:10px;}
    .info-row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #eee;}
    .info-row label{color:#555;font-size:.85rem;}
    .info-row value{font-weight:600;font-size:.9rem;}
    .results-row{display:flex;align-items:center;gap:40px;padding:20px 0;}
    .res-box{text-align:center;}
    .res-label{font-size:.65rem;text-transform:uppercase;letter-spacing:.1em;color:#555;margin-bottom:4px;}
    .score-big{font-size:2.8rem;font-weight:700;}
    .grade-circle{width:64px;height:64px;border-radius:50%;border:2px solid #111;display:inline-flex;align-items:center;justify-content:center;font-size:1.6rem;font-weight:700;}
    .status-pill{display:inline-block;padding:6px 22px;border-radius:20px;font-weight:600;font-size:.9rem;}
    .status-pass{background:#d4edda;color:#155724;}
    .status-fail{background:#f8d7da;color:#721c24;}
    .remark-box{background:#f8f9fa;border:1px solid #dee2e6;border-radius:8px;padding:16px;margin-top:16px;font-size:.9rem;color:#333;line-height:1.6;}
    .footer{margin-top:40px;border-top:1px solid #ccc;padding-top:14px;font-size:.72rem;color:#888;display:flex;justify-content:space-between;}
    @media print{body{padding:20px;}}
  </style></head><body>
  <div class="header">
    <div class="school">MR. ADEDE — ENGLISH DEPARTMENT</div>
    <div class="sub">Student Individual Results Report · 2024–2025</div>
  </div>
  <div class="section-title">Student Information</div>
  <div class="info-row"><label>Full Name</label><value>${student.name}</value></div>
  <div class="info-row"><label>Admission Number</label><value>${student.adm}</value></div>
  <div class="info-row"><label>Class / Stream</label><value>${student.cls}</value></div>
  <div class="info-row"><label>Subject</label><value>English Language</value></div>
  <div class="section-title">Examination Results</div>
  <div class="results-row">
    <div class="res-box">
      <div class="res-label">Score</div>
      <div class="score-big">${student.score}%</div>
    </div>
    <div class="res-box">
      <div class="res-label">Grade</div>
      <div class="grade-circle">${g}</div>
    </div>
    <div class="res-box">
      <div class="res-label">Status</div>
      <div class="status-pill ${student.score>=pm?"status-pass":"status-fail"}">${student.score>=pm?"PASS":"FAIL"}</div>
    </div>
  </div>
  <div class="remark-box"><strong>Teacher's Remark:</strong> ${student.remark||remarkOf(student.score)}</div>
  <div class="footer">
    <span>Generated: ${new Date().toLocaleDateString("en-KE",{year:"numeric",month:"long",day:"numeric"})}</span>
    <span>Mr. Adede · English Language · 2024–2025</span>
  </div>
  </body></html>`;
  const w = window.open("","_blank","width=800,height=650");
  w.document.write(html); w.document.close(); w.focus();
  setTimeout(() => w.print(), 450);
}

function printClass(students, className, pm) {
  const sorted  = [...students].sort((a,b) => b.score - a.score);
  const avg     = sorted.length ? Math.round(sorted.reduce((a,s)=>a+s.score,0)/sorted.length) : 0;
  const passing = sorted.filter(s => s.score >= pm);
  const pr      = sorted.length ? Math.round(passing.length/sorted.length*100) : 0;
  const rows    = sorted.map((s,i) => `
    <tr>
      <td>${i+1}</td>
      <td>${s.name}</td>
      <td>${s.adm}</td>
      <td style="text-align:center;font-weight:700;">${s.score}%</td>
      <td style="text-align:center;font-weight:700;">${gradeOf(s.score)}</td>
      <td style="text-align:center;">
        <span style="padding:2px 10px;border-radius:12px;font-size:.78rem;
          background:${s.score>=pm?"#d4edda":"#f8d7da"};
          color:${s.score>=pm?"#155724":"#721c24"};">
          ${s.score>=pm?"Pass":"Fail"}
        </span>
      </td>
      <td>${s.remark||remarkOf(s.score)}</td>
    </tr>`).join("");

  const html = `<!DOCTYPE html><html><head><title>Class Report - ${className}</title>
  <style>
    body{font-family:'Segoe UI',sans-serif;background:#fff;color:#111;padding:32px;margin:0;}
    .header{border-bottom:2px solid #111;padding-bottom:16px;margin-bottom:20px;}
    .school{font-size:1.4rem;font-weight:700;letter-spacing:.05em;}
    .sub{font-size:.8rem;color:#555;margin-top:4px;text-transform:uppercase;letter-spacing:.1em;}
    .stats{display:flex;gap:20px;margin-bottom:24px;flex-wrap:wrap;}
    .stat{background:#f8f9fa;border:1px solid #dee2e6;border-radius:8px;padding:12px 22px;text-align:center;}
    .stat-v{font-size:1.5rem;font-weight:700;}
    .stat-l{font-size:.65rem;text-transform:uppercase;letter-spacing:.1em;color:#555;margin-top:2px;}
    table{width:100%;border-collapse:collapse;font-size:.85rem;}
    th{background:#111;color:#fff;padding:10px 12px;text-align:left;font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;}
    td{padding:9px 12px;border-bottom:1px solid #eee;}
    tr:nth-child(even) td{background:#f9f9f9;}
    .footer{margin-top:32px;border-top:1px solid #ccc;padding-top:14px;font-size:.72rem;color:#888;display:flex;justify-content:space-between;}
    @media print{body{padding:16px;}}
  </style></head><body>
  <div class="header">
    <div class="school">MR. ADEDE — ENGLISH DEPARTMENT</div>
    <div class="sub">Class Results Report · ${className} · 2024–2025</div>
  </div>
  <div class="stats">
    <div class="stat"><div class="stat-v">${sorted.length}</div><div class="stat-l">Total Students</div></div>
    <div class="stat"><div class="stat-v">${avg}%</div><div class="stat-l">Class Average</div></div>
    <div class="stat"><div class="stat-v">${pr}%</div><div class="stat-l">Pass Rate</div></div>
    <div class="stat"><div class="stat-v">${passing.length}</div><div class="stat-l">Passing</div></div>
    <div class="stat"><div class="stat-v">${sorted.length-passing.length}</div><div class="stat-l">Failing</div></div>
  </div>
  <table>
    <thead>
      <tr><th>#</th><th>Name</th><th>Adm No.</th><th>Score</th><th>Grade</th><th>Status</th><th>Remark</th></tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="footer">
    <span>Generated: ${new Date().toLocaleDateString("en-KE",{year:"numeric",month:"long",day:"numeric"})}</span>
    <span>Mr. Adede · English Language · Pass Mark: ${pm}%</span>
  </div>
  </body></html>`;
  const w = window.open("","_blank","width=900,height=700");
  w.document.write(html); w.document.close(); w.focus();
  setTimeout(() => w.print(), 450);
}

// ═══════════════════════════════════════════════════════
//  LOGIN SCREEN
// ═══════════════════════════════════════════════════════
function LoginScreen({ onLogin }) {
  const [pw,   setPw]   = useState("");
  const [err,  setErr]  = useState("");
  const [show, setShow] = useState(false);

  const attempt = () => {
    const stored = loadLS(KEYS.pwHash, simpleHash(DEFAULT_PASSWORD));
    if (simpleHash(pw) === stored) {
      saveLS(KEYS.authToken, Date.now());
      onLogin();
    } else {
      setErr("Incorrect password. Please try again.");
      setPw("");
    }
  };

  return (
    <div style={{minHeight:"100vh",background:C.black,display:"flex",alignItems:"center",justifyContent:"center",padding:24,fontFamily:"'Outfit',sans-serif"}}>
      <div style={{width:"100%",maxWidth:420}}>

        {/* Logo / Brand */}
        <div style={{textAlign:"center",marginBottom:40}}>
          <div style={{width:68,height:68,borderRadius:18,background:C.panel,border:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px",fontSize:"1.8rem"}}>
            📊
          </div>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"2rem",color:C.pure,lineHeight:1.2}}>
            Adede Analyser
          </div>
          <div style={{fontFamily:"'DM Mono',monospace",fontSize:".63rem",color:C.gLight,letterSpacing:".14em",textTransform:"uppercase",marginTop:10}}>
            English Dept · Mr. Adede · 2024–2025
          </div>
        </div>

        {/* Login Card */}
        <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:16,padding:32}}>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.15rem",color:C.pure,marginBottom:6}}>
            Welcome back
          </div>
          <div style={{fontSize:".82rem",color:C.gPale,marginBottom:26}}>
            Enter your password to access the dashboard.
          </div>

          <label style={LS}>Password</label>
          <div style={{position:"relative",marginBottom:6}}>
            <input
              type={show ? "text" : "password"}
              value={pw}
              onChange={e => { setPw(e.target.value); setErr(""); }}
              onKeyDown={e => e.key === "Enter" && attempt()}
              placeholder="Enter your password"
              autoFocus
              style={{...IS, paddingRight:44}}
            />
            <button
              onClick={() => setShow(s=>!s)}
              style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"transparent",border:"none",color:C.gMid,cursor:"pointer",fontSize:".9rem",padding:4}}>
              <i className={`bi bi-eye${show?"-slash":""}`}/>
            </button>
          </div>

          {err && (
            <div style={{color:C.fail,fontSize:".78rem",fontFamily:"'DM Mono',monospace",marginBottom:14,marginTop:4}}>
              {err}
            </div>
          )}

          <button
            onClick={attempt}
            style={{width:"100%",background:C.white,color:C.black,border:"none",borderRadius:8,padding:11,fontFamily:"'Outfit',sans-serif",fontSize:".92rem",fontWeight:700,cursor:"pointer",marginTop:err?0:14}}>
            Sign In →
          </button>

          {/* Default password hint */}
          <div style={{marginTop:22,padding:"14px 16px",background:C.card,borderRadius:8,border:`1px solid ${C.border}`}}>
            <div style={{fontFamily:"'DM Mono',monospace",fontSize:".58rem",color:C.gLight,textTransform:"uppercase",letterSpacing:".1em",marginBottom:5}}>
              Default Password
            </div>
            <div style={{fontFamily:"'DM Mono',monospace",fontSize:".85rem",color:C.gPale,letterSpacing:".05em"}}>
              adede2025
            </div>
            <div style={{fontSize:".73rem",color:C.gMid,marginTop:5}}>
              Change this in Settings after signing in.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
//  ADD / EDIT STUDENT MODAL
// ═══════════════════════════════════════════════════════
function StudentModal({ onSave, onClose, classNames, initial = null }) {
  const editing = !!initial;
  const [f, setF] = useState(
    initial
      ? { name:initial.name, adm:initial.adm, cls:initial.cls, score:String(initial.score), remark:initial.remark||"" }
      : { name:"", adm:"", cls:classNames[0], score:"", remark:"" }
  );
  const [err, setErr] = useState("");
  const set = (k,v) => setF(p => ({...p,[k]:v}));

  const go = () => {
    if (!f.name.trim()) { setErr("Please enter a student name."); return; }
    const sc = parseInt(f.score);
    if (isNaN(sc)||sc<0||sc>100) { setErr("Score must be between 0 and 100."); return; }
    onSave({ ...f, score:sc, remark:f.remark.trim()||remarkOf(sc) });
  };

  return (
    <div
      onClick={e => e.target===e.currentTarget && onClose()}
      style={{position:"fixed",inset:0,background:"rgba(0,0,0,.82)",zIndex:999,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(4px)"}}>
      <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:16,padding:32,width:"100%",maxWidth:480,animation:"fadeUp .2s ease"}}>

        <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.3rem",color:C.pure,marginBottom:24}}>
          {editing ? "Edit Student" : "Add Student Result"}
        </div>

        <div className="row g-3">
          <div className="col-12">
            <label style={LS}>Full Name</label>
            <input style={IS} value={f.name} placeholder="e.g. Jane Wanjiku" onChange={e=>set("name",e.target.value)}/>
          </div>
          <div className="col-6">
            <label style={LS}>Admission No.</label>
            <input style={IS} value={f.adm} placeholder="e.g. ADM001" onChange={e=>set("adm",e.target.value)}/>
          </div>
          <div className="col-6">
            <label style={LS}>Class</label>
            <select style={IS} value={f.cls} onChange={e=>set("cls",e.target.value)}>
              {classNames.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-12">
            <label style={LS}>English Score (0 – 100)</label>
            <input style={IS} type="number" value={f.score} placeholder="e.g. 78" min="0" max="100" onChange={e=>set("score",e.target.value)}/>
          </div>
          <div className="col-12">
            <label style={LS}>Remarks (optional)</label>
            <input style={IS} value={f.remark} placeholder="e.g. Excellent comprehension skills" onChange={e=>set("remark",e.target.value)}/>
          </div>
        </div>

        {err && <div style={{color:C.fail,fontSize:".8rem",marginTop:10,fontFamily:"'DM Mono',monospace"}}>{err}</div>}

        <div className="d-flex gap-2 mt-4 justify-content-end">
          <Btn variant="ghost" onClick={onClose} style={{padding:"8px 18px",fontSize:".8rem",fontWeight:400}}>Cancel</Btn>
          <Btn onClick={go}>{editing ? "Save Changes" : "Save Student"}</Btn>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
//  DASHBOARD PAGE
// ═══════════════════════════════════════════════════════
function Dashboard({ students, pm, onViewAll }) {
  const total   = students.length;
  const avg     = total ? Math.round(students.reduce((a,s)=>a+s.score,0)/total) : null;
  const passing = students.filter(s => s.score >= pm);
  const top     = total ? [...students].sort((a,b)=>b.score-a.score)[0] : null;
  const pr      = total ? Math.round(passing.length/total*100) : 0;

  const gc = useMemo(() => {
    const c = {A:0,B:0,C:0,D:0,F:0};
    students.forEach(s => c[gradeOf(s.score)]++);
    return c;
  }, [students]);
  const mx     = Math.max(...Object.values(gc), 1);
  const top3   = useMemo(() => [...students].sort((a,b)=>b.score-a.score).slice(0,3), [students]);
  const recent = useMemo(() => [...students].reverse().slice(0,8), [students]);

  const ro = 126 - (pr/100*126);
  const rc = pr>=70 ? C.pass : pr>=50 ? C.warn : C.fail;

  return (
    <div>
      {/* ── Stat Cards ── */}
      <div className="row g-3 mb-4">
        {[
          { label:"Total Students", value:total,              sub:"Across all classes" },
          { label:"Class Average",  value:avg!==null?`${avg}%`:"—", sub:"English overall" },
          { label:"Pass Rate",      value:total?`${pr}%`:"—",
            subEl:<span style={{padding:"2px 10px",borderRadius:20,fontSize:".68rem",fontFamily:"'DM Mono',monospace",background:"rgba(111,207,111,.12)",color:C.pass,border:"1px solid rgba(111,207,111,.3)"}}>{passing.length} passing</span>
          },
          { label:"Top Score",      value:top?`${top.score}%`:"—", sub:top?top.name:"—" },
        ].map(({ label, value, sub, subEl }) => (
          <div key={label} className="col-6 col-xl-3">
            <div
              style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:12,padding:"22px 24px",transition:"border-color .2s"}}
              onMouseEnter={e=>e.currentTarget.style.borderColor=C.gMid}
              onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
              <div style={{fontFamily:"'DM Mono',monospace",fontSize:".6rem",letterSpacing:".14em",textTransform:"uppercase",color:C.gLight,marginBottom:8}}>{label}</div>
              <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"2.2rem",color:C.pure,lineHeight:1}}>{value}</div>
              <div style={{fontSize:".75rem",color:C.gPale,marginTop:6}}>{subEl||sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts Row ── */}
      <div className="row g-3 mb-4">
        {/* Grade Distribution */}
        <div className="col-12 col-lg-5">
          <Panel>
            <SecTitle>Grade Distribution</SecTitle>
            <div style={{display:"flex",alignItems:"flex-end",gap:12,height:140,marginTop:20}}>
              {total === 0
                ? <Empty icon="bi-bar-chart" msg="No data yet"/>
                : ["A","B","C","D","F"].map(g => (
                  <div key={g} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:6,height:"100%",justifyContent:"flex-end"}}>
                    <span style={{fontFamily:"'DM Mono',monospace",fontSize:".7rem",color:C.gPale}}>{gc[g]}</span>
                    <div style={{width:"100%",borderRadius:"4px 4px 0 0",background:BC[g],height:`${Math.round(gc[g]/mx*110)+4}px`,minHeight:4,transition:"height .4s"}}/>
                    <span style={{fontFamily:"'DM Mono',monospace",fontSize:".65rem",color:C.gLight}}>{g}</span>
                  </div>
                ))
              }
            </div>
          </Panel>
        </div>

        {/* Pass/Fail Ring */}
        <div className="col-12 col-lg-3">
          <Panel style={{display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",minHeight:180}}>
            <SecTitle>Pass / Fail</SecTitle>
            <div style={{marginTop:16,display:"flex",flexDirection:"column",alignItems:"center",gap:10}}>
              <svg width="100" height="100" viewBox="0 0 44 44">
                <circle fill="none" strokeWidth="5" strokeLinecap="round" stroke={C.gDark} cx="22" cy="22" r="20"/>
                <circle fill="none" strokeWidth="5" strokeLinecap="round" stroke={rc}
                  cx="22" cy="22" r="20" strokeDasharray="126" strokeDashoffset={ro}
                  transform="rotate(-90 22 22)" style={{transition:"stroke-dashoffset .8s ease,stroke .4s"}}/>
              </svg>
              <div style={{fontFamily:"'DM Mono',monospace",fontSize:".72rem",color:C.gLight,textAlign:"center"}}>
                {total
                  ? <><b style={{fontSize:"1.1rem",color:C.pure}}>{pr}%</b><br/>pass rate</>
                  : <>Add students<br/>to see rate</>
                }
              </div>
            </div>
          </Panel>
        </div>

        {/* Top Performers */}
        <div className="col-12 col-lg-4">
          <Panel style={{minHeight:180}}>
            <SecTitle>Top Performers</SecTitle>
            <div style={{marginTop:16}}>
              {top3.length === 0
                ? <Empty icon="bi-trophy" msg="No students yet"/>
                : top3.map((s,i) => (
                  <div key={s.id} style={{display:"flex",alignItems:"center",gap:12,padding:"9px 0",borderBottom:`1px solid ${C.border}`}}>
                    <span style={{fontFamily:"'DM Mono',monospace",fontSize:".68rem",color:C.gMid,width:16}}>{i+1}</span>
                    <span style={{flex:1,fontSize:".84rem",fontWeight:500,color:C.white}}>{s.name}</span>
                    <GradePill score={s.score}/>
                    <span style={{fontFamily:"'DM Mono',monospace",fontSize:".76rem",color:C.gPale}}>{s.score}%</span>
                  </div>
                ))
              }
            </div>
          </Panel>
        </div>
      </div>

      {/* ── Recent Results ── */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <SecTitle>Recent Results</SecTitle>
        <Btn variant="ghost" onClick={onViewAll} style={{padding:"7px 16px",fontSize:".8rem",fontWeight:400}}>
          View All →
        </Btn>
      </div>
      <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:12,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:".86rem"}}>
          <thead>
            <tr>{["#","Student","Class","Score","Grade","Status"].map(h=><th key={h} style={TH}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {recent.length === 0
              ? <tr><td colSpan={6}><Empty icon="bi-inbox" msg="No results yet. Use the Add Student button to get started."/></td></tr>
              : recent.map((s,i) => (
                <tr key={s.id}
                  onMouseEnter={e=>Array.from(e.currentTarget.cells).forEach(c=>c.style.background=C.card)}
                  onMouseLeave={e=>Array.from(e.currentTarget.cells).forEach(c=>c.style.background="")}>
                  <td style={{...TD,fontFamily:"'DM Mono',monospace",fontSize:".68rem",color:C.gMid}}>{i+1}</td>
                  <td style={{...TD,color:C.white,fontWeight:500}}>{s.name}</td>
                  <td style={{...TD,fontFamily:"'DM Mono',monospace",fontSize:".72rem"}}>{s.cls}</td>
                  <td style={{...TD,fontFamily:"'DM Mono',monospace"}}>{s.score}%</td>
                  <td style={TD}><GradePill score={s.score}/></td>
                  <td style={TD}><StatusBadge ok={s.score>=pm}/></td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
//  STUDENTS PAGE
// ═══════════════════════════════════════════════════════
function Students({ students, onDelete, onAdd, onEdit, pm, classNames }) {
  const [cur, setCur] = useState("all");
  const [q,   setQ]   = useState("");

  const filtered = useMemo(() =>
    students.filter(s =>
      (cur==="all" || s.cls===cur) &&
      (s.name.toLowerCase().includes(q.toLowerCase()) ||
       s.adm.toLowerCase().includes(q.toLowerCase()))
    ), [students, cur, q]
  );

  return (
    <div>
      {/* Toolbar */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        {/* Class filter tabs */}
        <div style={{display:"flex",gap:4,background:C.panel,border:`1px solid ${C.border}`,borderRadius:10,padding:4,flexWrap:"wrap"}}>
          {["all",...classNames].map(c => (
            <button key={c} onClick={() => setCur(c)}
              style={{padding:"7px 14px",borderRadius:7,fontFamily:"'Outfit',sans-serif",fontSize:".8rem",cursor:"pointer",fontWeight:cur===c?600:400,border:cur===c?`1px solid ${C.border}`:"1px solid transparent",background:cur===c?C.card:"transparent",color:cur===c?C.pure:C.gPale}}>
              {c==="all" ? "All" : c}
            </button>
          ))}
        </div>
        <Btn onClick={onAdd}><i className="bi bi-plus"/> Add Student</Btn>
      </div>

      {/* Search */}
      <div style={{position:"relative",marginBottom:16}}>
        <i className="bi bi-search" style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:C.gMid,fontSize:".9rem",pointerEvents:"none"}}/>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search by name or admission number…" style={{...IS,paddingLeft:36}}/>
      </div>

      {/* Table */}
      <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:12,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:".86rem"}}>
          <thead>
            <tr>{["#","Name","Adm No.","Class","Score / 100","Grade","Status","Actions"].map(h=><th key={h} style={TH}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {filtered.length === 0
              ? <tr><td colSpan={8}><Empty icon="bi-person-plus" msg='Click "Add Student" to get started.'/></td></tr>
              : filtered.map((s,i) => (
                <tr key={s.id}
                  onMouseEnter={e=>Array.from(e.currentTarget.cells).forEach(c=>c.style.background=C.card)}
                  onMouseLeave={e=>Array.from(e.currentTarget.cells).forEach(c=>c.style.background="")}>
                  <td style={{...TD,fontFamily:"'DM Mono',monospace",fontSize:".68rem",color:C.gMid}}>{i+1}</td>
                  <td style={{...TD,color:C.white,fontWeight:500}}>{s.name}</td>
                  <td style={{...TD,fontFamily:"'DM Mono',monospace",fontSize:".72rem"}}>{s.adm}</td>
                  <td style={{...TD,fontFamily:"'DM Mono',monospace",fontSize:".72rem"}}>{s.cls}</td>
                  <td style={{...TD,minWidth:160}}><ScoreBar score={s.score}/></td>
                  <td style={TD}><GradePill score={s.score}/></td>
                  <td style={TD}><StatusBadge ok={s.score>=pm}/></td>
                  <td style={{...TD,whiteSpace:"nowrap"}}>
                    {/* Edit */}
                    <button onClick={() => onEdit(s)} title="Edit student"
                      style={{background:"transparent",color:C.gPale,border:`1px solid ${C.border}`,borderRadius:6,padding:"4px 9px",fontSize:".72rem",cursor:"pointer",marginRight:5}}>
                      <i className="bi bi-pencil"/>
                    </button>
                    {/* Print */}
                    <button onClick={() => printStudent(s, pm)} title="Print student report"
                      style={{background:"transparent",color:C.gPale,border:`1px solid ${C.border}`,borderRadius:6,padding:"4px 9px",fontSize:".72rem",cursor:"pointer",marginRight:5}}>
                      <i className="bi bi-printer"/>
                    </button>
                    {/* Delete */}
                    <button onClick={() => onDelete(s.id)} title="Delete student"
                      style={{background:"transparent",color:C.fail,border:"1px solid rgba(207,111,111,.3)",borderRadius:6,padding:"4px 9px",fontSize:".72rem",cursor:"pointer"}}>
                      <i className="bi bi-trash"/>
                    </button>
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
//  RESULTS PAGE
// ═══════════════════════════════════════════════════════
function Results({ students, pm, onAdd, classNames }) {
  const [flt, setFlt] = useState("all");

  const rows = useMemo(() => {
    const f = flt==="all" ? [...students] : students.filter(s=>s.cls===flt);
    return f.sort((a,b) => b.score-a.score);
  }, [students, flt]);

  const avg = rows.length ? Math.round(rows.reduce((a,s)=>a+s.score,0)/rows.length) : null;
  const low = rows.length ? Math.min(...rows.map(s=>s.score)) : null;

  return (
    <div>
      {/* Toolbar */}
      <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
        <div>
          <div style={LS}>Filter by Class</div>
          <select value={flt} onChange={e=>setFlt(e.target.value)}
            style={{background:C.card,border:`1px solid ${C.border}`,color:C.white,borderRadius:8,padding:"9px 14px",fontSize:".875rem",fontFamily:"'Outfit',sans-serif",outline:"none",width:200}}>
            <option value="all">All Classes</option>
            {classNames.map(c=><option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="d-flex gap-2 flex-wrap">
          {flt!=="all" && rows.length>0 && (
            <Btn variant="ghost" onClick={() => printClass(rows,flt,pm)} style={{padding:"8px 16px",fontSize:".8rem",fontWeight:400}}>
              <i className="bi bi-printer"/> Print Class Report
            </Btn>
          )}
          <Btn onClick={onAdd}><i className="bi bi-plus"/> Add Result</Btn>
        </div>
      </div>

      {/* Mini Stats */}
      <div className="row g-3 mb-4">
        {[
          {l:"Students",    v:rows.length},
          {l:"Average Score",v:avg!==null?`${avg}%`:"—"},
          {l:"Lowest Score", v:low!==null?`${low}%`:"—"},
        ].map(({l,v}) => (
          <div key={l} className="col-4">
            <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:12,padding:"18px 20px"}}>
              <div style={{fontFamily:"'DM Mono',monospace",fontSize:".6rem",letterSpacing:".14em",textTransform:"uppercase",color:C.gLight,marginBottom:6}}>{l}</div>
              <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"2rem",color:C.pure}}>{v}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Ranked Table */}
      <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:12,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:".86rem"}}>
          <thead>
            <tr>{["Rank","Student","Class","Score","Progress","Grade","Remark"].map(h=><th key={h} style={TH}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.length === 0
              ? <tr><td colSpan={7}><Empty icon="bi-bar-chart-line" msg="No results to display."/></td></tr>
              : rows.map((s,i) => (
                <tr key={s.id}
                  onMouseEnter={e=>Array.from(e.currentTarget.cells).forEach(c=>c.style.background=C.card)}
                  onMouseLeave={e=>Array.from(e.currentTarget.cells).forEach(c=>c.style.background="")}>
                  <td style={{...TD,fontFamily:"'DM Mono',monospace",fontSize:".68rem",color:C.gMid}}>{i+1}</td>
                  <td style={{...TD,color:C.white,fontWeight:500}}>{s.name}</td>
                  <td style={{...TD,fontFamily:"'DM Mono',monospace",fontSize:".72rem"}}>{s.cls}</td>
                  <td style={{...TD,fontFamily:"'DM Mono',monospace",fontWeight:600}}>{s.score}%</td>
                  <td style={{...TD,minWidth:150}}><ScoreBar score={s.score}/></td>
                  <td style={TD}><GradePill score={s.score}/></td>
                  <td style={{...TD,fontSize:".78rem"}}>{s.remark}</td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
//  CLASSES PAGE
// ═══════════════════════════════════════════════════════
function Classes({ students, pm, classNames }) {
  const sets = useMemo(() =>
    classNames
      .map(c => ({ name:c, stu:students.filter(s=>s.cls===c) }))
      .filter(c => c.stu.length > 0),
    [students, pm, classNames]
  );

  if (!sets.length) return <Empty icon="bi-collection" msg="No class data yet. Add students to populate classes."/>;

  return (
    <div className="row g-3">
      {sets.map(({ name, stu }) => {
        const avg = Math.round(stu.reduce((a,s)=>a+s.score,0)/stu.length);
        const ps  = stu.filter(s=>s.score>=pm).length;
        const top = stu.reduce((a,b) => b.score>a.score?b:a);
        const pr  = Math.round(ps/stu.length*100);
        return (
          <div key={name} className="col-md-6">
            <Panel>
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.2rem",color:C.pure}}>{name}</div>
                  <div style={{fontFamily:"'DM Mono',monospace",fontSize:".63rem",color:C.gLight,marginTop:4}}>{stu.length} students · English</div>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <span style={{padding:"2px 10px",borderRadius:20,fontSize:".68rem",fontFamily:"'DM Mono',monospace",background:"rgba(111,207,111,.12)",color:C.pass,border:"1px solid rgba(111,207,111,.3)"}}>{pr}% pass</span>
                  <button onClick={() => printClass(stu,name,pm)} title="Print class report"
                    style={{background:"transparent",color:C.gPale,border:`1px solid ${C.border}`,borderRadius:6,padding:"4px 9px",fontSize:".72rem",cursor:"pointer"}}>
                    <i className="bi bi-printer"/>
                  </button>
                </div>
              </div>
              <div className="row g-2">
                {[
                  {l:"Avg Score", v:`${avg}%`,  col:C.pure},
                  {l:"Passing",   v:ps,          col:C.pass},
                  {l:"Pass Rate", v:`${pr}%`,    col:pr>=70?C.pass:pr>=50?C.warn:C.fail},
                ].map(({l,v,col}) => (
                  <div key={l} className="col-4">
                    <div style={{fontFamily:"'DM Mono',monospace",fontSize:".58rem",textTransform:"uppercase",letterSpacing:".1em",color:C.gLight}}>{l}</div>
                    <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.5rem",color:col}}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{marginTop:14,paddingTop:12,borderTop:`1px solid ${C.border}`,fontSize:".8rem",color:C.gPale}}>
                Top: <span style={{color:C.white,fontWeight:500}}>{top.name}</span>
                <span style={{float:"right",fontFamily:"'DM Mono',monospace"}}>{top.score}%</span>
              </div>
            </Panel>
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════
//  REPORTS PAGE
// ═══════════════════════════════════════════════════════
function Reports({ students, pm, classNames }) {
  const [cls,     setCls]     = useState("all");
  const [srt,     setSrt]     = useState("score");
  const [preview, setPreview] = useState(null);

  const gen = () => {
    let d = cls==="all" ? [...students] : students.filter(s=>s.cls===cls);
    if (srt==="score") d.sort((a,b)=>b.score-a.score);
    else               d.sort((a,b)=>a.name.localeCompare(b.name));
    setPreview(d);
  };

  return (
    <div>
      <Panel style={{marginBottom:24}}>
        <SecTitle>Generate Report</SecTitle>
        <p style={{fontSize:".875rem",color:C.gPale,margin:"12px 0 20px"}}>
          Export a class or full summary report for printing.
        </p>
        <div className="row g-3 mb-4">
          <div className="col-md-6">
            <div style={LS}>Class</div>
            <select value={cls} onChange={e=>setCls(e.target.value)} style={IS}>
              <option value="all">All Classes</option>
              {classNames.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-md-6">
            <div style={LS}>Sort By</div>
            <select value={srt} onChange={e=>setSrt(e.target.value)} style={IS}>
              <option value="score">Score (High → Low)</option>
              <option value="name">Name (A – Z)</option>
            </select>
          </div>
        </div>
        <div className="d-flex gap-3">
          <Btn onClick={gen}><i className="bi bi-eye"/> Preview</Btn>
          {preview && preview.length>0 && (
            <Btn variant="ghost" onClick={() => printClass(preview, cls==="all"?"All Classes":cls, pm)} style={{fontSize:".8rem",fontWeight:400}}>
              <i className="bi bi-printer"/> Print Report
            </Btn>
          )}
        </div>
      </Panel>

      {preview && preview.length===0 && (
        <Empty icon="bi-exclamation-circle" msg="No data found for the selected class."/>
      )}

      {preview && preview.length>0 && (
        <Panel style={{border:`1px solid ${C.gMid}`}}>
          <div className="d-flex justify-content-between align-items-start mb-4 flex-wrap gap-2">
            <div>
              <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.4rem",color:C.pure}}>English Results Report</div>
              <div style={{fontFamily:"'DM Mono',monospace",fontSize:".63rem",color:C.gLight,marginTop:4,textTransform:"uppercase",letterSpacing:".1em"}}>
                Mr. Adede · {cls==="all"?"All Classes":cls} · 2024–2025
              </div>
            </div>
            <div style={{textAlign:"right",fontSize:".75rem",color:C.gLight}}>
              <div>Generated: {new Date().toLocaleDateString("en-KE")}</div>
              <div>Total: {preview.length} · Pass Rate: {Math.round(preview.filter(s=>s.score>=pm).length/preview.length*100)}%</div>
            </div>
          </div>
          <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden"}}>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead>
                <tr>{["#","Name","Adm No.","Class","Score","Grade","Status","Remark"].map(h=><th key={h} style={TH}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {preview.map((s,i) => (
                  <tr key={s.id}>
                    <td style={{...TD,fontFamily:"'DM Mono',monospace",color:C.gMid}}>{i+1}</td>
                    <td style={{...TD,color:C.white,fontWeight:500}}>{s.name}</td>
                    <td style={{...TD,fontFamily:"'DM Mono',monospace"}}>{s.adm}</td>
                    <td style={{...TD,fontFamily:"'DM Mono',monospace"}}>{s.cls}</td>
                    <td style={{...TD,fontFamily:"'DM Mono',monospace",fontWeight:600}}>{s.score}%</td>
                    <td style={TD}><GradePill score={s.score}/></td>
                    <td style={TD}><StatusBadge ok={s.score>=pm}/></td>
                    <td style={{...TD,fontSize:".78rem"}}>{s.remark}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════
//  SETTINGS PAGE
// ═══════════════════════════════════════════════════════
function Settings({ pm, setPm, students, setStudents, classNames, setClassNames, onLogout }) {
  const [editing, setEditing] = useState(false);
  const [draft,   setDraft]   = useState([...classNames]);

  const [pwOpen,  setPwOpen]  = useState(false);
  const [oldPw,   setOldPw]   = useState("");
  const [newPw,   setNewPw]   = useState("");
  const [confPw,  setConfPw]  = useState("");
  const [pwMsg,   setPwMsg]   = useState({ text:"", ok:false });

  const saveClasses = () => {
    const clean = draft.map(s=>s.trim()).filter(Boolean);
    if (!clean.length) { alert("You need at least one class."); return; }
    setClassNames(clean);
    setEditing(false);
  };

  const exportData = () => {
    const blob = new Blob(
      [JSON.stringify({ students, classNames, exportedAt:new Date().toISOString() }, null, 2)],
      { type:"application/json" }
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "adede_results_backup.json";
    a.click();
  };

  const clearAll = () => {
    if (window.confirm("Clear ALL student data? This cannot be undone.")) {
      setStudents([]);
    }
  };

  const changePassword = () => {
    const stored = loadLS(KEYS.pwHash, simpleHash(DEFAULT_PASSWORD));
    if (simpleHash(oldPw) !== stored) { setPwMsg({ text:"Current password is incorrect.", ok:false }); return; }
    if (newPw.length < 6)             { setPwMsg({ text:"New password must be at least 6 characters.", ok:false }); return; }
    if (newPw !== confPw)             { setPwMsg({ text:"New passwords do not match.", ok:false }); return; }
    saveLS(KEYS.pwHash, simpleHash(newPw));
    setPwMsg({ text:"✓ Password changed successfully!", ok:true });
    setOldPw(""); setNewPw(""); setConfPw("");
    setTimeout(() => setPwMsg({ text:"", ok:false }), 3000);
  };

  return (
    <div>

      {/* ── Grading ── */}
      <Panel style={{marginBottom:16}}>
        <SecTitle>Grading Scale & Settings</SecTitle>
        <p style={{fontSize:".84rem",color:C.gPale,margin:"10px 0 20px"}}>
          A (75–100) &nbsp;|&nbsp; B (60–74) &nbsp;|&nbsp; C (50–59) &nbsp;|&nbsp; D (40–49) &nbsp;|&nbsp; F (0–39)
        </p>
        <div className="row g-3">
          <div className="col-md-4">
            <div style={LS}>Pass Mark (%)</div>
            <input type="number" value={pm} min="0" max="100"
              onChange={e=>setPm(parseInt(e.target.value)||50)} style={IS}/>
          </div>
          <div className="col-md-4">
            <div style={LS}>Subject</div>
            <input value="English Language" readOnly style={{...IS,background:C.gDark,color:C.gMid}}/>
          </div>
          <div className="col-md-4">
            <div style={LS}>Teacher</div>
            <input value="Mr. Adede" readOnly style={{...IS,background:C.gDark,color:C.gMid}}/>
          </div>
        </div>
      </Panel>

      {/* ── Class Names ── */}
      <Panel style={{marginBottom:16}}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <SecTitle>Class Names</SecTitle>
          {!editing
            ? <Btn variant="ghost" onClick={()=>{setDraft([...classNames]);setEditing(true);}} style={{padding:"7px 14px",fontSize:".8rem",fontWeight:400}}>
                <i className="bi bi-pencil"/> Edit Class Names
              </Btn>
            : <div className="d-flex gap-2">
                <Btn variant="ghost" onClick={()=>setEditing(false)} style={{padding:"7px 14px",fontSize:".8rem",fontWeight:400}}>Cancel</Btn>
                <Btn onClick={saveClasses} style={{padding:"7px 16px",fontSize:".8rem"}}>Save</Btn>
              </div>
          }
        </div>
        <p style={{fontSize:".82rem",color:C.gPale,marginBottom:16}}>
          Rename classes to match your school's naming convention — e.g. "Grade 9A", "Senior 1", "S.4 East".
        </p>
        {!editing ? (
          <div className="row g-2">
            {classNames.map((c,i) => (
              <div key={i} className="col-md-3">
                <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 14px",fontFamily:"'DM Mono',monospace",fontSize:".82rem",color:C.white}}>
                  <span style={{color:C.gMid,marginRight:8,fontSize:".65rem"}}>Class {i+1}</span>{c}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div>
            <div className="row g-2 mb-3">
              {draft.map((c,i) => (
                <div key={i} className="col-md-3">
                  <div style={LS}>Class {i+1}</div>
                  <div style={{display:"flex",gap:6}}>
                    <input value={c} onChange={e=>{const d=[...draft];d[i]=e.target.value;setDraft(d);}} style={{...IS,flex:1}}/>
                    {draft.length>1 && (
                      <button onClick={()=>setDraft(draft.filter((_,j)=>j!==i))}
                        style={{background:"transparent",color:C.fail,border:"1px solid rgba(207,111,111,.3)",borderRadius:6,padding:"4px 9px",cursor:"pointer",fontSize:".8rem"}}>
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <Btn variant="ghost" onClick={()=>setDraft([...draft,"New Class"])} style={{padding:"7px 14px",fontSize:".78rem",fontWeight:400}}>
              <i className="bi bi-plus"/> Add Class
            </Btn>
          </div>
        )}
      </Panel>

      {/* ── Change Password ── */}
      <Panel style={{marginBottom:16}}>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <SecTitle>Change Password</SecTitle>
          <Btn variant="ghost" onClick={()=>setPwOpen(s=>!s)} style={{padding:"7px 14px",fontSize:".8rem",fontWeight:400}}>
            <i className={`bi bi-chevron-${pwOpen?"up":"down"}`}/>
          </Btn>
        </div>
        <p style={{fontSize:".82rem",color:C.gPale,marginBottom:pwOpen?16:0}}>
          Update your login password. Minimum 6 characters.
        </p>
        {pwOpen && (
          <div className="row g-3">
            <div className="col-md-4">
              <div style={LS}>Current Password</div>
              <input type="password" value={oldPw} onChange={e=>setOldPw(e.target.value)}
                placeholder="Current password" style={IS}/>
            </div>
            <div className="col-md-4">
              <div style={LS}>New Password</div>
              <input type="password" value={newPw} onChange={e=>setNewPw(e.target.value)}
                placeholder="New password" style={IS}/>
            </div>
            <div className="col-md-4">
              <div style={LS}>Confirm New Password</div>
              <input type="password" value={confPw} onChange={e=>setConfPw(e.target.value)}
                placeholder="Confirm password" style={IS}/>
            </div>
            {pwMsg.text && (
              <div className="col-12">
                <div style={{fontSize:".8rem",fontFamily:"'DM Mono',monospace",color:pwMsg.ok?C.pass:C.fail}}>
                  {pwMsg.text}
                </div>
              </div>
            )}
            <div className="col-12">
              <Btn onClick={changePassword}><i className="bi bi-shield-lock"/> Update Password</Btn>
            </div>
          </div>
        )}
      </Panel>

      {/* ── Data Management ── */}
      <Panel style={{marginBottom:16}}>
        <SecTitle>Data Management</SecTitle>
        <p style={{fontSize:".84rem",color:C.gPale,margin:"10px 0 12px"}}>
          Your data is saved automatically in this browser's local storage every time you make a change.
        </p>
        <div style={{display:"inline-flex",alignItems:"center",gap:8,background:C.card,border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 14px",marginBottom:18}}>
          <i className="bi bi-check-circle-fill" style={{color:C.pass,fontSize:".9rem"}}/>
          <span style={{fontFamily:"'DM Mono',monospace",fontSize:".72rem",color:C.gPale}}>
            {students.length} student record{students.length!==1?"s":""} saved locally
          </span>
        </div>
        <div className="d-flex gap-3 flex-wrap">
          <Btn variant="ghost" onClick={exportData} style={{fontSize:".8rem",fontWeight:400}}>
            <i className="bi bi-download"/> Export JSON Backup
          </Btn>
          <Btn variant="danger" onClick={clearAll} style={{fontSize:".8rem",fontWeight:400}}>
            <i className="bi bi-trash"/> Clear All Data
          </Btn>
        </div>
      </Panel>

      {/* ── Sign Out ── */}
      <Panel>
        <SecTitle>Session</SecTitle>
        <p style={{fontSize:".84rem",color:C.gPale,margin:"10px 0 16px"}}>
          Sign out of the app. Your saved data will remain intact.
        </p>
        <Btn variant="ghost" onClick={onLogout} style={{fontSize:".8rem",fontWeight:400}}>
          <i className="bi bi-box-arrow-right"/> Sign Out
        </Btn>
      </Panel>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
//  ROOT APP
// ═══════════════════════════════════════════════════════
export default function App() {

  // ── Auth — check if session still valid ──
  const [authed, setAuthed] = useState(() => {
    const token = loadLS(KEYS.authToken, null);
    if (!token) return false;
    return (Date.now() - token) < SESSION_HOURS * 60 * 60 * 1000;
  });

  // ── Persistent state — loads from localStorage on first render ──
  const [students,   setStudentsState]   = useState(() => loadLS(KEYS.students,  []));
  const [classNames, setClassNamesState] = useState(() => loadLS(KEYS.classes,   DEFAULT_CLASSES));
  const [pm,         setPmState]         = useState(() => loadLS(KEYS.passMark,  50));

  // ── Wrappers that save to localStorage before updating state ──
  const setStudents = val => {
    const next = typeof val === "function" ? val(students) : val;
    saveLS(KEYS.students, next);
    setStudentsState(next);
  };
  const setClassNames = val => {
    const next = typeof val === "function" ? val(classNames) : val;
    saveLS(KEYS.classes, next);
    setClassNamesState(next);
  };
  const setPm = val => {
    saveLS(KEYS.passMark, val);
    setPmState(val);
  };

  // ── UI state ──
  const [page,    setPage]    = useState("dashboard");
  const [modal,   setModal]   = useState(false);
  const [editing, setEditing] = useState(null);
  const [toasts,  setToasts]  = useState([]);

  // ── Toast helper ──
  const toast = (msg, col=C.pass) => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, col }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id!==id)), 3000);
  };

  // ── Student CRUD ──
  const addStudent = s => {
    setStudents(p => [...p, {
      ...s,
      id:  Date.now(),
      adm: s.adm || `ADM${String(p.length+1).padStart(3,"0")}`,
    }]);
    setModal(false);
    toast(`${s.name} added successfully!`);
  };

  const saveEdit = s => {
    setStudents(p => p.map(x => x.id===editing.id ? { ...x, ...s } : x));
    setEditing(null);
    toast(`${s.name} updated.`, C.warn);
  };

  const delStudent = id => {
    if (window.confirm("Remove this student? This cannot be undone.")) {
      setStudents(p => p.filter(s => s.id!==id));
      toast("Student removed.", C.warn);
    }
  };

  const logout = () => {
    saveLS(KEYS.authToken, null);
    setAuthed(false);
  };

  // ── Navigation config ──
  const NAV = [
    { id:"dashboard", icon:"bi-grid-1x2",        label:"Dashboard" },
    { id:"students",  icon:"bi-people",           label:"Students"  },
    { id:"results",   icon:"bi-bar-chart-line",   label:"Results"   },
    { id:"classes",   icon:"bi-collection",       label:"Classes"   },
    { id:"reports",   icon:"bi-file-earmark-text",label:"Reports"   },
    { id:"settings",  icon:"bi-sliders",          label:"Settings"  },
  ];
  const TITLES = {
    dashboard:"Dashboard", students:"Students", results:"Results",
    classes:"Classes", reports:"Reports", settings:"Settings",
  };

  // ── Nav Item ──
  const NavItem = ({ id, icon, label }) => {
    const active = page === id;
    return (
      <div onClick={() => setPage(id)}
        style={{display:"flex",alignItems:"center",gap:12,padding:"10px 12px",borderRadius:8,cursor:"pointer",marginBottom:2,border:active?`1px solid ${C.border}`:"1px solid transparent",background:active?C.card:"transparent",color:active?C.pure:C.gPale,fontWeight:active?500:400,fontSize:".875rem",transition:"all .18s"}}
        onMouseEnter={e=>{if(!active){e.currentTarget.style.background=C.card;e.currentTarget.style.color=C.white;}}}
        onMouseLeave={e=>{if(!active){e.currentTarget.style.background="transparent";e.currentTarget.style.color=C.gPale;}}}>
        <i className={`bi ${icon}`} style={{fontSize:"1rem",width:18}}/>{label}
      </div>
    );
  };

  // ── Shared fonts & icons (loaded once) ──
  const headLinks = (
    <>
      <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Mono:wght@400;500&family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet"/>
      <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet"/>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        body{background:${C.black};}
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        ::-webkit-scrollbar{width:5px;}
        ::-webkit-scrollbar-track{background:${C.deep};}
        ::-webkit-scrollbar-thumb{background:${C.gDark};border-radius:3px;}
        ::-webkit-scrollbar-thumb:hover{background:#444;}
        @media print{.no-print{display:none!important;}.main-area{margin-left:0!important;}}
      `}</style>
    </>
  );

  // ── Show login screen if not authenticated ──
  if (!authed) {
    return (
      <>
        {headLinks}
        <LoginScreen onLogin={() => setAuthed(true)}/>
      </>
    );
  }

  // ── Main App ──
  return (
    <>
      {headLinks}

      <div style={{display:"flex",minHeight:"100vh",background:C.black,color:C.white,fontFamily:"'Outfit',sans-serif"}}>

        {/* ══════════════ SIDEBAR ══════════════ */}
        <div className="no-print" style={{width:260,minHeight:"100vh",background:C.deep,borderRight:`1px solid ${C.border}`,display:"flex",flexDirection:"column",position:"fixed",left:0,top:0,zIndex:100}}>

          {/* Brand */}
          <div style={{padding:"28px 24px 20px",borderBottom:`1px solid ${C.border}`}}>
            <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.3rem",color:C.pure,lineHeight:1.2}}>
              Adede<br/>Analyser
            </div>
            <div style={{fontFamily:"'DM Mono',monospace",fontSize:".63rem",color:C.gLight,letterSpacing:".12em",textTransform:"uppercase",marginTop:6}}>
              English Dept · Results
            </div>
          </div>

          {/* Nav links */}
          <nav style={{padding:"20px 12px",flex:1}}>
            <div style={{fontFamily:"'DM Mono',monospace",fontSize:".58rem",letterSpacing:".18em",textTransform:"uppercase",color:C.gMid,padding:"8px 12px 6px"}}>Main</div>
            {NAV.slice(0,4).map(n => <NavItem key={n.id} {...n}/>)}
            <div style={{fontFamily:"'DM Mono',monospace",fontSize:".58rem",letterSpacing:".18em",textTransform:"uppercase",color:C.gMid,padding:"16px 12px 6px"}}>Tools</div>
            {NAV.slice(4).map(n => <NavItem key={n.id} {...n}/>)}
          </nav>

          {/* Teacher chip */}
          <div style={{padding:"20px 24px",borderTop:`1px solid ${C.border}`}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:36,height:36,borderRadius:"50%",background:C.gDark,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'DM Serif Display',serif",fontSize:".9rem",color:C.white,border:`1px solid ${C.border}`,flexShrink:0}}>
                MA
              </div>
              <div>
                <small style={{fontFamily:"'DM Mono',monospace",fontSize:".58rem",letterSpacing:".1em",textTransform:"uppercase",color:C.gLight,display:"block"}}>English Teacher</small>
                <span style={{fontSize:".82rem",fontWeight:500,color:C.white}}>Mr. Adede</span>
              </div>
            </div>
          </div>
        </div>

        {/* ══════════════ MAIN AREA ══════════════ */}
        <div className="main-area" style={{marginLeft:260,flex:1}}>

          {/* Topbar */}
          <div className="no-print" style={{background:C.deep,borderBottom:`1px solid ${C.border}`,padding:"16px 32px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:50}}>
            <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.5rem",color:C.pure}}>
              {TITLES[page]}
            </div>
            <div style={{display:"flex",alignItems:"center",gap:16}}>
              {/* Auto-save indicator */}
              <div style={{display:"flex",alignItems:"center",gap:6,fontFamily:"'DM Mono',monospace",fontSize:".63rem",color:C.gMid}}>
                <i className="bi bi-hdd-fill" style={{color:C.pass,fontSize:".75rem"}}/>
                Auto-saved · {students.length} records
              </div>
              <span style={{fontFamily:"'DM Mono',monospace",fontSize:".7rem",color:C.gLight}}>
                English · All Classes · 2024–2025
              </span>
              <Btn onClick={() => setModal(true)}>
                <i className="bi bi-plus"/> Add Student
              </Btn>
            </div>
          </div>

          {/* Page content */}
          <div style={{padding:32}}>
            {page==="dashboard" && <Dashboard  students={students} pm={pm} onViewAll={()=>setPage("results")}/>}
            {page==="students"  && <Students   students={students} onDelete={delStudent} onAdd={()=>setModal(true)} onEdit={s=>setEditing(s)} pm={pm} classNames={classNames}/>}
            {page==="results"   && <Results    students={students} pm={pm} onAdd={()=>setModal(true)} classNames={classNames}/>}
            {page==="classes"   && <Classes    students={students} pm={pm} classNames={classNames}/>}
            {page==="reports"   && <Reports    students={students} pm={pm} classNames={classNames}/>}
            {page==="settings"  && <Settings   pm={pm} setPm={setPm} students={students} setStudents={setStudents} classNames={classNames} setClassNames={setClassNames} onLogout={logout}/>}
          </div>
        </div>
      </div>

      {/* ══════════════ MODALS ══════════════ */}
      {modal   && <StudentModal onSave={addStudent} onClose={()=>setModal(false)}   classNames={classNames}/>}
      {editing && <StudentModal onSave={saveEdit}   onClose={()=>setEditing(null)} classNames={classNames} initial={editing}/>}

      {/* ══════════════ TOASTS ══════════════ */}
      <div style={{position:"fixed",bottom:24,right:24,zIndex:9999,display:"flex",flexDirection:"column",gap:8}}>
        {toasts.map(t => (
          <div key={t.id} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:"12px 18px",fontSize:".83rem",color:C.white,display:"flex",alignItems:"center",gap:10,animation:"fadeUp .2s ease",minWidth:240}}>
            <i className="bi bi-check-circle-fill" style={{color:t.col}}/>
            {t.msg}
          </div>
        ))}
      </div>
    </>
  );
}