import { useState, useMemo } from "react";

const C = {
  black:"#0a0a0a",deep:"#111",panel:"#161616",card:"#1c1c1c",border:"#2a2a2a",
  gDark:"#2e2e2e",gMid:"#555",gLight:"#888",gPale:"#b0b0b0",
  white:"#f5f5f5",pure:"#fff",pass:"#6fcf6f",fail:"#cf6f6f",warn:"#cfb36f"
};
const CLASSES=["Form 1","Form 2","Form 3","Form 4"];
const gradeOf=s=>s>=75?"A":s>=60?"B":s>=50?"C":s>=40?"D":"F";
const remarkOf=s=>s>=80?"Excellent":s>=70?"Very Good":s>=60?"Good":s>=50?"Satisfactory":s>=40?"Below Average":"Needs Improvement";
const GC={A:{bg:"rgba(111,207,111,.18)",fg:"#6fcf6f",bd:"rgba(111,207,111,.4)"},B:{bg:"rgba(111,150,207,.18)",fg:"#8fbcf5",bd:"rgba(111,150,207,.4)"},C:{bg:"rgba(207,179,111,.18)",fg:"#cfb36f",bd:"rgba(207,179,111,.4)"},D:{bg:"rgba(207,140,111,.18)",fg:"#cf9b6f",bd:"rgba(207,140,111,.4)"},F:{bg:"rgba(207,111,111,.18)",fg:"#cf6f6f",bd:"rgba(207,111,111,.4)"}};
const BC={A:"rgba(111,207,111,.65)",B:"rgba(111,150,207,.65)",C:"rgba(207,179,111,.65)",D:"rgba(207,140,111,.65)",F:"rgba(207,111,111,.65)"};

const GradePill=({score})=>{const g=gradeOf(score),c=GC[g];return<span style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:28,height:28,borderRadius:"50%",fontSize:".72rem",fontFamily:"'DM Mono',monospace",fontWeight:600,background:c.bg,color:c.fg,border:`1px solid ${c.bd}`}}>{g}</span>};
const StatusBadge=({ok})=><span style={{padding:"2px 10px",borderRadius:20,fontSize:".68rem",fontFamily:"'DM Mono',monospace",fontWeight:500,background:ok?"rgba(111,207,111,.12)":"rgba(207,111,111,.12)",color:ok?C.pass:C.fail,border:`1px solid ${ok?"rgba(111,207,111,.3)":"rgba(207,111,111,.3)"}`}}>{ok?"Pass":"Fail"}</span>;
const ScoreBar=({score})=>{const col=score>=70?C.pass:score>=50?C.warn:C.fail;return<div style={{display:"flex",alignItems:"center",gap:10}}><div style={{flex:1,height:5,borderRadius:3,background:C.gDark,overflow:"hidden"}}><div style={{height:"100%",width:`${score}%`,background:col,borderRadius:3,transition:"width .5s"}}/></div><span style={{fontFamily:"'DM Mono',monospace",fontSize:".76rem",minWidth:30,textAlign:"right",color:C.gPale}}>{score}</span></div>};
const Panel=({children,style})=><div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:12,padding:24,...style}}>{children}</div>;
const SecTitle=({children})=><span style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.1rem",color:C.pure}}>{children}</span>;
const Empty=({icon,msg})=><div style={{textAlign:"center",padding:"48px 24px",color:C.gMid}}><i className={`bi ${icon}`} style={{fontSize:"2.5rem",display:"block",marginBottom:12}}/><p style={{fontSize:".875rem"}}>{msg}</p></div>;
const TH={fontFamily:"'DM Mono',monospace",fontSize:".6rem",letterSpacing:".12em",textTransform:"uppercase",color:"#888",fontWeight:400,textAlign:"left",padding:"12px 16px",background:"#1c1c1c",borderBottom:"1px solid #2a2a2a"};
const TD={padding:"12px 16px",borderBottom:"1px solid #2a2a2a",color:"#b0b0b0",verticalAlign:"middle"};

function StatCard({label,value,sub,subEl}){
  return<div className="col-6 col-xl-3"><div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:12,padding:"22px 24px",transition:"border-color .2s",cursor:"default"}} onMouseEnter={e=>e.currentTarget.style.borderColor=C.gMid} onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}><div style={{fontFamily:"'DM Mono',monospace",fontSize:".6rem",letterSpacing:".14em",textTransform:"uppercase",color:C.gLight,marginBottom:8}}>{label}</div><div style={{fontFamily:"'DM Serif Display',serif",fontSize:"2.2rem",color:C.pure,lineHeight:1}}>{value}</div><div style={{fontSize:".75rem",color:C.gPale,marginTop:6}}>{subEl||sub}</div></div></div>;
}

function Modal({onAdd,onClose}){
  const [f,setF]=useState({name:"",adm:"",cls:"Form 1",score:"",remark:""});
  const [err,setErr]=useState("");
  const set=(k,v)=>setF(p=>({...p,[k]:v}));
  const IS={background:C.card,border:`1px solid ${C.border}`,color:C.white,borderRadius:8,padding:"9px 14px",fontSize:".875rem",fontFamily:"'Outfit',sans-serif",width:"100%",outline:"none"};
  const LS={fontFamily:"'DM Mono',monospace",fontSize:".62rem",letterSpacing:".1em",textTransform:"uppercase",color:C.gLight,display:"block",marginBottom:6};
  const go=()=>{
    if(!f.name.trim()){setErr("Enter a student name.");return;}
    const sc=parseInt(f.score);
    if(isNaN(sc)||sc<0||sc>100){setErr("Score must be 0–100.");return;}
    onAdd({...f,score:sc,remark:f.remark.trim()||remarkOf(sc)});
    setF({name:"",adm:"",cls:"Form 1",score:"",remark:""});setErr("");
  };
  return<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.8)",zIndex:999,display:"flex",alignItems:"center",justifyContent:"center",backdropFilter:"blur(4px)"}} onClick={e=>e.target===e.currentTarget&&onClose()}>
    <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:16,padding:32,width:"100%",maxWidth:480,animation:"fadeUp .2s ease"}}>
      <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.3rem",color:C.pure,marginBottom:24}}>Add Student Result</div>
      <div className="row g-3">
        <div className="col-12"><label style={LS}>Full Name</label><input style={IS} value={f.name} placeholder="e.g. Jane Wanjiku" onChange={e=>set("name",e.target.value)}/></div>
        <div className="col-6"><label style={LS}>Admission No.</label><input style={IS} value={f.adm} placeholder="ADM001" onChange={e=>set("adm",e.target.value)}/></div>
        <div className="col-6"><label style={LS}>Class</label><select style={IS} value={f.cls} onChange={e=>set("cls",e.target.value)}>{CLASSES.map(c=><option key={c}>{c}</option>)}</select></div>
        <div className="col-12"><label style={LS}>English Score (0–100)</label><input style={IS} type="number" value={f.score} placeholder="e.g. 78" min="0" max="100" onChange={e=>set("score",e.target.value)}/></div>
        <div className="col-12"><label style={LS}>Remarks (optional)</label><input style={IS} value={f.remark} placeholder="e.g. Excellent comprehension" onChange={e=>set("remark",e.target.value)}/></div>
      </div>
      {err&&<div style={{color:C.fail,fontSize:".8rem",marginTop:10,fontFamily:"'DM Mono',monospace"}}>{err}</div>}
      <div className="d-flex gap-2 mt-4 justify-content-end">
        <button onClick={onClose} style={{background:"transparent",color:C.gPale,border:`1px solid ${C.border}`,borderRadius:8,padding:"8px 18px",fontFamily:"'Outfit',sans-serif",fontSize:".8rem",cursor:"pointer"}}>Cancel</button>
        <button onClick={go} style={{background:C.white,color:C.black,border:"none",borderRadius:8,padding:"9px 22px",fontFamily:"'Outfit',sans-serif",fontSize:".83rem",fontWeight:700,cursor:"pointer"}}>Save Student</button>
      </div>
    </div>
  </div>;
}

function Dashboard({students,pm,onViewAll}){
  const total=students.length;
  const avg=total?Math.round(students.reduce((a,s)=>a+s.score,0)/total):null;
  const passing=students.filter(s=>s.score>=pm);
  const top=total?[...students].sort((a,b)=>b.score-a.score)[0]:null;
  const pr=total?Math.round(passing.length/total*100):0;
  const gc=useMemo(()=>{const c={A:0,B:0,C:0,D:0,F:0};students.forEach(s=>c[gradeOf(s.score)]++);return c;},[students]);
  const mx=Math.max(...Object.values(gc),1);
  const top3=useMemo(()=>[...students].sort((a,b)=>b.score-a.score).slice(0,3),[students]);
  const recent=useMemo(()=>[...students].reverse().slice(0,8),[students]);
  const ro=126-(pr/100*126);
  const rc=pr>=70?C.pass:pr>=50?C.warn:C.fail;
  return<div>
    <div className="row g-3 mb-4">
      <StatCard label="Total Students" value={total} sub="Across all classes"/>
      <StatCard label="Class Average" value={avg!==null?`${avg}%`:"—"} sub="English overall"/>
      <StatCard label="Pass Rate" value={total?`${pr}%`:"—"} subEl={<span style={{padding:"2px 10px",borderRadius:20,fontSize:".68rem",fontFamily:"'DM Mono',monospace",background:"rgba(111,207,111,.12)",color:C.pass,border:"1px solid rgba(111,207,111,.3)"}}>{passing.length} passing</span>}/>
      <StatCard label="Top Score" value={top?`${top.score}%`:"—"} sub={top?top.name:"—"}/>
    </div>
    <div className="row g-3 mb-4">
      <div className="col-12 col-lg-5">
        <Panel>
          <SecTitle>Grade Distribution</SecTitle>
          <div style={{display:"flex",alignItems:"flex-end",gap:12,height:140,marginTop:20}}>
            {total===0?<Empty icon="bi-bar-chart" msg="No data yet"/>:["A","B","C","D","F"].map(g=><div key={g} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:6,height:"100%",justifyContent:"flex-end"}}><span style={{fontFamily:"'DM Mono',monospace",fontSize:".7rem",color:C.gPale}}>{gc[g]}</span><div style={{width:"100%",borderRadius:"4px 4px 0 0",background:BC[g],height:`${Math.round(gc[g]/mx*110)+4}px`,minHeight:4,transition:"height .4s"}}/><span style={{fontFamily:"'DM Mono',monospace",fontSize:".65rem",color:C.gLight}}>{g}</span></div>)}
          </div>
        </Panel>
      </div>
      <div className="col-12 col-lg-3">
        <Panel style={{display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",minHeight:180}}>
          <SecTitle>Pass / Fail</SecTitle>
          <div style={{marginTop:16,display:"flex",flexDirection:"column",alignItems:"center",gap:10}}>
            <svg width="100" height="100" viewBox="0 0 44 44">
              <circle fill="none" strokeWidth="5" strokeLinecap="round" stroke={C.gDark} cx="22" cy="22" r="20"/>
              <circle fill="none" strokeWidth="5" strokeLinecap="round" stroke={rc} cx="22" cy="22" r="20" strokeDasharray="126" strokeDashoffset={ro} transform="rotate(-90 22 22)" style={{transition:"stroke-dashoffset .8s ease,stroke .4s"}}/>
            </svg>
            <div style={{fontFamily:"'DM Mono',monospace",fontSize:".72rem",color:C.gLight,textAlign:"center"}}>{total?<><b style={{fontSize:"1.1rem",color:C.pure}}>{pr}%</b><br/>pass rate</>:<>Add students<br/>to see rate</>}</div>
          </div>
        </Panel>
      </div>
      <div className="col-12 col-lg-4">
        <Panel style={{minHeight:180}}>
          <SecTitle>Top Performers</SecTitle>
          <div style={{marginTop:16}}>
            {top3.length===0?<Empty icon="bi-trophy" msg="No students yet"/>:top3.map((s,i)=><div key={s.id} style={{display:"flex",alignItems:"center",gap:12,padding:"9px 0",borderBottom:`1px solid ${C.border}`}}><span style={{fontFamily:"'DM Mono',monospace",fontSize:".68rem",color:C.gMid,width:16}}>{i+1}</span><span style={{flex:1,fontSize:".84rem",fontWeight:500,color:C.white}}>{s.name}</span><GradePill score={s.score}/><span style={{fontFamily:"'DM Mono',monospace",fontSize:".76rem",color:C.gPale}}>{s.score}%</span></div>)}
          </div>
        </Panel>
      </div>
    </div>
    <div className="d-flex justify-content-between align-items-center mb-3">
      <SecTitle>Recent Results</SecTitle>
      <button onClick={onViewAll} style={{background:"transparent",color:C.gPale,border:`1px solid ${C.border}`,borderRadius:8,padding:"7px 16px",fontSize:".8rem",cursor:"pointer",fontFamily:"'Outfit',sans-serif"}}>View All →</button>
    </div>
    <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:12,overflow:"hidden"}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:".86rem"}}>
        <thead><tr>{["#","Student","Class","Score","Grade","Status"].map(h=><th key={h} style={TH}>{h}</th>)}</tr></thead>
        <tbody>{recent.length===0?<tr><td colSpan={6}><Empty icon="bi-inbox" msg="No results yet. Add students using the button above."/></td></tr>:recent.map((s,i)=><tr key={s.id} style={{cursor:"default"}} onMouseEnter={e=>Array.from(e.currentTarget.cells).forEach(c=>c.style.background=C.card)} onMouseLeave={e=>Array.from(e.currentTarget.cells).forEach(c=>c.style.background="")}><td style={{...TD,fontFamily:"'DM Mono',monospace",fontSize:".68rem",color:C.gMid}}>{i+1}</td><td style={{...TD,color:C.white,fontWeight:500}}>{s.name}</td><td style={{...TD,fontFamily:"'DM Mono',monospace",fontSize:".72rem"}}>{s.cls}</td><td style={{...TD,fontFamily:"'DM Mono',monospace"}}>{s.score}%</td><td style={TD}><GradePill score={s.score}/></td><td style={TD}><StatusBadge ok={s.score>=pm}/></td></tr>)}</tbody>
      </table>
    </div>
  </div>;
}

function Students({students,onDelete,onAdd,pm}){
  const [cur,setCur]=useState("all");
  const [q,setQ]=useState("");
  const filtered=useMemo(()=>students.filter(s=>(cur==="all"||s.cls===cur)&&(s.name.toLowerCase().includes(q.toLowerCase())||s.adm.toLowerCase().includes(q.toLowerCase()))),[students,cur,q]);
  return<div>
    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
      <div style={{display:"flex",gap:4,background:C.panel,border:`1px solid ${C.border}`,borderRadius:10,padding:4}}>
        {["all",...CLASSES].map(c=><button key={c} onClick={()=>setCur(c)} style={{padding:"7px 14px",borderRadius:7,border:cur===c?`1px solid ${C.border}`:"1px solid transparent",background:cur===c?C.card:"transparent",color:cur===c?C.pure:C.gPale,fontFamily:"'Outfit',sans-serif",fontSize:".8rem",cursor:"pointer",fontWeight:cur===c?600:400}}>{c==="all"?"All":c}</button>)}
      </div>
      <button onClick={onAdd} style={{background:C.white,color:C.black,border:"none",borderRadius:8,padding:"9px 20px",fontFamily:"'Outfit',sans-serif",fontSize:".83rem",fontWeight:700,cursor:"pointer"}}><i className="bi bi-plus"/> Add Student</button>
    </div>
    <div style={{position:"relative",marginBottom:16}}>
      <i className="bi bi-search" style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:C.gMid,fontSize:".9rem",pointerEvents:"none"}}/>
      <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search students…" style={{width:"100%",background:C.card,border:`1px solid ${C.border}`,color:C.white,borderRadius:8,padding:"9px 14px 9px 36px",fontSize:".875rem",fontFamily:"'Outfit',sans-serif",outline:"none"}}/>
    </div>
    <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:12,overflow:"hidden"}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:".86rem"}}>
        <thead><tr>{["#","Name","Adm No.","Class","Score / 100","Grade","Status",""].map(h=><th key={h} style={TH}>{h}</th>)}</tr></thead>
        <tbody>{filtered.length===0?<tr><td colSpan={8}><Empty icon="bi-person-plus" msg='Click "Add Student" to get started.'/></td></tr>:filtered.map((s,i)=><tr key={s.id} onMouseEnter={e=>Array.from(e.currentTarget.cells).forEach(c=>c.style.background=C.card)} onMouseLeave={e=>Array.from(e.currentTarget.cells).forEach(c=>c.style.background="")}><td style={{...TD,fontFamily:"'DM Mono',monospace",fontSize:".68rem",color:C.gMid}}>{i+1}</td><td style={{...TD,color:C.white,fontWeight:500}}>{s.name}</td><td style={{...TD,fontFamily:"'DM Mono',monospace",fontSize:".72rem"}}>{s.adm}</td><td style={{...TD,fontFamily:"'DM Mono',monospace",fontSize:".72rem"}}>{s.cls}</td><td style={{...TD,minWidth:160}}><ScoreBar score={s.score}/></td><td style={TD}><GradePill score={s.score}/></td><td style={TD}><StatusBadge ok={s.score>=pm}/></td><td style={TD}><button onClick={()=>onDelete(s.id)} style={{background:"transparent",color:C.fail,border:"1px solid rgba(207,111,111,.3)",borderRadius:6,padding:"4px 10px",fontSize:".75rem",cursor:"pointer"}}><i className="bi bi-trash"/></button></td></tr>)}
        </tbody>
      </table>
    </div>
  </div>;
}

function Results({students,pm,onAdd}){
  const [flt,setFlt]=useState("all");
  const rows=useMemo(()=>{const f=flt==="all"?[...students]:students.filter(s=>s.cls===flt);return f.sort((a,b)=>b.score-a.score);},[students,flt]);
  const avg=rows.length?Math.round(rows.reduce((a,s)=>a+s.score,0)/rows.length):null;
  const low=rows.length?Math.min(...rows.map(s=>s.score)):null;
  return<div>
    <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
      <div>
        <div style={{fontFamily:"'DM Mono',monospace",fontSize:".62rem",letterSpacing:".1em",textTransform:"uppercase",color:C.gLight,marginBottom:6}}>Filter by Class</div>
        <select value={flt} onChange={e=>setFlt(e.target.value)} style={{background:C.card,border:`1px solid ${C.border}`,color:C.white,borderRadius:8,padding:"9px 14px",fontSize:".875rem",fontFamily:"'Outfit',sans-serif",outline:"none",width:180}}>
          <option value="all">All Classes</option>{CLASSES.map(c=><option key={c}>{c}</option>)}
        </select>
      </div>
      <button onClick={onAdd} style={{background:C.white,color:C.black,border:"none",borderRadius:8,padding:"9px 20px",fontFamily:"'Outfit',sans-serif",fontSize:".83rem",fontWeight:700,cursor:"pointer"}}><i className="bi bi-plus"/> Add Result</button>
    </div>
    <div className="row g-3 mb-4">
      {[{l:"Students",v:rows.length},{l:"Average Score",v:avg!==null?`${avg}%`:"—"},{l:"Lowest Score",v:low!==null?`${low}%`:"—"}].map(({l,v})=><div key={l} className="col-4"><div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:12,padding:"18px 20px"}}><div style={{fontFamily:"'DM Mono',monospace",fontSize:".6rem",letterSpacing:".14em",textTransform:"uppercase",color:C.gLight,marginBottom:6}}>{l}</div><div style={{fontFamily:"'DM Serif Display',serif",fontSize:"2rem",color:C.pure}}>{v}</div></div></div>)}
    </div>
    <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:12,overflow:"hidden"}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:".86rem"}}>
        <thead><tr>{["Rank","Student","Class","Score","Progress","Grade","Remark"].map(h=><th key={h} style={TH}>{h}</th>)}</tr></thead>
        <tbody>{rows.length===0?<tr><td colSpan={7}><Empty icon="bi-bar-chart-line" msg="No results to display."/></td></tr>:rows.map((s,i)=><tr key={s.id} onMouseEnter={e=>Array.from(e.currentTarget.cells).forEach(c=>c.style.background=C.card)} onMouseLeave={e=>Array.from(e.currentTarget.cells).forEach(c=>c.style.background="")}><td style={{...TD,fontFamily:"'DM Mono',monospace",fontSize:".68rem",color:C.gMid}}>{i+1}</td><td style={{...TD,color:C.white,fontWeight:500}}>{s.name}</td><td style={{...TD,fontFamily:"'DM Mono',monospace",fontSize:".72rem"}}>{s.cls}</td><td style={{...TD,fontFamily:"'DM Mono',monospace",fontWeight:600}}>{s.score}%</td><td style={{...TD,minWidth:150}}><ScoreBar score={s.score}/></td><td style={TD}><GradePill score={s.score}/></td><td style={{...TD,fontSize:".78rem"}}>{s.remark}</td></tr>)}
        </tbody>
      </table>
    </div>
  </div>;
}

function Classes({students,pm}){
  const sets=useMemo(()=>CLASSES.map(c=>({name:c,stu:students.filter(s=>s.cls===c)})).filter(c=>c.stu.length>0),[students,pm]);
  if(!sets.length)return<Empty icon="bi-collection" msg="No class data yet. Add students to populate classes."/>;
  return<div className="row g-3">{sets.map(({name,stu})=>{
    const avg=Math.round(stu.reduce((a,s)=>a+s.score,0)/stu.length);
    const ps=stu.filter(s=>s.score>=pm).length;
    const top=stu.reduce((a,b)=>b.score>a.score?b:a);
    const pr=Math.round(ps/stu.length*100);
    return<div key={name} className="col-md-6"><Panel>
      <div className="d-flex justify-content-between align-items-start mb-3">
        <div><div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.2rem",color:C.pure}}>{name}</div><div style={{fontFamily:"'DM Mono',monospace",fontSize:".63rem",color:C.gLight,marginTop:4}}>{stu.length} students · English</div></div>
        <span style={{padding:"2px 10px",borderRadius:20,fontSize:".68rem",fontFamily:"'DM Mono',monospace",background:"rgba(111,207,111,.12)",color:C.pass,border:"1px solid rgba(111,207,111,.3)"}}>{pr}% pass</span>
      </div>
      <div className="row g-2">
        {[{l:"Avg Score",v:`${avg}%`,col:C.pure},{l:"Passing",v:ps,col:C.pass},{l:"Pass Rate",v:`${pr}%`,col:pr>=70?C.pass:pr>=50?C.warn:C.fail}].map(({l,v,col})=><div key={l} className="col-4"><div style={{fontFamily:"'DM Mono',monospace",fontSize:".58rem",textTransform:"uppercase",letterSpacing:".1em",color:C.gLight}}>{l}</div><div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.5rem",color:col}}>{v}</div></div>)}
      </div>
      <div style={{marginTop:14,paddingTop:12,borderTop:`1px solid ${C.border}`,fontSize:".8rem",color:C.gPale}}>Top: <span style={{color:C.white,fontWeight:500}}>{top.name}</span><span style={{float:"right",fontFamily:"'DM Mono',monospace"}}>{top.score}%</span></div>
    </Panel></div>;
  })}</div>;
}

function Reports({students,pm}){
  const [cls,setCls]=useState("all");
  const [srt,setSrt]=useState("score");
  const [preview,setPreview]=useState(null);
  const gen=()=>{
    let d=cls==="all"?[...students]:students.filter(s=>s.cls===cls);
    if(srt==="score")d.sort((a,b)=>b.score-a.score);else d.sort((a,b)=>a.name.localeCompare(b.name));
    setPreview(d);
  };
  const IS={background:C.card,border:`1px solid ${C.border}`,color:C.white,borderRadius:8,padding:"9px 14px",fontSize:".875rem",fontFamily:"'Outfit',sans-serif",outline:"none",width:"100%"};
  return<div>
    <Panel style={{marginBottom:24}}>
      <SecTitle>Generate Report</SecTitle>
      <p style={{fontSize:".875rem",color:C.gPale,margin:"12px 0 20px"}}>Export a class summary for printing or sharing.</p>
      <div className="row g-3 mb-4">
        <div className="col-md-6"><div style={{fontFamily:"'DM Mono',monospace",fontSize:".62rem",letterSpacing:".1em",textTransform:"uppercase",color:C.gLight,marginBottom:6}}>Class</div><select value={cls} onChange={e=>setCls(e.target.value)} style={IS}><option value="all">All Classes</option>{CLASSES.map(c=><option key={c}>{c}</option>)}</select></div>
        <div className="col-md-6"><div style={{fontFamily:"'DM Mono',monospace",fontSize:".62rem",letterSpacing:".1em",textTransform:"uppercase",color:C.gLight,marginBottom:6}}>Sort By</div><select value={srt} onChange={e=>setSrt(e.target.value)} style={IS}><option value="score">Score (High → Low)</option><option value="name">Name (A–Z)</option></select></div>
      </div>
      <button onClick={gen} style={{background:C.white,color:C.black,border:"none",borderRadius:8,padding:"9px 22px",fontFamily:"'Outfit',sans-serif",fontSize:".83rem",fontWeight:700,cursor:"pointer"}}><i className="bi bi-printer"/> Generate Report</button>
    </Panel>
    {preview&&preview.length===0&&<Empty icon="bi-exclamation-circle" msg="No data for selected class."/>}
    {preview&&preview.length>0&&<Panel style={{border:`1px solid ${C.gMid}`}}>
      <div className="d-flex justify-content-between align-items-start mb-4 flex-wrap gap-2">
        <div><div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.4rem",color:C.pure}}>English Results Report</div><div style={{fontFamily:"'DM Mono',monospace",fontSize:".63rem",color:C.gLight,marginTop:4,textTransform:"uppercase",letterSpacing:".1em"}}>Mr. Adede · {cls==="all"?"All Classes":cls} · 2024–2025</div></div>
        <div style={{textAlign:"right",fontSize:".75rem",color:C.gLight}}><div>Generated: {new Date().toLocaleDateString("en-KE")}</div><div>Total: {preview.length} · Pass Rate: {Math.round(preview.filter(s=>s.score>=pm).length/preview.length*100)}%</div></div>
      </div>
      <div style={{background:C.panel,border:`1px solid ${C.border}`,borderRadius:10,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr>{["#","Name","Adm No.","Class","Score","Grade","Status","Remark"].map(h=><th key={h} style={TH}>{h}</th>)}</tr></thead>
          <tbody>{preview.map((s,i)=><tr key={s.id}><td style={{...TD,fontFamily:"'DM Mono',monospace",color:C.gMid}}>{i+1}</td><td style={{...TD,color:C.white,fontWeight:500}}>{s.name}</td><td style={{...TD,fontFamily:"'DM Mono',monospace"}}>{s.adm}</td><td style={{...TD,fontFamily:"'DM Mono',monospace"}}>{s.cls}</td><td style={{...TD,fontFamily:"'DM Mono',monospace",fontWeight:600}}>{s.score}%</td><td style={TD}><GradePill score={s.score}/></td><td style={TD}><StatusBadge ok={s.score>=pm}/></td><td style={{...TD,fontSize:".78rem"}}>{s.remark}</td></tr>)}</tbody>
        </table>
      </div>
      <div className="mt-3 d-flex justify-content-end"><button onClick={()=>window.print()} style={{background:C.white,color:C.black,border:"none",borderRadius:8,padding:"9px 20px",fontFamily:"'Outfit',sans-serif",fontSize:".83rem",fontWeight:700,cursor:"pointer"}}><i className="bi bi-printer"/> Print</button></div>
    </Panel>}
  </div>;
}

function Settings({pm,setPm,students,setStudents}){
  const exp=()=>{const b=new Blob([JSON.stringify(students,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="adede_results.json";a.click();};
  const clr=()=>{if(window.confirm("Clear ALL data? This cannot be undone."))setStudents([]);};
  const IS={background:C.card,border:`1px solid ${C.border}`,color:C.white,borderRadius:8,padding:"9px 14px",fontSize:".875rem",fontFamily:"'Outfit',sans-serif",outline:"none",width:"100%"};
  const LS={fontFamily:"'DM Mono',monospace",fontSize:".62rem",letterSpacing:".1em",textTransform:"uppercase",color:C.gLight,marginBottom:6};
  return<div>
    <Panel style={{marginBottom:16}}>
      <SecTitle>Grading Scale & Settings</SecTitle>
      <p style={{fontSize:".84rem",color:C.gPale,margin:"10px 0 20px"}}>A (75–100) | B (60–74) | C (50–59) | D (40–49) | F (0–39)</p>
      <div className="row g-3">
        <div className="col-md-4"><div style={LS}>Pass Mark (%)</div><input type="number" value={pm} min="0" max="100" onChange={e=>setPm(parseInt(e.target.value)||50)} style={IS}/></div>
        <div className="col-md-4"><div style={LS}>Subject</div><input value="English Language" readOnly style={{...IS,background:C.gDark,color:C.gMid}}/></div>
        <div className="col-md-4"><div style={LS}>Teacher</div><input value="Mr. Adede" readOnly style={{...IS,background:C.gDark,color:C.gMid}}/></div>
      </div>
    </Panel>
    <Panel>
      <SecTitle>Data Management</SecTitle>
      <p style={{fontSize:".84rem",color:C.gPale,margin:"10px 0 18px"}}>Export or reset all student results data.</p>
      <div className="d-flex gap-3 flex-wrap">
        <button onClick={exp} style={{background:"transparent",color:C.gPale,border:`1px solid ${C.border}`,borderRadius:8,padding:"9px 18px",fontFamily:"'Outfit',sans-serif",fontSize:".8rem",cursor:"pointer"}}><i className="bi bi-download"/> Export JSON</button>
        <button onClick={clr} style={{background:"transparent",color:C.fail,border:"1px solid rgba(207,111,111,.3)",borderRadius:8,padding:"9px 18px",fontFamily:"'Outfit',sans-serif",fontSize:".8rem",cursor:"pointer"}}><i className="bi bi-trash"/> Clear All Data</button>
      </div>
    </Panel>
  </div>;
}

export default function App(){
  const [students,setStudents]=useState([]);
  const [page,setPage]=useState("dashboard");
  const [modal,setModal]=useState(false);
  const [pm,setPm]=useState(50);
  const [toasts,setToasts]=useState([]);

  const toast=(msg,col=C.pass)=>{const id=Date.now();setToasts(t=>[...t,{id,msg,col}]);setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),3000);};
  const addStudent=s=>{setStudents(p=>[...p,{...s,id:Date.now(),adm:s.adm||`ADM${String(p.length+1).padStart(3,"0")}`}]);setModal(false);toast(`${s.name} added!`);};
  const delStudent=id=>{if(window.confirm("Remove this student?")){setStudents(p=>p.filter(s=>s.id!==id));toast("Student removed.",C.warn);}};

  const NAV=[{id:"dashboard",icon:"bi-grid-1x2",label:"Dashboard"},{id:"students",icon:"bi-people",label:"Students"},{id:"results",icon:"bi-bar-chart-line",label:"Results"},{id:"classes",icon:"bi-collection",label:"Classes"},{id:"reports",icon:"bi-file-earmark-text",label:"Reports"},{id:"settings",icon:"bi-sliders",label:"Settings"}];
  const TITLES={dashboard:"Dashboard",students:"Students",results:"Results",classes:"Classes",reports:"Reports",settings:"Settings"};

  const NavItem=({id,icon,label})=>{
    const active=page===id;
    return<div onClick={()=>setPage(id)} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 12px",borderRadius:8,cursor:"pointer",marginBottom:2,border:active?`1px solid ${C.border}`:"1px solid transparent",background:active?C.card:"transparent",color:active?C.pure:C.gPale,fontWeight:active?500:400,fontSize:".875rem",transition:"all .18s"}} onMouseEnter={e=>{if(!active){e.currentTarget.style.background=C.card;e.currentTarget.style.color=C.white;}}} onMouseLeave={e=>{if(!active){e.currentTarget.style.background="transparent";e.currentTarget.style.color=C.gPale;}}}><i className={`bi ${icon}`} style={{fontSize:"1rem",width:18}}/>{label}</div>;
  };

  return<>
    <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Mono:wght@400;500&family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet"/>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet"/>
    <style>{`*{box-sizing:border-box;margin:0;padding:0;}body{background:${C.black};}@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}::-webkit-scrollbar{width:5px;}::-webkit-scrollbar-track{background:${C.deep};}::-webkit-scrollbar-thumb{background:${C.gDark};border-radius:3px;}@media print{.no-print{display:none!important;}.main-area{margin-left:0!important;}}`}</style>

    <div style={{display:"flex",minHeight:"100vh",background:C.black,color:C.white,fontFamily:"'Outfit',sans-serif"}}>

      {/* SIDEBAR */}
      <div className="no-print" style={{width:260,minHeight:"100vh",background:C.deep,borderRight:`1px solid ${C.border}`,display:"flex",flexDirection:"column",position:"fixed",left:0,top:0,zIndex:100}}>
        <div style={{padding:"28px 24px 20px",borderBottom:`1px solid ${C.border}`}}>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.3rem",color:C.pure,lineHeight:1.2}}>Adede<br/>Analyser</div>
          <div style={{fontFamily:"'DM Mono',monospace",fontSize:".63rem",color:C.gLight,letterSpacing:".12em",textTransform:"uppercase",marginTop:6}}>English Dept · Results</div>
        </div>
        <nav style={{padding:"20px 12px",flex:1}}>
          <div style={{fontFamily:"'DM Mono',monospace",fontSize:".58rem",letterSpacing:".18em",textTransform:"uppercase",color:C.gMid,padding:"8px 12px 6px"}}>Main</div>
          {NAV.slice(0,4).map(n=><NavItem key={n.id} {...n}/>)}
          <div style={{fontFamily:"'DM Mono',monospace",fontSize:".58rem",letterSpacing:".18em",textTransform:"uppercase",color:C.gMid,padding:"16px 12px 6px"}}>Tools</div>
          {NAV.slice(4).map(n=><NavItem key={n.id} {...n}/>)}
        </nav>
        <div style={{padding:"20px 24px",borderTop:`1px solid ${C.border}`}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{width:36,height:36,borderRadius:"50%",background:C.gDark,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'DM Serif Display',serif",fontSize:".9rem",color:C.white,border:`1px solid ${C.border}`,flexShrink:0}}>MA</div>
            <div><small style={{fontFamily:"'DM Mono',monospace",fontSize:".58rem",letterSpacing:".1em",textTransform:"uppercase",color:C.gLight,display:"block"}}>English Teacher</small><span style={{fontSize:".82rem",fontWeight:500,color:C.white}}>Mr. Adede</span></div>
          </div>
        </div>
      </div>

      {/* MAIN AREA */}
      <div className="main-area" style={{marginLeft:260,flex:1}}>
        <div className="no-print" style={{background:C.deep,borderBottom:`1px solid ${C.border}`,padding:"16px 32px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:50}}>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:"1.5rem",color:C.pure}}>{TITLES[page]}</div>
          <div style={{display:"flex",alignItems:"center",gap:16}}>
            <span style={{fontFamily:"'DM Mono',monospace",fontSize:".7rem",color:C.gLight}}>English · All Classes · 2024–2025</span>
            <button onClick={()=>setModal(true)} style={{background:C.white,color:C.black,border:"none",borderRadius:8,padding:"8px 18px",fontFamily:"'Outfit',sans-serif",fontSize:".8rem",fontWeight:700,cursor:"pointer"}}><i className="bi bi-plus"/> Add Student</button>
          </div>
        </div>
        <div style={{padding:32}}>
          {page==="dashboard"&&<Dashboard students={students} pm={pm} onViewAll={()=>setPage("results")}/>}
          {page==="students"&&<Students students={students} onDelete={delStudent} onAdd={()=>setModal(true)} pm={pm}/>}
          {page==="results"&&<Results students={students} pm={pm} onAdd={()=>setModal(true)}/>}
          {page==="classes"&&<Classes students={students} pm={pm}/>}
          {page==="reports"&&<Reports students={students} pm={pm}/>}
          {page==="settings"&&<Settings pm={pm} setPm={setPm} students={students} setStudents={setStudents}/>}
        </div>
      </div>
    </div>

    {modal&&<Modal onAdd={addStudent} onClose={()=>setModal(false)}/>}

    {/* TOASTS */}
    <div style={{position:"fixed",bottom:24,right:24,zIndex:9999,display:"flex",flexDirection:"column",gap:8}}>
      {toasts.map(t=><div key={t.id} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:10,padding:"12px 18px",fontSize:".83rem",color:C.white,display:"flex",alignItems:"center",gap:10,animation:"fadeUp .2s ease",minWidth:240}}><i className="bi bi-check-circle-fill" style={{color:t.col}}/>{t.msg}</div>)}
    </div>
  </>;
}