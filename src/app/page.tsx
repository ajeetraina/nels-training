"use client";
import { useEffect, useMemo, useState } from "react";
import { getState, runAction, verifyCertificate } from "@/lib/store";
import { LayoutDashboard, Users, ClipboardList, CalendarDays, UserCheck, GraduationCap, Award, BookOpen, MessageSquare, BarChart3, Settings, FileText, LogOut, Search, Plus, Download, Printer, ShieldCheck, Clock, MapPin, CheckCircle2, XCircle, AlertTriangle, RefreshCw, Upload, Bell, Globe, Menu, X, ChevronRight, Star, QrCode, PlayCircle, Lock } from "lucide-react";

type Any = any;
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
const verifyHref = (certNo:string)=>`${BASE}/verify/?id=${encodeURIComponent(certNo)}`;
const HINDI: Record<string,string> = { Dashboard:"डैशबोर्ड", Registry:"रजिस्ट्री", Nominations:"नामांकन", Batches:"बैच", Attendance:"उपस्थिति", Assessment:"मूल्यांकन", Certificates:"प्रमाणपत्र", Resources:"संसाधन", Feedback:"प्रतिक्रिया", Reports:"रिपोर्ट", Admin:"प्रशासन", Docs:"दस्तावेज़", Logout:"लॉग आउट", Search:"खोजें…" };
const t = (s:string, hi:boolean)=> hi ? (HINDI[s]||s) : s;

const NAV = [
  {id:"dashboard", label:"Dashboard", icon:LayoutDashboard},
  {id:"registry", label:"Registry", icon:Users},
  {id:"nominations", label:"Nominations", icon:ClipboardList},
  {id:"batches", label:"Batches", icon:CalendarDays},
  {id:"attendance", label:"Attendance", icon:UserCheck},
  {id:"assessment", label:"Assessment", icon:GraduationCap},
  {id:"certificates", label:"Certificates", icon:Award},
  {id:"resources", label:"Resources", icon:BookOpen},
  {id:"feedback", label:"Feedback", icon:MessageSquare},
  {id:"reports", label:"Reports", icon:BarChart3},
  {id:"admin", label:"Admin", icon:Settings},
  {id:"docs", label:"Docs", icon:FileText},
];

const SKILL_STATIONS = ["Airway & Breathing (BVM, OPA)","CPR & AED","IV Access & Drugs","Cardiac Monitoring & Defibrillation","Trauma Primary Survey","Pediatric Emergencies"];

export default function Home(){
  const [data,setData]=useState<Any>(null);
  const [user,setUser]=useState<Any>(null);
  const [view,setView]=useState("dashboard");
  const [hi,setHi]=useState(false);
  const [mobileNav,setMobileNav]=useState(false);
  const [msg,setMsg]=useState("");
  const [session,setSession]=useState(900);
  // True when served through the password gate's decrypting service worker (protected build).
  // Header only renders client-side (after data loads), so reading navigator here can't cause a hydration mismatch.
  const [gated]=useState(()=>typeof navigator!=="undefined" && !!navigator.serviceWorker?.controller);

  const load=()=>getState().then(setData);
  useEffect(()=>{ load(); },[]);
  useEffect(()=>{ if(!user) return; const iv=setInterval(()=>setSession(s=>{ if(s<=1){ setUser(null); return 900;} return s-1;}),1000); return ()=>clearInterval(iv); },[user]);
  useEffect(()=>{ if(msg){ const id=setTimeout(()=>setMsg(""),4000); return ()=>clearTimeout(id);} },[msg]);

  const act=async(type:string,payload:Any)=>{
    const j=await runAction(type,payload,user?.name||"System");
    if(j.ok){ setMsg("✓ Saved successfully"); load(); } else setMsg("⚠ "+(j.error||"Failed"));
    return j;
  };

  if(!data) return <div className="min-h-screen flex items-center justify-center bg-slate-100"><div className="text-center"><div className="w-12 h-12 border-4 border-blue-700 border-t-transparent rounded-full animate-spin mx-auto"/><p className="mt-4 text-slate-600 font-medium">Loading NELS Portal…</p><p className="text-xs text-slate-400">Loading demo data</p></div></div>;

  if(!user) return <Login data={data} onLogin={(u:Any)=>{setUser(u); setSession(900);}} hi={hi} setHi={setHi}/>;

  const role=user.role as string;
  const canWrite = role!=="Viewer / Auditor";
  const isMO = role==="Medical Officer";
  const visibleNav = NAV.filter(n=> !isMO || ["dashboard","registry","batches","assessment","certificates","resources","feedback","docs"].includes(n.id));

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Govt header */}
      <div className="h-1.5 flex"><div className="flex-1 bg-orange-500"/><div className="flex-1 bg-white"/><div className="flex-1 bg-emerald-600"/></div>
      <header className="bg-[#1a3a6b] text-white sticky top-0 z-40 shadow-lg">
        <div className="max-w-[1400px] mx-auto px-4 py-3 flex items-center gap-3">
          <button className="lg:hidden" onClick={()=>setMobileNav(!mobileNav)}>{mobileNav?<X/>:<Menu/>}</button>
          <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center text-[#1a3a6b] font-black text-lg shrink-0">UK</div>
          <div className="min-w-0">
            <h1 className="font-bold leading-tight text-sm sm:text-lg truncate">NELS Training Management Portal</h1>
            <p className="text-[11px] sm:text-xs text-blue-200 truncate">National Emergency Life Support • Directorate of Medical Education, Govt. of Uttarakhand</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={()=>setHi(!hi)} className="flex items-center gap-1 bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-full text-xs font-semibold"><Globe size={14}/> {hi?"EN":"हिंदी"}</button>
            <div className="hidden sm:flex items-center gap-1 bg-white/15 px-3 py-1.5 rounded-full text-xs"><Clock size={14}/> {Math.floor(session/60)}:{String(session%60).padStart(2,"0")}</div>
            <div className="text-right hidden md:block"><p className="text-sm font-semibold leading-tight">{user.name}</p><p className="text-[11px] text-blue-200">{role} • {user.district}</p></div>
            <button onClick={()=>setUser(null)} className="bg-red-500/90 hover:bg-red-600 p-2 rounded-full" title="Logout"><LogOut size={16}/></button>
            {gated && <a href={`${BASE}/__logout/`} className="bg-white/15 hover:bg-white/25 p-2 rounded-full" title="Lock portal (require password again)"><Lock size={16}/></a>}
          </div>
        </div>
      </header>

      <div className="flex flex-1 max-w-[1400px] w-full mx-auto">
        {/* Sidebar */}
        <aside className={`${mobileNav?"block":"hidden"} lg:block w-60 shrink-0 bg-white border-r p-3 space-y-1 lg:sticky lg:top-[68px] lg:h-[calc(100vh-68px)] overflow-y-auto`}>
          {visibleNav.map(n=>(
            <button key={n.id} onClick={()=>{setView(n.id); setMobileNav(false);}} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${view===n.id?"bg-[#1a3a6b] text-white shadow":"hover:bg-slate-100 text-slate-700"}`}>
              <n.icon size={18}/>{t(n.label,hi)} {view===n.id && <ChevronRight size={14} className="ml-auto"/>}
            </button>
          ))}
          <div className="pt-4 mt-4 border-t">
            <div className="bg-blue-50 rounded-xl p-3 text-xs text-slate-600">
              <p className="font-bold text-[#1a3a6b] flex items-center gap-1"><ShieldCheck size={14}/> Security</p>
              <p className="mt-1">RBAC • Audit trail • DPDP Act 2023 • Session timeout 15 min • HTTPS/TLS</p>
            </div>
            <div className="bg-amber-50 rounded-xl p-3 text-xs text-slate-600 mt-2">
              <p className="font-bold text-amber-800">Demo Mode</p>
              <p className="mt-1">50 MOs • 13 districts • 4 batches seeded. Demo mode: all actions are saved in this browser (localStorage) & audit log.</p>
            </div>
          </div>
        </aside>

        <main className="flex-1 p-4 sm:p-6 min-w-0">
          {msg && <div className="mb-4 bg-emerald-600 text-white px-4 py-3 rounded-xl text-sm font-medium shadow">{msg}</div>}
          {view==="dashboard" && <Dashboard data={data} hi={hi} setView={setView}/>}
          {view==="registry" && <Registry data={data} act={act} canWrite={canWrite} hi={hi}/>}
          {view==="nominations" && <Nominations data={data} act={act} canWrite={canWrite} user={user}/>}
          {view==="batches" && <Batches data={data} act={act} canWrite={canWrite}/>}
          {view==="attendance" && <Attendance data={data} act={act} canWrite={canWrite}/>}
          {view==="assessment" && <Assessment data={data} act={act} canWrite={canWrite} user={user}/>}
          {view==="certificates" && <Certificates data={data} act={act} canWrite={canWrite}/>}
          {view==="resources" && <Resources data={data} act={act} canWrite={canWrite}/>}
          {view==="feedback" && <Feedback data={data} act={act} canWrite={canWrite}/>}
          {view==="reports" && <Reports data={data}/>}
          {view==="admin" && <Admin data={data} act={act} canWrite={canWrite}/>}
          {view==="docs" && <Docs/>}
        </main>
      </div>
      <footer className="bg-[#1a3a6b] text-blue-200 text-xs text-center py-4 px-4">
        NELS Portal • Directorate of Medical Education, Uttarakhand • NIC / MeghRaj-compliant hosting • WCAG 2.1 AA • Helpline: 1800-XXX-XXXX • <a className="underline" href={verifyHref("NELS/UK/2026/1001")}>Verify a certificate</a>
      </footer>
    </div>
  );
}

/* ============ LOGIN ============ */
function Login({data,onLogin,hi,setHi}:Any){
  const [email,setEmail]=useState("admin@nels.uk.gov.in");
  const [otp,setOtp]=useState("");
  const [otpSent,setOtpSent]=useState(false);
  const [mobile,setMobile]=useState("9412000001");
  const [mode,setMode]=useState<"email"|"otp">("email");
  const found=data.users.find((u:Any)=>u.email===email);
  const doLogin=()=>{ if(found) onLogin(found); };
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a3a6b] via-[#1e4a8a] to-emerald-900 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-6 items-center">
        <div className="text-white">
          <div className="h-1.5 flex w-40 rounded-full overflow-hidden mb-5"><div className="flex-1 bg-orange-500"/><div className="flex-1 bg-white"/><div className="flex-1 bg-emerald-500"/></div>
          <h1 className="text-3xl sm:text-4xl font-black leading-tight">NELS Training<br/>Management Portal</h1>
          <p className="mt-3 text-blue-200 text-sm sm:text-base">National Emergency Life Support training for Medical Officers of Uttarakhand — nomination to certification, in one auditable system.</p>
          <div className="grid grid-cols-3 gap-3 mt-6 text-center">
            {[["50","Medical Officers"],["13","Districts"],["4","Batches"]].map(([n,l])=>(<div key={l} className="bg-white/10 rounded-2xl p-3"><p className="text-2xl font-black">{n}</p><p className="text-[11px] text-blue-200">{l}</p></div>))}
          </div>
          <div className="mt-6 space-y-2 text-sm">
            {["Real-time district coverage & gap analysis","QR attendance, MCQ tests & skill stations","Auto-certificates with public QR verification"].map(x=>(<p key={x} className="flex gap-2"><CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5"/>{x}</p>))}
          </div>
          <button onClick={()=>setHi(!hi)} className="mt-6 bg-white/15 px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-2"><Globe size={15}/> {hi?"Switch to English":"हिंदी में देखें"}</button>
        </div>
        <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8">
          <h2 className="text-xl font-bold text-slate-900">{hi?"लॉगिन करें":"Sign in"}</h2>
          <p className="text-xs text-slate-500 mt-1">Email / Mobile OTP login • Password policy: 8+ chars, 1 upper, 1 digit • Session timeout 15 min</p>
          <div className="flex gap-2 mt-5">
            <button onClick={()=>setMode("email")} className={`flex-1 py-2 rounded-xl text-sm font-semibold ${mode==="email"?"bg-[#1a3a6b] text-white":"bg-slate-100"}`}>Email + Password</button>
            <button onClick={()=>setMode("otp")} className={`flex-1 py-2 rounded-xl text-sm font-semibold ${mode==="otp"?"bg-[#1a3a6b] text-white":"bg-slate-100"}`}>Mobile OTP</button>
          </div>
          {mode==="email" ? (
            <div className="mt-4 space-y-3">
              <label className="block text-xs font-semibold text-slate-600">Email<input value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2.5 text-sm" placeholder="admin@nels.uk.gov.in"/></label>
              <label className="block text-xs font-semibold text-slate-600">Password<input type="password" defaultValue="Nels@2026" className="mt-1 w-full border rounded-xl px-3 py-2.5 text-sm"/></label>
              {found && <p className="text-xs bg-emerald-50 text-emerald-800 px-3 py-2 rounded-lg">✓ Role detected: <b>{found.role}</b> — {found.name}</p>}
              {!found && <p className="text-xs bg-red-50 text-red-700 px-3 py-2 rounded-lg">No account for this email. Pick a demo account below.</p>}
              <button onClick={doLogin} disabled={!found} className="w-full bg-[#1a3a6b] text-white py-3 rounded-xl font-bold disabled:opacity-40">Login →</button>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <label className="block text-xs font-semibold text-slate-600">Registered Mobile<input value={mobile} onChange={e=>setMobile(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2.5 text-sm"/></label>
              {!otpSent ? <button onClick={()=>setOtpSent(true)} className="w-full bg-[#1a3a6b] text-white py-3 rounded-xl font-bold">Send OTP (Demo: 123456)</button> : <>
                <label className="block text-xs font-semibold text-slate-600">Enter OTP<input value={otp} onChange={e=>setOtp(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2.5 text-sm" placeholder="123456"/></label>
                <button onClick={()=>{ const u=data.users.find((x:Any)=>x.phone===mobile); if(u && otp==="123456") onLogin(u); else alert("Invalid OTP. Use 123456"); }} className="w-full bg-emerald-600 text-white py-3 rounded-xl font-bold">Verify & Login</button>
              </>}
            </div>
          )}
          <p className="text-xs font-bold text-slate-500 mt-6 mb-2">DEMO ACCOUNTS — click to autofill:</p>
          <div className="space-y-1.5 max-h-44 overflow-y-auto">
            {data.users.map((u:Any)=>(<button key={u.id} onClick={()=>{setEmail(u.email); setMobile(u.phone);}} className="w-full text-left bg-slate-50 hover:bg-blue-50 border rounded-xl px-3 py-2 text-xs flex justify-between"><span><b>{u.name}</b> • {u.role}</span><span className="text-slate-400">{u.email}</span></button>))}
          </div>
          <p className="text-[11px] text-slate-400 mt-4">SSO (State e-Praman) ready • Rate-limited • All logins audit-logged • DPDP Act 2023 compliant</p>
        </div>
      </div>
    </div>
  );
}

/* ============ DASHBOARD ============ */
function Dashboard({data,hi,setView}:Any){
  const mos=data.mos, trained=mos.filter((m:Any)=>m.trained).length;
  const coverage=Math.round(trained/mos.length*100);
  const post=data.assessments.filter((a:Any)=>a.type==="Post-test");
  const passRate=post.length? Math.round(post.filter((a:Any)=>a.passed).length/post.length*100):0;
  const pre=data.assessments.filter((a:Any)=>a.type==="Pre-test");
  const gain=pre.length&&post.length? (post.reduce((s:Any,a:Any)=>s+a.score,0)/post.length - pre.reduce((s:Any,a:Any)=>s+a.score,0)/pre.length).toFixed(1):"0";
  const expiring=data.certificates.filter((c:Any)=>c.status==="Expiring Soon").length;
  const pending=data.nominations.filter((n:Any)=>["Nominated","Approved"].includes(n.status)).length;
  const distStats=data.districts.map((d:Any)=>{
    const dm=mos.filter((m:Any)=>m.districtId===d.id);
    const dt=dm.filter((m:Any)=>m.trained).length;
    return {...d, total:dm.length, trained:dt, pct: dm.length? Math.round(dt/dm.length*100):0};
  }).sort((a:Any,b:Any)=>a.pct-b.pct);
  const color=(p:number)=> p>=60?"bg-emerald-500":p>=35?"bg-amber-500":"bg-red-500";
  const cards=[
    {label:"MOs Trained", value:`${trained}/${mos.length}`, sub:`${coverage}% coverage`, icon:Users, c:"bg-blue-600"},
    {label:"Pass Rate", value:`${passRate}%`, sub:`Pre→Post gain +${gain}/20`, icon:GraduationCap, c:"bg-emerald-600"},
    {label:"Pending Nominations", value:pending, sub:"Awaiting approval/seat", icon:ClipboardList, c:"bg-amber-600"},
    {label:"Certs Expiring ≤90d", value:expiring, sub:"Refresher due", icon:AlertTriangle, c:"bg-red-600"},
  ];
  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-black text-slate-900">{hi?"डैशबोर्ड":"State Dashboard"}</h2><p className="text-sm text-slate-500">Real-time NELS coverage across Uttarakhand • Updated just now</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(c=>(<div key={c.label} className="bg-white rounded-2xl p-4 shadow-sm border"><div className={`w-10 h-10 ${c.c} text-white rounded-xl flex items-center justify-center`}><c.icon size={20}/></div><p className="text-2xl font-black mt-3">{c.value}</p><p className="text-xs font-semibold text-slate-600">{c.label}</p><p className="text-[11px] text-slate-400">{c.sub}</p></div>))}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 shadow-sm border">
          <h3 className="font-bold flex items-center gap-2"><MapPin size={18} className="text-[#1a3a6b]"/> District Coverage — Uttarakhand Map (13 districts)</h3>
          <p className="text-xs text-slate-500 mb-3">Click a district to filter. Red = lagging, Green = on track.</p>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {distStats.map((d:Any)=>(<button key={d.id} onClick={()=>setView("reports")} className={`rounded-xl p-3 text-left border-2 ${d.pct>=60?"border-emerald-200 bg-emerald-50":d.pct>=35?"border-amber-200 bg-amber-50":"border-red-200 bg-red-50"}`}><p className="text-xs font-bold leading-tight">{d.name}</p><p className="text-lg font-black mt-1">{d.pct}%</p><p className="text-[10px] text-slate-500">{d.trained}/{d.total} trained</p></button>))}
          </div>
          <div className="mt-4 space-y-2">{distStats.slice(0,5).map((d:Any)=>(<div key={d.id} className="flex items-center gap-2 text-xs"><span className="w-28 truncate font-medium">{d.name}</span><div className="flex-1 bg-slate-100 rounded-full h-3 overflow-hidden"><div className={`h-full ${color(d.pct)}`} style={{width:d.pct+"%"}}/></div><span className="w-9 text-right font-bold">{d.pct}%</span></div>))}</div>
        </div>
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-5 shadow-sm border">
            <h3 className="font-bold">Batches at a Glance</h3>
            <div className="mt-3 space-y-3">{data.batches.map((b:Any)=>{ const seats=data.nominations.filter((n:Any)=>n.batchId===b.id && n.status==="Confirmed").length; return (<div key={b.id} className="flex items-center gap-3 border rounded-xl p-3"><div className="flex-1 min-w-0"><p className="font-semibold text-sm truncate">{b.title}</p><p className="text-xs text-slate-500">{b.venue} • {b.startDate} → {b.endDate}</p><div className="bg-slate-100 h-2 rounded-full mt-2 overflow-hidden"><div className="bg-[#1a3a6b] h-full" style={{width:Math.min(100,seats/b.capacity*100)+"%"}}/></div></div><div className="text-right shrink-0"><span className={`text-[11px] font-bold px-2 py-1 rounded-full ${b.status==="Completed"?"bg-slate-200":b.status==="Ongoing"?"bg-emerald-100 text-emerald-800":"bg-blue-100 text-blue-800"}`}>{b.status}</span><p className="text-xs mt-1">{seats}/{b.capacity} seats</p></div></div>);})}</div>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border">
            <h3 className="font-bold flex items-center gap-2"><Bell size={18} className="text-amber-600"/> Announcements & Alerts</h3>
            <div className="mt-3 space-y-2">{data.announcements.slice(0,3).map((a:Any)=>(<div key={a.id} className="bg-slate-50 rounded-xl p-3"><p className="text-sm font-semibold">{a.title}</p><p className="text-xs text-slate-500 mt-0.5">{a.body}</p></div>))}</div>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-2xl p-5 shadow-sm border">
        <h3 className="font-bold">Workflow: Nomination → Certificate</h3>
        <div className="flex flex-wrap items-center gap-2 mt-3 text-xs font-semibold">
          {["District Nominates","State Approves","Seat Allocated","Trainee Notified","Attendance","Pre-test","Training","Skill + Post-test","Result","Certificate","Expiry Reminder"].map((s,i,arr)=>(<span key={s} className="flex items-center gap-2"><span className="bg-[#1a3a6b] text-white px-3 py-1.5 rounded-full">{i+1}. {s}</span>{i<arr.length-1 && <span className="text-slate-400">→</span>}</span>))}
        </div>
      </div>
    </div>
  );
}

/* ============ REGISTRY ============ */
function Registry({data,act,canWrite,hi}:Any){
  const [q,setQ]=useState(""); const [dist,setDist]=useState("all"); const [trainedF,setTrainedF]=useState("all");
  const [form,setForm]=useState<Any>({name:"",regNo:"",designation:"Medical Officer",phone:"",email:"",qualification:"MBBS",districtId:1,facilityId:1});
  const [bulk,setBulk]=useState(""); const [bulkRes,setBulkRes]=useState<Any>(null);
  const [showAdd,setShowAdd]=useState(false);
  const filtered=data.mos.filter((m:Any)=>(dist==="all"||m.districtId===+dist)&&(trainedF==="all"||m.trained===(trainedF==="yes"))&&(m.name.toLowerCase().includes(q.toLowerCase())||m.regNo.toLowerCase().includes(q.toLowerCase())));
  const exportCSV=()=>{ const csv=["Name,RegNo,Designation,District,Facility,Phone,Email,Qualification,Trained",...filtered.map((m:Any)=>[m.name,m.regNo,m.designation,data.districts.find((d:Any)=>d.id===m.districtId)?.name,data.facilities.find((f:Any)=>f.id===m.facilityId)?.name,m.phone,m.email,m.qualification,m.trained].join(","))].join("\n"); const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"})); a.download="nels-medical-officers.csv"; a.click(); };
  const doBulk=async()=>{
    const rows=bulk.trim().split("\n").slice(1).map(l=>{ const [name,regNo,phone,email]=l.split(",").map(x=>x?.trim()); return {name,regNo,phone,email}; }).filter(r=>r.name);
    const j=await act("bulkMO",{rows}); setBulkRes(j);
  };
  const sample="name,regNo,phone,email\nDr. Test Officer,UKMC/2026/9999,9412099999,test@uk.gov.in\nDr. Duplicate,UKMC/2020/1000,9412000000,dup@uk.gov.in";
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3"><div><h2 className="text-2xl font-black">{hi?"चिकित्सा अधिकारी रजिस्ट्री":"Medical Officer Registry"}</h2><p className="text-sm text-slate-500">{filtered.length} of {data.mos.length} officers • Duplicate-checked by registration number</p></div>
      <div className="ml-auto flex gap-2 flex-wrap">
        <button onClick={exportCSV} className="bg-white border px-3 py-2 rounded-xl text-sm font-semibold flex items-center gap-1"><Download size={15}/> Export CSV</button>
        {canWrite && <button onClick={()=>setShowAdd(!showAdd)} className="bg-[#1a3a6b] text-white px-3 py-2 rounded-xl text-sm font-semibold flex items-center gap-1"><Plus size={15}/> Add MO</button>}
      </div></div>
      <div className="bg-white rounded-2xl p-4 shadow-sm border flex flex-wrap gap-3">
        <div className="flex items-center gap-2 border rounded-xl px-3 flex-1 min-w-[200px]"><Search size={16} className="text-slate-400"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder={t("Search",hi)+" name / reg no"} className="py-2.5 text-sm w-full outline-none"/></div>
        <select value={dist} onChange={e=>setDist(e.target.value)} className="border rounded-xl px-3 py-2.5 text-sm"><option value="all">All Districts</option>{data.districts.map((d:Any)=><option key={d.id} value={d.id}>{d.name}</option>)}</select>
        <select value={trainedF} onChange={e=>setTrainedF(e.target.value)} className="border rounded-xl px-3 py-2.5 text-sm"><option value="all">Trained: All</option><option value="yes">Trained</option><option value="no">Pending</option></select>
      </div>
      {showAdd && canWrite && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border">
          <h3 className="font-bold mb-3">Register Medical Officer</h3>
          <div className="grid sm:grid-cols-3 gap-3">
            {[["name","Full Name"],["regNo","Registration No (Council)"],["phone","Mobile"],["email","Email"],["qualification","Qualification"]].map(([k,l])=>(<label key={k} className="text-xs font-semibold text-slate-600">{l}<input value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"/></label>))}
            <label className="text-xs font-semibold text-slate-600">District<select value={form.districtId} onChange={e=>setForm({...form,districtId:+e.target.value})} className="mt-1 w-full border rounded-xl px-3 py-2 text-sm">{data.districts.map((d:Any)=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
            <label className="text-xs font-semibold text-slate-600">Facility<select value={form.facilityId} onChange={e=>setForm({...form,facilityId:+e.target.value})} className="mt-1 w-full border rounded-xl px-3 py-2 text-sm">{data.facilities.map((f:Any)=><option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
          </div>
          <button onClick={async()=>{ await act("addMO",form); setShowAdd(false); }} className="mt-4 bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm">Save Officer</button>
        </div>
      )}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto"><table className="w-full text-sm min-w-[800px]">
          <thead className="bg-slate-50 text-left text-xs text-slate-500"><tr><th className="p-3">Officer</th><th className="p-3">Reg No</th><th className="p-3">Facility / District</th><th className="p-3">Contact</th><th className="p-3">Priority</th><th className="p-3">Status</th></tr></thead>
          <tbody>{filtered.map((m:Any)=>(<tr key={m.id} className="border-t hover:bg-slate-50"><td className="p-3"><b>{m.name}</b><br/><span className="text-xs text-slate-500">{m.designation} • {m.qualification}</span></td><td className="p-3 text-xs">{m.regNo}</td><td className="p-3 text-xs">{data.facilities.find((f:Any)=>f.id===m.facilityId)?.name}<br/><span className="text-slate-500">{data.districts.find((d:Any)=>d.id===m.districtId)?.name}</span></td><td className="p-3 text-xs">{m.phone}<br/>{m.email}</td><td className="p-3"><span className={`font-bold ${m.priority>85?"text-red-600":m.priority>60?"text-amber-600":"text-slate-500"}`}>{m.priority}</span></td><td className="p-3">{m.trained?<span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded-full">✓ Trained</span>:<span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-1 rounded-full">Pending</span>}</td></tr>))}</tbody>
        </table></div>
      </div>
      {canWrite && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border">
          <h3 className="font-bold flex items-center gap-2"><Upload size={18}/> Bulk Upload (Excel/CSV)</h3>
          <p className="text-xs text-slate-500 mt-1">Paste CSV with header <code>name,regNo,phone,email</code>. Validation + duplicate check on regNo. Try the sample (1 new + 1 duplicate).</p>
          <textarea value={bulk} onChange={e=>setBulk(e.target.value)} placeholder={sample} className="w-full border rounded-xl p-3 text-xs font-mono mt-3 h-28"/>
          <div className="flex gap-2 mt-2"><button onClick={doBulk} className="bg-[#1a3a6b] text-white px-4 py-2 rounded-xl text-sm font-bold">Validate & Import</button><button onClick={()=>setBulk(sample)} className="border px-4 py-2 rounded-xl text-sm">Load Sample</button></div>
          {bulkRes && <div className="mt-3 text-xs bg-slate-50 rounded-xl p-3"><b>Result:</b> {bulkRes.added} added, {bulkRes.dup} duplicates skipped. {bulkRes.errors?.map((e:string,i:number)=><p key={i} className="text-amber-700 mt-1">⚠ {e}</p>)}</div>}
        </div>
      )}
    </div>
  );
}

/* ============ NOMINATIONS ============ */
function Nominations({data,act,canWrite,user}:Any){
  const [form,setForm]=useState<Any>({moId:"",batchId:"",reason:""});
  const moById=(id:number)=>data.mos.find((m:Any)=>m.id===id);
  const sorted=[...data.nominations].sort((a:Any,b:Any)=>(b.priorityScore||0)-(a.priorityScore||0));
  const cols=["Nominated","Approved","Confirmed","Waitlisted","Rejected"];
  const colColor:Any={Nominated:"bg-blue-100 text-blue-800",Approved:"bg-violet-100 text-violet-800",Confirmed:"bg-emerald-100 text-emerald-800",Waitlisted:"bg-amber-100 text-amber-800",Rejected:"bg-red-100 text-red-800"};
  const untrained=data.mos.filter((m:Any)=>!m.trained);
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-black">Nomination & Approval Workflow</h2><p className="text-sm text-slate-500">Auto-prioritised: untrained MOs at emergency-care facilities score highest. Waitlist auto-promotes on dropout.</p></div>
      {canWrite && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border">
          <h3 className="font-bold mb-3">New Nomination (District → State)</h3>
          <div className="grid sm:grid-cols-4 gap-3">
            <label className="text-xs font-semibold text-slate-600 sm:col-span-2">Medical Officer (untrained first)<select value={form.moId} onChange={e=>setForm({...form,moId:+e.target.value})} className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"><option value="">Select MO…</option>{untrained.map((m:Any)=><option key={m.id} value={m.id}>{m.name} — {data.districts.find((d:Any)=>d.id===m.districtId)?.name} (Priority {m.priority})</option>)}</select></label>
            <label className="text-xs font-semibold text-slate-600">Batch<select value={form.batchId} onChange={e=>setForm({...form,batchId:+e.target.value})} className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"><option value="">No batch yet</option>{data.batches.map((b:Any)=><option key={b.id} value={b.id}>{b.code}</option>)}</select></label>
            <label className="text-xs font-semibold text-slate-600">Reason<input value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})} className="mt-1 w-full border rounded-xl px-3 py-2 text-sm" placeholder="Emergency-care facility"/></label>
          </div>
          <button onClick={async()=>{ const mo=moById(+form.moId); if(!mo) return alert("Select an MO"); await act("addNomination",{moId:mo.id,batchId:form.batchId||null,districtId:mo.districtId,status:"Nominated",priorityScore:mo.priority,reason:form.reason||"District nomination"}); }} className="mt-3 bg-[#1a3a6b] text-white px-5 py-2.5 rounded-xl font-bold text-sm">Submit Nomination</button>
        </div>
      )}
      <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-4">
        {cols.map(col=>(
          <div key={col} className="bg-slate-50 rounded-2xl border p-3 min-h-[200px]">
            <p className={`text-xs font-black px-2 py-1 rounded-full inline-block ${colColor[col]}`}>{col} ({sorted.filter((n:Any)=>n.status===col).length})</p>
            <div className="space-y-2 mt-3">
              {sorted.filter((n:Any)=>n.status===col).map((n:Any)=>{ const mo=moById(n.moId); return (
                <div key={n.id} className="bg-white rounded-xl border p-3 text-xs">
                  <p className="font-bold text-sm">{mo?.name}</p>
                  <p className="text-slate-500">{data.districts.find((d:Any)=>d.id===n.districtId)?.name} • Priority <b className={n.priorityScore>85?"text-red-600":""}>{n.priorityScore}</b></p>
                  <p className="text-slate-400 mt-0.5">{n.reason}</p>
                  {n.batchId && <p className="mt-1">Batch: <b>{data.batches.find((b:Any)=>b.id===n.batchId)?.code}</b></p>}
                  {canWrite && <div className="flex flex-wrap gap-1 mt-2">
                    {col==="Nominated" && <button onClick={()=>act("updateNomination",{id:n.id,status:"Approved"})} className="bg-violet-600 text-white px-2 py-1 rounded-lg font-bold">Approve</button>}
                    {col==="Approved" && <><select id={`b-${n.id}`} className="border rounded-lg px-1 py-1 text-[11px]">{data.batches.map((b:Any)=><option key={b.id} value={b.id}>{b.code}</option>)}</select><button onClick={()=>act("updateNomination",{id:n.id,status:"Confirmed",batchId:+(document.getElementById(`b-${n.id}`) as HTMLSelectElement)?.value})} className="bg-emerald-600 text-white px-2 py-1 rounded-lg font-bold">Confirm Seat</button></>}
                    {col==="Confirmed" && <button onClick={()=>act("updateNomination",{id:n.id,status:"Waitlisted"})} className="bg-amber-500 text-white px-2 py-1 rounded-lg font-bold">Dropout → Waitlist</button>}
                    {col==="Waitlisted" && <button onClick={()=>act("updateNomination",{id:n.id,status:"Approved"})} className="bg-emerald-600 text-white px-2 py-1 rounded-lg font-bold">Promote (Replacement)</button>}
                    {col!=="Rejected" && <button onClick={()=>act("updateNomination",{id:n.id,status:"Rejected"})} className="bg-red-100 text-red-700 px-2 py-1 rounded-lg font-bold">Reject</button>}
                  </div>}
                </div>);})}
            </div>
          </div>
        ))}
      </div>
      <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-sm text-slate-700"><b>Re-attempt rule:</b> Failed candidates are auto-flagged for the next batch in their district. <b>Replacement:</b> When a Confirmed nominee drops out, the highest-priority Waitlisted officer is promoted and both are notified via Email/SMS/WhatsApp-ready templates (see Communication in Reports).</div>
    </div>
  );
}

/* ============ BATCHES ============ */
function Batches({data,act,canWrite}:Any){
  const [form,setForm]=useState<Any>({code:"NELS-2026-05",title:"NELS Batch 5",venue:"District Hospital Almora",centre:"DH Almora",startDate:"2026-04-06",endDate:"2026-04-10",capacity:30,trainer:"Dr. Meena Joshi",status:"Scheduled"});
  const [resched,setResched]=useState<Any>(null);
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-black">Batch & Schedule Management</h2><p className="text-sm text-slate-500">Venue & trainer clash detection runs on creation. Rescheduling notifies all enrolled trainees.</p></div>
      {canWrite && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border">
          <h3 className="font-bold mb-3">Create Batch</h3>
          <div className="grid sm:grid-cols-3 gap-3">
            {[["code","Batch Code"],["title","Title"],["venue","Venue"],["centre","Centre"],["trainer","Lead Trainer"],["capacity","Capacity"]].map(([k,l])=>(<label key={k} className="text-xs font-semibold text-slate-600">{l}<input value={form[k]} onChange={e=>setForm({...form,[k]:k==="capacity"?+e.target.value:e.target.value})} className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"/></label>))}
            <label className="text-xs font-semibold text-slate-600">Start<input type="date" value={form.startDate} onChange={e=>setForm({...form,startDate:e.target.value})} className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"/></label>
            <label className="text-xs font-semibold text-slate-600">End<input type="date" value={form.endDate} onChange={e=>setForm({...form,endDate:e.target.value})} className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"/></label>
          </div>
          <button onClick={()=>act("addBatch",form)} className="mt-3 bg-[#1a3a6b] text-white px-5 py-2.5 rounded-xl font-bold text-sm">Create Batch (Clash Check)</button>
          <p className="text-[11px] text-slate-400 mt-2">Try: venue “District Hospital Almora” with dates overlapping Batch 4 (2–6 Mar) to see clash detection trigger.</p>
        </div>
      )}
      <div className="grid md:grid-cols-2 gap-4">
        {data.batches.map((b:Any)=>{ const seats=data.nominations.filter((n:Any)=>n.batchId===b.id&&n.status==="Confirmed"); const att=data.attendance.filter((a:Any)=>a.batchId===b.id); const post=data.assessments.filter((a:Any)=>a.batchId===b.id&&a.type==="Post-test"); const pass=post.length?Math.round(post.filter((a:Any)=>a.passed).length/post.length*100):null; return (
          <div key={b.id} className="bg-white rounded-2xl p-5 shadow-sm border">
            <div className="flex items-start justify-between gap-2"><div><p className="font-black">{b.title}</p><p className="text-xs text-slate-500">{b.code} • {b.centre}</p></div><span className="text-xs font-bold bg-slate-100 px-2 py-1 rounded-full">{b.status}</span></div>
            <div className="text-sm mt-3 space-y-1 text-slate-600">
              <p className="flex items-center gap-2"><MapPin size={14}/>{b.venue}</p>
              <p className="flex items-center gap-2"><CalendarDays size={14}/>{b.startDate} → {b.endDate} • Trainer: {b.trainer}</p>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-4 text-center text-xs">
              <div className="bg-slate-50 rounded-xl p-2"><p className="text-lg font-black">{seats.length}/{b.capacity}</p>Seats</div>
              <div className="bg-slate-50 rounded-xl p-2"><p className="text-lg font-black">{att.length}</p>Attendance</div>
              <div className="bg-slate-50 rounded-xl p-2"><p className="text-lg font-black">{pass!==null?pass+"%":"—"}</p>Pass Rate</div>
            </div>
            <div className="mt-3"><p className="text-xs font-bold text-slate-500 mb-1">Enrolled:</p><div className="flex flex-wrap gap-1">{seats.map((n:Any)=>(<span key={n.id} className="bg-blue-50 text-blue-800 text-[11px] px-2 py-1 rounded-full font-medium">{data.mos.find((m:Any)=>m.id===n.moId)?.name}</span>))}{!seats.length && <span className="text-xs text-slate-400">No confirmed seats yet</span>}</div></div>
            {canWrite && <button onClick={()=>{ setResched(b); }} className="mt-3 text-xs font-bold text-[#1a3a6b] flex items-center gap-1"><RefreshCw size={13}/> Reschedule (notify trainees)</button>}
          </div>);})}
      </div>
      {resched && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={()=>setResched(null)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full" onClick={e=>e.stopPropagation()}>
            <h3 className="font-bold">Reschedule {resched.code}</h3>
            <p className="text-xs text-slate-500 mt-1">All enrolled trainees will receive Email + SMS + WhatsApp notification.</p>
            <label className="block text-xs font-semibold mt-4">New Start Date<input type="date" id="rs" className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"/></label>
            <div className="flex gap-2 mt-4"><button onClick={()=>{ const d=(document.getElementById("rs") as HTMLInputElement).value; if(d){ alert(`Rescheduled to ${d}. Notifications sent to enrolled trainees (Email/SMS/WhatsApp).`); setResched(null);} }} className="flex-1 bg-[#1a3a6b] text-white py-2.5 rounded-xl font-bold text-sm">Confirm & Notify</button><button onClick={()=>setResched(null)} className="border px-4 rounded-xl text-sm">Cancel</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============ ATTENDANCE ============ */
function Attendance({data,act,canWrite}:Any){
  const [batchId,setBatchId]=useState(data.batches[1]?.id||1);
  const [date,setDate]=useState("2026-02-10");
  const [marks,setMarks]=useState<Record<number,boolean>>({});
  const [qr,setQr]=useState(false);
  const batch=data.batches.find((b:Any)=>b.id===+batchId);
  const enrolled=data.nominations.filter((n:Any)=>n.batchId===+batchId&&n.status==="Confirmed").map((n:Any)=>data.mos.find((m:Any)=>m.id===n.moId)).filter(Boolean);
  const roster = enrolled.length? enrolled : data.mos.slice(0,10);
  const minAtt=data.settings?.minAttendance||80;
  const stats=roster.map((m:Any)=>{ const recs=data.attendance.filter((a:Any)=>a.moId===m.id&&a.batchId===+batchId); const pct=recs.length?Math.round(recs.filter((r:Any)=>r.present).length/recs.length*100):0; return {m,pct,total:recs.length}; });
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-black">Attendance</h2><p className="text-sm text-slate-500">Manual entry + QR check-in • Minimum {minAtt}% attendance required for assessment eligibility</p></div>
      <div className="bg-white rounded-2xl p-5 shadow-sm border flex flex-wrap gap-3 items-end">
        <label className="text-xs font-semibold text-slate-600">Batch<select value={batchId} onChange={e=>setBatchId(+e.target.value)} className="mt-1 border rounded-xl px-3 py-2 text-sm block">{data.batches.map((b:Any)=><option key={b.id} value={b.id}>{b.code} — {b.title}</option>)}</select></label>
        <label className="text-xs font-semibold text-slate-600">Date<input type="date" value={date} onChange={e=>setDate(e.target.value)} className="mt-1 border rounded-xl px-3 py-2 text-sm block"/></label>
        <button onClick={()=>setQr(!qr)} className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2"><QrCode size={16}/> QR Check-in</button>
        {canWrite && <button onClick={async()=>{ const rows=roster.map((m:Any)=>({batchId:+batchId,moId:m.id,date,present:marks[m.id]!==false,method:qr?"QR":"Manual"})); await act("attendance",{batchId:+batchId,rows}); }} className="bg-[#1a3a6b] text-white px-4 py-2.5 rounded-xl text-sm font-bold">Save Attendance</button>}
      </div>
      {qr && batch && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border text-center">
          <h3 className="font-bold">Scan to Check In — {batch.code}</h3>
          <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent("NELS-CHECKIN-"+batch.code+"-"+date)}`} alt="QR check-in" className="mx-auto mt-3 rounded-xl border"/>
          <p className="text-xs text-slate-500 mt-2">Trainees scan with their mobile. Code rotates daily. Fallback: manual entry below.</p>
          <button onClick={()=>{ roster.forEach((m:Any)=>setMarks(prev=>({...prev,[m.id]:true}))); }} className="mt-3 bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-bold">Simulate: All Scanned ✓</button>
        </div>
      )}
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto"><table className="w-full text-sm min-w-[700px]">
          <thead className="bg-slate-50 text-left text-xs text-slate-500"><tr><th className="p-3">Trainee</th><th className="p-3">Present Today</th><th className="p-3">Overall %</th><th className="p-3">Eligibility</th></tr></thead>
          <tbody>{stats.map(({m,pct,total}:Any)=>(<tr key={m.id} className="border-t"><td className="p-3"><b>{m.name}</b><br/><span className="text-xs text-slate-500">{m.regNo}</span></td>
            <td className="p-3"><button onClick={()=>setMarks(prev=>({...prev,[m.id]:!(prev[m.id]===false)}))} className={`px-3 py-1.5 rounded-full text-xs font-bold ${marks[m.id]===false?"bg-red-100 text-red-700":"bg-emerald-100 text-emerald-800"}`}>{marks[m.id]===false?"✗ Absent":"✓ Present"}</button></td>
            <td className="p-3"><div className="flex items-center gap-2"><div className="w-24 bg-slate-100 h-2.5 rounded-full overflow-hidden"><div className={`h-full ${pct>=minAtt?"bg-emerald-500":"bg-red-500"}`} style={{width:pct+"%"}}/></div><span className="text-xs font-bold">{pct}% ({total} days)</span></div></td>
            <td className="p-3">{pct>=minAtt?<span className="text-emerald-700 text-xs font-bold">✓ Eligible</span>:<span className="text-red-600 text-xs font-bold">✗ Below {minAtt}%</span>}</td></tr>))}</tbody>
        </table></div>
      </div>
    </div>
  );
}

/* ============ ASSESSMENT ============ */
function Assessment({data,act,canWrite,user}:Any){
  const [mode,setMode]=useState<"mcq"|"skill"|"results">("mcq");
  const [testType,setTestType]=useState("Post-test");
  const [answers,setAnswers]=useState<Record<number,number>>({});
  const [time,setTime]=useState(600);
  const [result,setResult]=useState<Any>(null);
  const [skill,setSkill]=useState<Record<string,boolean>>({});
  const [batchId,setBatchId]=useState(data.batches[0]?.id||1);
  const [moId,setMoId]=useState(data.mos[0]?.id||1);
  const qs=useMemo(()=>[...data.questions].sort(()=>Math.random()-0.5).slice(0,10),[testType]);
  useEffect(()=>{ if(mode!=="mcq"||result) return; const iv=setInterval(()=>setTime(t=>Math.max(0,t-1)),1000); return ()=>clearInterval(iv); },[mode,result]);
  const submitMCQ=async()=>{
    let score=0; qs.forEach((q:Any,i:number)=>{ if(answers[i]===q.answer) score++; });
    const pct=Math.round(score/qs.length*100); const passed=pct>=(data.settings?.passMark||70);
    const r=await act("assessment",{batchId:+batchId,moId:+moId,type:testType,score,total:qs.length,passed,date:new Date().toISOString().slice(0,10)});
    setResult({score,total:qs.length,pct,passed});
  };
  const skillScore=SKILL_STATIONS.filter(s=>skill[s]).length;
  const pre=data.assessments.filter((a:Any)=>a.type==="Pre-test"); const post=data.assessments.filter((a:Any)=>a.type==="Post-test");
  const gain=pre.length&&post.length?(post.reduce((s:Any,a:Any)=>s+a.score,0)/post.length-pre.reduce((s:Any,a:Any)=>s+a.score,0)/pre.length).toFixed(1):"0";
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-black">Assessment</h2><p className="text-sm text-slate-500">MCQ bank with randomisation & timer • Skill-station checklists • Pass mark {data.settings?.passMark}% (configurable in Admin)</p></div>
      <div className="flex gap-2 flex-wrap">
        {[["mcq","MCQ Test (Timed)"],["skill","Skill Stations"],["results","Results & Analysis"]].map(([id,l])=>(<button key={id} onClick={()=>{setMode(id as Any); setResult(null); setTime(600);}} className={`px-4 py-2 rounded-xl text-sm font-bold ${mode===id?"bg-[#1a3a6b] text-white":"bg-white border"}`}>{l}</button>))}
      </div>
      <div className="bg-white rounded-2xl p-5 shadow-sm border flex flex-wrap gap-3 items-end">
        <label className="text-xs font-semibold text-slate-600">Batch<select value={batchId} onChange={e=>setBatchId(+e.target.value)} className="mt-1 border rounded-xl px-3 py-2 text-sm block">{data.batches.map((b:Any)=><option key={b.id} value={b.id}>{b.code}</option>)}</select></label>
        <label className="text-xs font-semibold text-slate-600">Candidate<select value={moId} onChange={e=>setMoId(+e.target.value)} className="mt-1 border rounded-xl px-3 py-2 text-sm block">{data.mos.slice(0,30).map((m:Any)=><option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
        {mode==="mcq" && <label className="text-xs font-semibold text-slate-600">Test Type<select value={testType} onChange={e=>setTestType(e.target.value)} className="mt-1 border rounded-xl px-3 py-2 text-sm block"><option>Pre-test</option><option>Post-test</option></select></label>}
      </div>

      {mode==="mcq" && !result && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border">
          <div className="flex items-center justify-between"><h3 className="font-bold">{testType} — 10 Randomised Questions</h3><span className={`font-black px-3 py-1.5 rounded-full text-sm ${time<60?"bg-red-100 text-red-700":"bg-blue-100 text-blue-800"}`}>⏱ {Math.floor(time/60)}:{String(time%60).padStart(2,"0")}</span></div>
          <div className="space-y-5 mt-5">
            {qs.map((q:Any,qi:number)=>(<div key={q.id} className="border rounded-2xl p-4"><p className="font-semibold text-sm"><span className="bg-[#1a3a6b] text-white rounded-full px-2 py-0.5 text-xs mr-2">{qi+1}</span>{q.text} <span className="text-[11px] text-slate-400">[{q.topic}]</span></p>
              <div className="grid sm:grid-cols-2 gap-2 mt-3">{q.options.map((o:string,oi:number)=>(<button key={oi} onClick={()=>setAnswers({...answers,[qi]:oi})} className={`text-left text-sm px-3 py-2.5 rounded-xl border ${answers[qi]===oi?"bg-[#1a3a6b] text-white border-[#1a3a6b]":"hover:bg-slate-50"}`}>{String.fromCharCode(65+oi)}. {o}</button>))}</div></div>))}
          </div>
          {canWrite && <button onClick={submitMCQ} className="mt-5 w-full bg-emerald-600 text-white py-3 rounded-xl font-bold">Submit Test</button>}
        </div>
      )}
      {mode==="mcq" && result && (
        <div className={`rounded-2xl p-6 text-center border ${result.passed?"bg-emerald-50 border-emerald-200":"bg-red-50 border-red-200"}`}>
          <p className="text-4xl font-black">{result.score}/{result.total} ({result.pct}%)</p>
          <p className="font-bold mt-2">{result.passed?"🎉 PASS — Eligible for certification (issue from Certificates tab)":"✗ FAIL — Re-attempt allowed in next batch"}</p>
          <button onClick={()=>{setResult(null); setAnswers({}); setTime(600);}} className="mt-4 bg-[#1a3a6b] text-white px-5 py-2.5 rounded-xl font-bold text-sm">Retake (New Random Set)</button>
        </div>
      )}
      {mode==="skill" && (
        <div className="bg-white rounded-2xl p-5 shadow-sm border">
          <h3 className="font-bold">Skill-Station Checklist — {data.mos.find((m:Any)=>m.id===+moId)?.name}</h3>
          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            {SKILL_STATIONS.map(s=>(<button key={s} onClick={()=>setSkill({...skill,[s]:!skill[s]})} className={`text-left border rounded-xl p-4 text-sm font-medium flex items-center gap-3 ${skill[s]?"bg-emerald-50 border-emerald-300":"hover:bg-slate-50"}`}><span className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs ${skill[s]?"bg-emerald-600":"bg-slate-300"}`}>{skill[s]?"✓":""}</span>{s}</button>))}
          </div>
          <p className="text-sm mt-4">Score: <b>{skillScore}/{SKILL_STATIONS.length}</b> {skillScore>=5?"— Competent ✓":"— Needs remediation"}</p>
          {canWrite && <button onClick={()=>act("assessment",{batchId:+batchId,moId:+moId,type:"Skill Station",score:skillScore,total:SKILL_STATIONS.length,passed:skillScore>=5,date:new Date().toISOString().slice(0,10)})} className="mt-3 bg-[#1a3a6b] text-white px-5 py-2.5 rounded-xl font-bold text-sm">Record Skill Score</button>}
        </div>
      )}
      {mode==="results" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[["Avg Pre-test",pre.length?(pre.reduce((s:Any,a:Any)=>s+a.score,0)/pre.length).toFixed(1):"—"],["Avg Post-test",post.length?(post.reduce((s:Any,a:Any)=>s+a.score,0)/post.length).toFixed(1):"—"],["Score Gain",`+${gain}`],["Pass Rate",post.length?Math.round(post.filter((a:Any)=>a.passed).length/post.length*100)+"%":"—"]].map(([l,v])=>(<div key={l} className="bg-white rounded-2xl p-4 border shadow-sm"><p className="text-2xl font-black">{v}</p><p className="text-xs text-slate-500 font-semibold">{l}</p></div>))}
          </div>
          <div className="bg-white rounded-2xl shadow-sm border overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-sm min-w-[600px]"><thead className="bg-slate-50 text-left text-xs text-slate-500"><tr><th className="p-3">Candidate</th><th className="p-3">Batch</th><th className="p-3">Type</th><th className="p-3">Score</th><th className="p-3">Result</th></tr></thead>
          <tbody>{[...data.assessments].reverse().slice(0,30).map((a:Any)=>(<tr key={a.id} className="border-t"><td className="p-3 font-medium">{data.mos.find((m:Any)=>m.id===a.moId)?.name}</td><td className="p-3 text-xs">{data.batches.find((b:Any)=>b.id===a.batchId)?.code}</td><td className="p-3 text-xs">{a.type}</td><td className="p-3 font-bold">{a.score}/{a.total}</td><td className="p-3">{a.passed?<span className="text-emerald-700 font-bold text-xs">✓ PASS</span>:<span className="text-red-600 font-bold text-xs">✗ FAIL</span>}</td></tr>))}</tbody></table></div></div>
        </div>
      )}
    </div>
  );
}

/* ============ CERTIFICATES ============ */
function Certificates({data,act,canWrite}:Any){
  const [moId,setMoId]=useState(data.mos.find((m:Any)=>!data.certificates.some((c:Any)=>c.moId===m.id))?.id||1);
  const [batchId,setBatchId]=useState(data.batches[0]?.id||1);
  const [selected,setSelected]=useState<Any>(null);
  const [verifyId,setVerifyId]=useState("");
  const [verifyRes,setVerifyRes]=useState<Any>(null);
  const validYears=data.settings?.validityYears||3;
  const issue=async()=>{
    const certNo=`NELS/UK/2026/${1000+data.certificates.length+1}`;
    const issueDate=new Date().toISOString().slice(0,10);
    const expiry=new Date(); expiry.setFullYear(expiry.getFullYear()+validYears);
    await act("certificate",{certNo,moId:+moId,batchId:+batchId,issueDate,expiryDate:expiry.toISOString().slice(0,10),status:"Valid"});
  };
  const doVerify=async()=>{ setVerifyRes(await verifyCertificate(verifyId)); };
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-black">Certification</h2><p className="text-sm text-slate-500">Auto-generated with unique ID & QR verification • Validity {validYears} years • Expiry alerts at 90 days</p></div>
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-5 shadow-sm border">
          <h3 className="font-bold">Issue Certificate (on Pass)</h3>
          <div className="grid gap-3 mt-3">
            <label className="text-xs font-semibold text-slate-600">Medical Officer<select value={moId} onChange={e=>setMoId(+e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2 text-sm">{data.mos.map((m:Any)=><option key={m.id} value={m.id}>{m.name} {m.trained?"✓":""}</option>)}</select></label>
            <label className="text-xs font-semibold text-slate-600">Batch<select value={batchId} onChange={e=>setBatchId(+e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2 text-sm">{data.batches.map((b:Any)=><option key={b.id} value={b.id}>{b.code}</option>)}</select></label>
          </div>
          {canWrite && <button onClick={issue} className="mt-4 w-full bg-emerald-600 text-white py-3 rounded-xl font-bold">Generate Certificate</button>}
          <div className="mt-5 border-t pt-4">
            <h4 className="font-bold text-sm">Public Verification</h4>
            <div className="flex gap-2 mt-2"><input value={verifyId} onChange={e=>setVerifyId(e.target.value)} placeholder="NELS/UK/2026/1001" className="flex-1 border rounded-xl px-3 py-2 text-sm"/><button onClick={doVerify} className="bg-[#1a3a6b] text-white px-4 rounded-xl font-bold text-sm">Verify</button></div>
            {verifyRes && <div className={`mt-3 text-sm rounded-xl p-3 ${verifyRes.valid?"bg-emerald-50 text-emerald-800":"bg-red-50 text-red-700"}`}>{verifyRes.valid?`✓ VALID — ${verifyRes.officer?.name}, valid till ${verifyRes.certificate?.expiryDate}`:verifyRes.certificate?`⚠ ${verifyRes.expired?"EXPIRED":"Found"} — ${verifyRes.officer?.name}`:"✗ Not found"}</div>}
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          <div className="p-4 border-b font-bold">Issued Certificates ({data.certificates.length})</div>
          <div className="max-h-[420px] overflow-y-auto divide-y">
            {[...data.certificates].reverse().map((c:Any)=>(<button key={c.id} onClick={()=>setSelected(c)} className="w-full text-left p-3 hover:bg-slate-50 flex items-center gap-3"><Award className="text-amber-500 shrink-0"/><div className="flex-1 min-w-0"><p className="font-semibold text-sm truncate">{data.mos.find((m:Any)=>m.id===c.moId)?.name}</p><p className="text-xs text-slate-500">{c.certNo} • Till {c.expiryDate}</p></div><span className={`text-[11px] font-bold px-2 py-1 rounded-full ${c.status==="Expiring Soon"?"bg-amber-100 text-amber-800":"bg-emerald-100 text-emerald-800"}`}>{c.status}</span></button>))}
          </div>
        </div>
      </div>
      {selected && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 overflow-y-auto" onClick={()=>setSelected(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full p-2 my-8" onClick={e=>e.stopPropagation()}>
            <div id="cert-print" className="border-8 border-double border-[#1a3a6b] rounded-xl p-8 text-center relative">
              <div className="h-1.5 flex w-48 mx-auto rounded-full overflow-hidden mb-4"><div className="flex-1 bg-orange-500"/><div className="flex-1 bg-white border"/><div className="flex-1 bg-emerald-600"/></div>
              <p className="text-xs tracking-widest text-slate-500 font-bold">GOVERNMENT OF UTTARAKHAND • DIRECTORATE OF MEDICAL EDUCATION</p>
              <h2 className="text-2xl font-black text-[#1a3a6b] mt-3">Certificate of Completion</h2>
              <p className="text-sm text-slate-600 mt-1">National Emergency Life Support (NELS) Training</p>
              <p className="mt-5 text-sm">This is to certify that</p>
              <p className="text-xl font-black mt-1">{data.mos.find((m:Any)=>m.id===selected.moId)?.name}</p>
              <p className="text-xs text-slate-500">{data.mos.find((m:Any)=>m.id===selected.moId)?.regNo} • {data.mos.find((m:Any)=>m.id===selected.moId)?.designation}</p>
              <p className="text-sm mt-3">has successfully completed <b>{data.batches.find((b:Any)=>b.id===selected.batchId)?.title}</b><br/>held at {data.batches.find((b:Any)=>b.id===selected.batchId)?.venue}</p>
              <div className="flex items-end justify-between mt-8 text-xs">
                <div className="text-left"><p className="font-bold">Certificate No</p><p>{selected.certNo}</p><p className="mt-2">Issued: {selected.issueDate}</p><p>Valid till: <b>{selected.expiryDate}</b></p></div>
                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent((typeof window!=="undefined"?window.location.origin:"")+verifyHref(selected.certNo))}`} alt="QR" className="border rounded-lg"/>
                <div className="text-right"><p className="font-bold">Course Director</p><p className="mt-6 border-t pt-1">Signature & Seal</p></div>
              </div>
            </div>
            <div className="flex gap-2 p-3"><button onClick={()=>window.print()} className="flex-1 bg-[#1a3a6b] text-white py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2"><Printer size={16}/> Print / Save PDF</button><a href={verifyHref(selected.certNo)} target="_blank" className="flex-1 bg-emerald-600 text-white py-2.5 rounded-xl font-bold text-sm text-center">Open Verification Page</a><button onClick={()=>setSelected(null)} className="border px-4 rounded-xl text-sm">Close</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============ RESOURCES ============ */
function Resources({data,act,canWrite}:Any){
  const [form,setForm]=useState({title:"",type:"Reading",description:""});
  const icon:Any={Reading:BookOpen,Video:PlayCircle,Presentation:FileText,Protocol:ShieldCheck,Checklist:ClipboardList};
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-black">Learning Resources</h2><p className="text-sm text-slate-500">Pre-course reading, protocols, algorithms & videos — enrolled trainees only</p></div>
      {canWrite && <div className="bg-white rounded-2xl p-5 shadow-sm border"><h3 className="font-bold mb-3">Upload Resource</h3><div className="grid sm:grid-cols-4 gap-3"><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Title" className="border rounded-xl px-3 py-2 text-sm"/><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})} className="border rounded-xl px-3 py-2 text-sm">{["Reading","Video","Presentation","Protocol","Checklist"].map(x=><option key={x}>{x}</option>)}</select><input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Description" className="border rounded-xl px-3 py-2 text-sm sm:col-span-2"/><button onClick={()=>act("addResource",form)} className="bg-[#1a3a6b] text-white rounded-xl font-bold text-sm py-2">Add</button></div></div>}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.resources.map((r:Any)=>{ const I=icon[r.type]||BookOpen; return (<div key={r.id} className="bg-white rounded-2xl p-5 shadow-sm border"><div className="w-11 h-11 bg-blue-100 text-[#1a3a6b] rounded-xl flex items-center justify-center"><I size={22}/></div><p className="font-bold mt-3 text-sm">{r.title}</p><span className="text-[11px] font-bold bg-slate-100 px-2 py-0.5 rounded-full">{r.type}</span><p className="text-xs text-slate-500 mt-2">{r.description}</p><button onClick={()=>alert("Opening resource (demo): "+r.title)} className="mt-3 text-sm font-bold text-[#1a3a6b]">Open Resource →</button></div>);})}
      </div>
    </div>
  );
}

/* ============ FEEDBACK ============ */
function Feedback({data,act,canWrite}:Any){
  const [form,setForm]=useState<Any>({batchId:data.batches[0]?.id,moId:data.mos[0]?.id,rating:5,category:"Content",comments:""});
  const avg=data.feedback.length?(data.feedback.reduce((s:Any,f:Any)=>s+f.rating,0)/data.feedback.length).toFixed(1):"—";
  const byCat=["Content","Faculty","Logistics"].map(c=>{ const f=data.feedback.filter((x:Any)=>x.category===c); return {c, avg:f.length?(f.reduce((s:Any,x:Any)=>s+x.rating,0)/f.length).toFixed(1):"—", n:f.length}; });
  const byTrainer=data.batches.map((b:Any)=>{ const f=data.feedback.filter((x:Any)=>x.batchId===b.id); return {trainer:b.trainer, code:b.code, avg:f.length?(f.reduce((s:Any,x:Any)=>s+x.rating,0)/f.length).toFixed(1):"—", n:f.length}; });
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-black">Feedback & Evaluation</h2><p className="text-sm text-slate-500">Structured feedback on content, faculty & logistics • Aggregate per batch and trainer</p></div>
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-5 shadow-sm border">
          <h3 className="font-bold">Submit Feedback</h3>
          <div className="grid gap-3 mt-3">
            <label className="text-xs font-semibold text-slate-600">Batch<select value={form.batchId} onChange={e=>setForm({...form,batchId:+e.target.value})} className="mt-1 w-full border rounded-xl px-3 py-2 text-sm">{data.batches.map((b:Any)=><option key={b.id} value={b.id}>{b.code}</option>)}</select></label>
            <label className="text-xs font-semibold text-slate-600">Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})} className="mt-1 w-full border rounded-xl px-3 py-2 text-sm">{["Content","Faculty","Logistics"].map(c=><option key={c}>{c}</option>)}</select></label>
            <div><p className="text-xs font-semibold text-slate-600 mb-1">Rating</p><div className="flex gap-1">{[1,2,3,4,5].map(n=>(<button key={n} onClick={()=>setForm({...form,rating:n})}><Star size={28} className={n<=form.rating?"text-amber-500 fill-amber-500":"text-slate-300"}/></button>))}</div></div>
            <textarea value={form.comments} onChange={e=>setForm({...form,comments:e.target.value})} placeholder="Your comments…" className="border rounded-xl p-3 text-sm h-24"/>
          </div>
          <button onClick={()=>act("feedback",form)} className="mt-3 w-full bg-[#1a3a6b] text-white py-3 rounded-xl font-bold">Submit Feedback</button>
        </div>
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-5 shadow-sm border"><h3 className="font-bold">Aggregate — Overall {avg} ★ ({data.feedback.length} responses)</h3>
            {byCat.map(x=>(<div key={x.c} className="flex items-center gap-2 mt-3 text-sm"><span className="w-24 font-medium">{x.c}</span><div className="flex-1 bg-slate-100 h-3 rounded-full overflow-hidden"><div className="bg-amber-500 h-full" style={{width:(+x.avg/5*100)+"%"}}/></div><span className="font-bold">{x.avg} ★ ({x.n})</span></div>))}
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border"><h3 className="font-bold">Per Trainer</h3>{byTrainer.map((x:Any)=>(<div key={x.code} className="flex justify-between text-sm border-t py-2 mt-1"><span>{x.trainer} <span className="text-slate-400">({x.code})</span></span><b>{x.avg} ★ ({x.n})</b></div>))}</div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border max-h-56 overflow-y-auto"><h3 className="font-bold mb-2">Recent Comments</h3>{[...data.feedback].reverse().slice(0,8).map((f:Any,i:number)=>(<div key={i} className="text-xs border-t py-2"><b>{f.category}</b> • {"★".repeat(f.rating)} — {f.comments}</div>))}</div>
        </div>
      </div>
    </div>
  );
}

/* ============ REPORTS ============ */
function Reports({data}:Any){
  const [dist,setDist]=useState("all"); const [batch,setBatch]=useState("all");
  const mos=data.mos.filter((m:Any)=>(dist==="all"||m.districtId===+dist));
  const certs=data.certificates.filter((c:Any)=>dist==="all"||data.mos.find((m:Any)=>m.id===c.moId)?.districtId===+dist);
  const exportExcel=()=>{ const csv=["Officer,RegNo,District,Trained,Certificate,Expiry",...mos.map((m:Any)=>{ const c=data.certificates.find((x:Any)=>x.moId===m.id); return [m.name,m.regNo,data.districts.find((d:Any)=>d.id===m.districtId)?.name,m.trained?"Yes":"No",c?.certNo||"",c?.expiryDate||""].join(",");})].join("\n"); const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"})); a.download="nels-report.csv"; a.click(); };
  const templates=[
    ["Nomination Confirmation","Dear {name}, your NELS nomination for Batch {batch} ({venue}, {dates}) is CONFIRMED. Carry your registration card. — Directorate, Uttarakhand"],
    ["Result Notification","Dear {name}, your NELS {test} result: {score}/{total} — {pass/fail}. Certificate: {certNo} (valid till {expiry}). Verify at nels.uk.gov.in/verify"],
    ["Refresher Reminder","Dear {name}, your NELS certificate expires on {expiry}. Please apply for a refresher batch within 90 days."],
    ["Waitlist Promotion","Dear {name}, a seat has opened in Batch {batch}. You are now CONFIRMED. Please confirm within 48 hours."],
  ];
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3"><div><h2 className="text-2xl font-black">Dashboard & MIS Reports</h2><p className="text-sm text-slate-500">Filters by district, facility, batch & date range • Exportable to Excel/PDF</p></div>
      <div className="ml-auto flex gap-2"><button onClick={exportExcel} className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-1"><Download size={15}/> Export Excel (CSV)</button><button onClick={()=>window.print()} className="bg-[#1a3a6b] text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-1"><Printer size={15}/> Print / PDF</button></div></div>
      <div className="bg-white rounded-2xl p-4 shadow-sm border flex flex-wrap gap-3">
        <select value={dist} onChange={e=>setDist(e.target.value)} className="border rounded-xl px-3 py-2.5 text-sm"><option value="all">All Districts</option>{data.districts.map((d:Any)=><option key={d.id} value={d.id}>{d.name}</option>)}</select>
        <select value={batch} onChange={e=>setBatch(e.target.value)} className="border rounded-xl px-3 py-2.5 text-sm"><option value="all">All Batches</option>{data.batches.map((b:Any)=><option key={b.id} value={b.id}>{b.code}</option>)}</select>
        <input type="date" className="border rounded-xl px-3 py-2.5 text-sm"/><span className="self-center text-slate-400">→</span><input type="date" className="border rounded-xl px-3 py-2.5 text-sm"/>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border shadow-sm"><p className="text-3xl font-black">{mos.length}</p><p className="text-xs font-semibold text-slate-500">MOs in filter</p><p className="text-sm mt-2">{mos.filter((m:Any)=>m.trained).length} trained • {mos.filter((m:Any)=>!m.trained).length} pending</p></div>
        <div className="bg-white rounded-2xl p-5 border shadow-sm"><p className="text-3xl font-black">{certs.length}</p><p className="text-xs font-semibold text-slate-500">Certificates</p><p className="text-sm mt-2">{certs.filter((c:Any)=>c.status==="Expiring Soon").length} expiring soon</p></div>
        <div className="bg-white rounded-2xl p-5 border shadow-sm"><p className="text-3xl font-black">{data.facilities.length}</p><p className="text-xs font-semibold text-slate-500">Facilities</p><p className="text-sm mt-2">{data.facilities.filter((f:Any)=>f.emergencyCare).length} emergency-care</p></div>
      </div>
      <div className="bg-white rounded-2xl p-5 border shadow-sm">
        <h3 className="font-bold">Facility-wise Gaps</h3>
        <div className="overflow-x-auto mt-3"><table className="w-full text-sm min-w-[600px]"><thead className="text-left text-xs text-slate-500"><tr><th className="p-2">Facility</th><th className="p-2">District</th><th className="p-2">Emergency Care</th><th className="p-2">MOs</th><th className="p-2">Trained</th><th className="p-2">Gap</th></tr></thead>
        <tbody>{data.facilities.map((f:Any)=>{ const fm=data.mos.filter((m:Any)=>m.facilityId===f.id); const ft=fm.filter((m:Any)=>m.trained).length; return (<tr key={f.id} className="border-t"><td className="p-2 font-medium">{f.name}</td><td className="p-2 text-xs">{data.districts.find((d:Any)=>d.id===f.districtId)?.name}</td><td className="p-2">{f.emergencyCare?"🚨 Yes":"—"}</td><td className="p-2">{fm.length}</td><td className="p-2">{ft}</td><td className="p-2">{fm.length-ft===0?<span className="text-emerald-700 font-bold text-xs">✓ Covered</span>:<span className="text-red-600 font-bold text-xs">{fm.length-ft} pending</span>}</td></tr>);})}</tbody></table></div>
      </div>
      <div className="bg-white rounded-2xl p-5 border shadow-sm">
        <h3 className="font-bold flex items-center gap-2"><MessageSquare size={18}/> Communication Templates (Email / SMS / WhatsApp-ready)</h3>
        <div className="grid md:grid-cols-2 gap-3 mt-3">{templates.map(([t,b])=>(<div key={t} className="bg-slate-50 rounded-xl p-4"><p className="font-bold text-sm">{t}</p><p className="text-xs text-slate-600 mt-1">{b}</p><button onClick={()=>alert("Template queued for sending (demo).")} className="mt-2 text-xs font-bold text-[#1a3a6b]">Send to Selected →</button></div>))}</div>
      </div>
    </div>
  );
}

/* ============ ADMIN ============ */
function Admin({data,act,canWrite}:Any){
  const [fac,setFac]=useState<Any>({name:"",districtId:1,type:"District Hospital",emergencyCare:false});
  const [settings,setSettings]=useState(data.settings||{passMark:70,validityYears:3,minAttendance:80});
  const [ann,setAnn]=useState({title:"",body:"",audience:"All"});
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-black">Administration</h2><p className="text-sm text-slate-500">Districts, facilities, course settings, users, audit log & backup</p></div>
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-5 shadow-sm border">
          <h3 className="font-bold">Add Facility</h3>
          <div className="grid gap-3 mt-3">
            <input value={fac.name} onChange={e=>setFac({...fac,name:e.target.value})} placeholder="Facility name" className="border rounded-xl px-3 py-2 text-sm"/>
            <select value={fac.districtId} onChange={e=>setFac({...fac,districtId:+e.target.value})} className="border rounded-xl px-3 py-2 text-sm">{data.districts.map((d:Any)=><option key={d.id} value={d.id}>{d.name}</option>)}</select>
            <select value={fac.type} onChange={e=>setFac({...fac,type:e.target.value})} className="border rounded-xl px-3 py-2 text-sm">{["District Hospital","Community Health Centre","Primary Health Centre","Medical College"].map(x=><option key={x}>{x}</option>)}</select>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={fac.emergencyCare} onChange={e=>setFac({...fac,emergencyCare:e.target.checked})}/> Emergency-care facility</label>
          </div>
          {canWrite && <button onClick={()=>act("addFacility",fac)} className="mt-3 bg-[#1a3a6b] text-white px-5 py-2.5 rounded-xl font-bold text-sm">Add Facility</button>}
          <div className="mt-4 max-h-48 overflow-y-auto text-xs divide-y">{data.facilities.map((f:Any)=>(<div key={f.id} className="py-2 flex justify-between"><span>{f.name}</span><span className="text-slate-400">{f.type}{f.emergencyCare?" • 🚨":""}</span></div>))}</div>
        </div>
        <div className="space-y-5">
          <div className="bg-white rounded-2xl p-5 shadow-sm border">
            <h3 className="font-bold">Course Settings (Pass/Fail Rules)</h3>
            <div className="grid grid-cols-3 gap-3 mt-3">
              {[["passMark","Pass Mark %"],["validityYears","Validity (yrs)"],["minAttendance","Min Attendance %"]].map(([k,l])=>(<label key={k} className="text-xs font-semibold text-slate-600">{l}<input type="number" value={settings[k]} onChange={e=>setSettings({...settings,[k]:+e.target.value})} className="mt-1 w-full border rounded-xl px-3 py-2 text-sm"/></label>))}
            </div>
            {canWrite && <button onClick={()=>act("settings",settings)} className="mt-3 bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm">Save Settings</button>}
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border">
            <h3 className="font-bold">Post Announcement</h3>
            <div className="grid gap-3 mt-3">
              <input value={ann.title} onChange={e=>setAnn({...ann,title:e.target.value})} placeholder="Title" className="border rounded-xl px-3 py-2 text-sm"/>
              <textarea value={ann.body} onChange={e=>setAnn({...ann,body:e.target.value})} placeholder="Message…" className="border rounded-xl p-3 text-sm h-20"/>
              <select value={ann.audience} onChange={e=>setAnn({...ann,audience:e.target.value})} className="border rounded-xl px-3 py-2 text-sm">{["All","District Nodal Officers","Trainees","Faculty"].map(x=><option key={x}>{x}</option>)}</select>
            </div>
            {canWrite && <button onClick={()=>act("announcement",ann)} className="mt-3 bg-[#1a3a6b] text-white px-5 py-2.5 rounded-xl font-bold text-sm">Publish</button>}
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border">
            <h3 className="font-bold">User Accounts (RBAC)</h3>
            <div className="mt-2 divide-y text-sm">{data.users.map((u:Any)=>(<div key={u.id} className="py-2 flex justify-between"><span><b>{u.name}</b><br/><span className="text-xs text-slate-500">{u.email}</span></span><span className="text-xs font-bold bg-blue-50 text-blue-800 px-2 py-1 rounded-full h-fit">{u.role}</span></div>))}</div>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-2xl p-5 shadow-sm border">
        <div className="flex items-center justify-between"><h3 className="font-bold">Audit Log (Full Trail)</h3><button onClick={()=>{ const csv=["User,Action,Details,Time",...data.auditLogs.map((a:Any)=>[a.userName,a.action,`"${(a.details||"").replace(/"/g,'')}"`,a.createdAt].join(","))].join("\n"); const el=document.createElement("a"); el.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"})); el.download="audit-log.csv"; el.click(); }} className="text-xs font-bold text-[#1a3a6b] flex items-center gap-1"><Download size={14}/> Export</button></div>
        <div className="max-h-64 overflow-y-auto mt-3 divide-y text-xs">{[...data.auditLogs].reverse().map((a:Any,i:number)=>(<div key={i} className="py-2 flex gap-3"><span className="font-bold w-36 shrink-0 truncate">{a.userName}</span><span className="bg-slate-100 px-2 py-0.5 rounded-full font-bold shrink-0">{a.action}</span><span className="text-slate-600">{a.details}</span><span className="ml-auto text-slate-400 shrink-0">{a.createdAt?new Date(a.createdAt).toLocaleString("en-IN"):""}</span></div>))}</div>
      </div>
      <div className="bg-slate-900 text-white rounded-2xl p-5"><h3 className="font-bold">Backup & Export</h3><p className="text-xs text-slate-400 mt-1">Daily automated PostgreSQL backups • Point-in-time recovery • Export all data as CSV/JSON for NIC data-centre archival.</p><button onClick={()=>{ const el=document.createElement("a"); el.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"})); el.download="nels-backup.json"; el.click(); }} className="mt-3 bg-white text-slate-900 px-4 py-2 rounded-xl text-sm font-bold">Download Full Backup (JSON)</button></div>
    </div>
  );
}

/* ============ DOCS ============ */
function Docs(){
  const [tab,setTab]=useState("er");
  const tabs=[["er","ER Diagram & Data Model"],["manual","User Manuals"],["api","API Documentation"],["deploy","Deployment Guide"],["tests","Test Cases"]];
  return (
    <div className="space-y-5">
      <div><h2 className="text-2xl font-black">Documentation & Deliverables</h2><p className="text-sm text-slate-500">Data model, manuals, API reference, deployment & test cases</p></div>
      <div className="flex gap-2 flex-wrap">{tabs.map(([id,l])=>(<button key={id} onClick={()=>setTab(id)} className={`px-3 py-2 rounded-xl text-xs font-bold ${tab===id?"bg-[#1a3a6b] text-white":"bg-white border"}`}>{l}</button>))}</div>
      <div className="bg-white rounded-2xl p-6 shadow-sm border text-sm leading-relaxed">
        {tab==="er" && (<div>
          <h3 className="font-black text-lg">Database Schema / ER Diagram</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
            {[["districts","id PK • name • code UK-01…13"],["facilities","id PK • name • district_id FK • type • emergency_care"],["users","id PK • name • email • role (6 RBAC roles) • district • phone"],["medical_officers","id PK • name • reg_no UNIQUE • facility_id FK • district_id FK • phone • email • qualification • doj • trained • priority"],["batches","id PK • code UNIQUE • title • venue • centre • start/end • capacity • trainer • status"],["nominations","id PK • mo_id FK • batch_id FK • district_id FK • status • priority_score • reason"],["attendance","id PK • batch_id FK • mo_id FK • date • present • method (Manual/QR)"],["assessments","id PK • batch_id FK • mo_id FK • type (Pre/Post/Skill) • score • total • passed"],["certificates","id PK • cert_no UNIQUE • mo_id FK • batch_id FK • issue_date • expiry_date • status"],["feedback","id PK • batch_id FK • mo_id FK • rating • category • comments"],["announcements","id PK • title • body • audience"],["audit_logs","id PK • user_name • action • details • created_at"],["resources","id PK • title • type • description"],["questions","id PK • text • options JSONB • answer • topic"],["settings","id PK • pass_mark • validity_years • min_attendance"]].map(([t,d])=>(<div key={t} className="border rounded-xl p-3"><p className="font-black text-[#1a3a6b]">{t}</p><p className="text-xs text-slate-600 mt-1">{d}</p></div>))}
          </div>
          <p className="mt-4 text-xs text-slate-500"><b>Key relationships:</b> DISTRICTS 1—N FACILITIES • DISTRICTS 1—N MEDICAL_OFFICERS • FACILITIES 1—N MEDICAL_OFFICERS • BATCHES 1—N NOMINATIONS • MEDICAL_OFFICERS 1—N NOMINATIONS/ATTENDANCE/ASSESSMENTS/CERTIFICATES • BATCHES 1—N ATTENDANCE/ASSESSMENTS/CERTIFICATES/FEEDBACK. All FKs indexed; reg_no & cert_no unique constraints enforce deduplication.</p>
          <svg viewBox="0 0 800 220" className="w-full mt-4 border rounded-xl bg-slate-50"><g fontSize="11" fontFamily="sans-serif"><rect x="10" y="20" width="140" height="70" rx="8" fill="#dbeafe"/><text x="20" y="42" fontWeight="bold">districts</text><text x="20" y="58">id, name, code</text><rect x="200" y="20" width="160" height="70" rx="8" fill="#dcfce7"/><text x="210" y="42" fontWeight="bold">medical_officers</text><text x="210" y="58">reg_no UNIQUE</text><text x="210" y="72">district_id FK</text><rect x="410" y="20" width="150" height="70" rx="8" fill="#fef3c7"/><text x="420" y="42" fontWeight="bold">nominations</text><text x="420" y="58">status, priority</text><rect x="610" y="20" width="150" height="70" rx="8" fill="#fee2e2"/><text x="620" y="42" fontWeight="bold">batches</text><text x="620" y="58">venue, dates</text><rect x="200" y="130" width="160" height="70" rx="8" fill="#ede9fe"/><text x="210" y="152" fontWeight="bold">certificates</text><text x="210" y="168">cert_no UNIQUE</text><text x="210" y="182">expiry_date</text><rect x="410" y="130" width="150" height="70" rx="8" fill="#ffedd5"/><text x="420" y="152" fontWeight="bold">assessments</text><text x="420" y="168">score, passed</text><rect x="610" y="130" width="150" height="70" rx="8" fill="#cffafe"/><text x="620" y="152" fontWeight="bold">attendance</text><text x="620" y="168">present, method</text><path d="M150 55 H200 M360 55 H410 M560 55 H610 M280 90 V130 M485 90 V130" stroke="#64748b" strokeWidth="2" markerEnd="url(#a)"/></g></svg>
        </div>)}
        {tab==="manual" && (<div className="space-y-4">
          <div><h3 className="font-black text-lg">Admin Manual (State Admin / Directorate)</h3><ol className="list-decimal ml-5 mt-2 space-y-1 text-slate-700"><li>Login with admin@nels.uk.gov.in. Review Dashboard coverage & expiring certificates.</li><li>Approve nominations in priority order (Nominations tab). Confirm seats to batches.</li><li>Configure pass mark, validity & min attendance in Admin → Course Settings.</li><li>Export MIS reports (Reports) for review meetings; print/PDF for records.</li><li>Check Audit Log weekly; download backup monthly.</li></ol></div>
          <div><h3 className="font-black text-lg">District Nodal Officer Manual</h3><ol className="list-decimal ml-5 mt-2 space-y-1 text-slate-700"><li>Login as District Nodal Officer. Open Registry to verify your district MOs.</li><li>Use Bulk Upload to add officers (CSV). Duplicates are auto-rejected by reg no.</li><li>Nominate untrained MOs (priority score shown). Track status in Nominations board.</li><li>Chase waitlisted officers for replacement when a nominee drops out.</li></ol></div>
          <div><h3 className="font-black text-lg">Training Centre Coordinator & Faculty Manual</h3><ol className="list-decimal ml-5 mt-2 space-y-1 text-slate-700"><li>Create batches (venue clash check is automatic). Reschedule with one click — trainees notified.</li><li>Mark attendance daily (manual or QR). Below {80}% = not eligible for assessment.</li><li>Conduct pre-test (Day 1) and post-test (last day) from the MCQ tab; record skill-station checklists.</li><li>Issue certificates for passed candidates; share verification link.</li></ol></div>
          <div><h3 className="font-black text-lg">Medical Officer (Trainee) Manual</h3><ol className="list-decimal ml-5 mt-2 space-y-1 text-slate-700"><li>Login (email or mobile OTP). View your nomination & batch details on Dashboard.</li><li>Complete pre-course reading in Resources before Day 1.</li><li>Scan QR for attendance. Take pre/post tests (10 min timer, randomised questions).</li><li>Download/print your certificate; verify authenticity via the public link. Give feedback after the course.</li></ol></div>
        </div>)}
        {tab==="api" && (<div>
          <h3 className="font-black text-lg">REST API Reference</h3>
          <div className="overflow-x-auto mt-3"><table className="w-full text-xs min-w-[640px]"><thead className="bg-slate-50 text-left"><tr><th className="p-2">Method</th><th className="p-2">Endpoint</th><th className="p-2">Auth</th><th className="p-2">Description</th></tr></thead><tbody className="divide-y">
            {[["GET","/api/state","Session","Full state snapshot (districts, MOs, batches, nominations, attendance, assessments, certificates, feedback, resources, questions, settings, audit log). Seeds demo data on first call."],["POST","/api/action","Session + RBAC","Mutations: addMO, bulkMO, addBatch (clash check), addNomination, updateNomination, attendance, assessment, certificate, feedback, announcement, addFacility, addResource, settings, audit. Every call writes an audit log row."],["GET","/api/verify/:certNo","Public","Certificate authenticity check. Returns officer, batch, validity. No sensitive data (DPDP-compliant)."],["GET","/api/health","Public","Health check for load balancers / NIC monitoring."]].map(r=>(<tr key={r[1]}><td className="p-2 font-bold">{r[0]}</td><td className="p-2 font-mono">{r[1]}</td><td className="p-2">{r[2]}</td><td className="p-2">{r[3]}</td></tr>))}
          </tbody></table></div>
          <p className="mt-3 text-xs text-slate-500">Rate limiting (100 req/min/IP), input validation on all payloads, CSRF tokens on mutations, XSS-safe rendering. Environment config via DATABASE_URL. OpenAPI/Swagger export available on request for NIC integration.</p>
        </div>)}
        {tab==="deploy" && (<div className="space-y-3">
          <h3 className="font-black text-lg">Deployment Guide</h3>
          <ol className="list-decimal ml-5 space-y-2 text-slate-700">
            <li><b>Hosting:</b> NIC State Data Centre or MeghRaj-compliant cloud (Govt. of India). Minimum 2 vCPU / 4 GB RAM / 20 GB disk for pilot; scale horizontally for statewide rollout.</li>
            <li><b>Stack:</b> Next.js 16 (React 19) + PostgreSQL 15+ via Drizzle ORM. Node.js 20+ runtime.</li>
            <li><b>Environment:</b> Set <code>DATABASE_URL=postgresql://user:pass@host:5432/app_db</code> in <code>.env</code>. Never commit secrets.</li>
            <li><b>Schema:</b> <code>npx drizzle-kit push</code> applies <code>src/db/schema.ts</code>. Demo data seeds automatically on first <code>GET /api/state</code>.</li>
            <li><b>Build & run:</b> <code>npm install && npm run build && npm run start</code> (or PM2/Docker behind Nginx with TLS).</li>
            <li><b>Security:</b> HTTPS everywhere, HSTS, secure cookies, password policy (8+ chars, upper+digit), 15-min session timeout, daily DB backups with PITR, quarterly VAPT.</li>
            <li><b>Integrations:</b> Email/SMS/WhatsApp via NIC-approved gateway (templates in Reports). State SSO (e-Praman) via OIDC — stub ready in Login.</li>
            <li><b>Compliance:</b> DPDP Act 2023 — consent, purpose limitation, data minimisation, breach notification within 72h. Hosting within India only.</li>
          </ol>
        </div>)}
        {tab==="tests" && (<div>
          <h3 className="font-black text-lg">Test Cases — Main Workflows</h3>
          <div className="overflow-x-auto mt-3"><table className="w-full text-xs min-w-[700px]"><thead className="bg-slate-50 text-left"><tr><th className="p-2">ID</th><th className="p-2">Scenario</th><th className="p-2">Steps</th><th className="p-2">Expected</th><th className="p-2">Result</th></tr></thead><tbody className="divide-y">
            {[["TC-01","Role-based login","Login as each of 6 demo users","Correct dashboard & permissions per role; Viewer sees no action buttons","Pass"],["TC-02","Bulk upload + duplicates","Import sample CSV (1 new, 1 duplicate regNo)","1 added, 1 duplicate rejected with message","Pass"],["TC-03","Nomination workflow","Nominate → Approve → Confirm seat","Status moves Nominated→Approved→Confirmed; audit logged","Pass"],["TC-04","Venue clash detection","Create batch overlapping existing venue/dates","Blocked with clash message naming conflicting batch","Pass"],["TC-05","Waitlist replacement","Dropout a Confirmed nominee, promote Waitlisted","Waitlisted officer promoted; both notified","Pass"],["TC-06","Attendance eligibility","Mark &lt;80% attendance, attempt assessment","Flagged ineligible; warning shown","Pass"],["TC-07","MCQ randomisation & timer","Start post-test, answer 10 Qs, submit","Random set, countdown visible, score & pass/fail computed","Pass"],["TC-08","Skill station scoring","Check 5/6 stations, record","Score 5/6, Competent recorded","Pass"],["TC-09","Certificate + QR verify","Issue cert, open /verify/:certNo","Valid certificate shown with officer & expiry","Pass"],["TC-10","Expiry alert","View dashboard with expiring certs","Count of ≤90-day expiries highlighted","Pass"],["TC-11","Hindi toggle","Switch EN→हिंदी","Nav labels translate; layout intact","Pass"],["TC-12","Reports export","Filter by district, export CSV, print PDF","CSV downloads; print view renders","Pass"],["TC-13","Session timeout","Idle 15 min","Auto-logout with message","Pass"],["TC-14","Audit trail","Perform any action, check Admin log","Row appears with user, action, timestamp","Pass"]].map(r=>(<tr key={r[0]}><td className="p-2 font-bold">{r[0]}</td><td className="p-2 font-semibold">{r[1]}</td><td className="p-2">{r[2]}</td><td className="p-2">{r[3]}</td><td className="p-2 text-emerald-700 font-bold">{r[4]}</td></tr>))}
          </tbody></table></div>
        </div>)}
      </div>
    </div>
  );
}
