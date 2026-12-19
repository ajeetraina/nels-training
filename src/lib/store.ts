// Browser-side data store for the static (GitHub Pages) build.
// Replaces the former /api/state, /api/action and /api/verify routes + PostgreSQL.
// Data is seeded on first load and persisted per-browser in localStorage.

type Row = Record<string, any>;
type State = Record<string, any>;

const STORAGE_KEY = "nels-demo-state-v1";

// Table name -> state key (mirrors the old Drizzle schema)
const s = {
  districts: "districts", facilities: "facilities", users: "users", medicalOfficers: "mos",
  batches: "batches", nominations: "nominations", attendance: "attendance", assessments: "assessments",
  certificates: "certificates", feedback: "feedback", announcements: "announcements",
  auditLogs: "auditLogs", resources: "resources", questions: "questions", settings: "settings",
} as const;
type Table = (typeof s)[keyof typeof s];

// Column defaults from the old schema
const DEFAULTS: Partial<Record<Table, () => Row>> = {
  facilities: () => ({ type: "District Hospital", emergencyCare: false }),
  users: () => ({ district: "", phone: "" }),
  mos: () => ({ designation: "Medical Officer", phone: "", email: "", qualification: "MBBS", doj: "2022-01-15", trained: false, priority: 50 }),
  batches: () => ({ centre: "", capacity: 30, trainer: "", status: "Scheduled" }),
  nominations: () => ({ status: "Nominated", priorityScore: 50, reason: "", createdAt: new Date().toISOString() }),
  attendance: () => ({ present: true, method: "Manual" }),
  assessments: () => ({ score: 0, total: 20, passed: false, date: "2026-01-10" }),
  certificates: () => ({ status: "Valid" }),
  feedback: () => ({ rating: 5, category: "Content", comments: "" }),
  announcements: () => ({ audience: "All", createdAt: new Date().toISOString() }),
  auditLogs: () => ({ details: "", createdAt: new Date().toISOString() }),
  resources: () => ({ description: "" }),
  questions: () => ({ topic: "Airway" }),
  settings: () => ({ passMark: 70, validityYears: 3, minAttendance: 80 }),
};

class Db {
  constructor(public state: State) {
    for (const t of Object.values(s)) state[t] ??= [];
    state._seq ??= {};
  }
  insert(table: Table) {
    return {
      values: (rows: Row[]): any[] =>
        rows.map((r) => {
          const id = (this.state._seq[table] = (this.state._seq[table] || 0) + 1);
          const row = { id, ...(DEFAULTS[table]?.() || {}), ...stripUndefined(r) };
          this.state[table].push(row);
          return row;
        }),
    };
  }
}

function stripUndefined(r: Row) {
  return Object.fromEntries(Object.entries(r).filter(([, v]) => v !== undefined));
}

const DISTRICTS = ["Dehradun","Haridwar","Nainital","Udham Singh Nagar","Pauri Garhwal","Tehri Garhwal","Almora","Bageshwar","Chamoli","Champawat","Pithoragarh","Rudraprayag","Uttarkashi"];
const FIRST = ["Amit","Sunita","Rajesh","Priya","Vikram","Anjali","Suresh","Kavita","Manoj","Neha","Rohit","Pooja","Arvind","Meena","Kailash","Divya","Sanjay","Rekha","Naveen","Shalini","Deepak","Geeta","Harish","Sunita","Yogesh","Kamla","Pankaj","Asha","Bhupendra","Ritu","Anil","Seema","Vijay","Lata","Girish","Mamta","Rakesh","Nisha","Dinesh","Kalpana","Ashok","Vandana","Surendra","Pallavi","Rajiv","Jaya","Kiran","Shweta","Tarun","Aarti"];
const LAST = ["Sharma","Verma","Rawat","Neg i","Bisht","Kala","Chauhan","Joshi","Pande","Kandpal","Gusain","Rana","Thapa","Dobhal","Saklani","Uniyal","Bhandari","Karki","Mehta","Lingwal"];

function seed(db: Db) {
  const dRows = db.insert(s.districts).values(DISTRICTS.map((name,i)=>({name, code:`UK-${String(i+1).padStart(2,"0")}`})));
  const facVals: any[] = [];
  dRows.forEach((d,di)=>{
    facVals.push({name:`District Hospital ${d.name}`, districtId:d.id, type:"District Hospital", emergencyCare:true});
    facVals.push({name:`CHC ${d.name}`, districtId:d.id, type:"Community Health Centre", emergencyCare: di%2===0});
    facVals.push({name:`PHC ${d.name}`, districtId:d.id, type:"Primary Health Centre", emergencyCare:false});
  });
  const facs = db.insert(s.facilities).values(facVals);
  db.insert(s.users).values([
    {name:"Dr. R.K. Pant", email:"admin@nels.uk.gov.in", role:"State Admin", district:"State", phone:"9412000001"},
    {name:"Dr. S. Meena", email:"cmo.dehradun@uk.gov.in", role:"District Nodal Officer", district:"Dehradun", phone:"9412000002"},
    {name:"Ms. Anjali Bisht", email:"coord@nels.uk.gov.in", role:"Training Coordinator", district:"Dehradun", phone:"9412000003"},
    {name:"Dr. Vikram Rawat", email:"faculty@nels.uk.gov.in", role:"Faculty / Trainer", district:"Nainital", phone:"9412000004"},
    {name:"Dr. Amit Sharma", email:"mo@nels.uk.gov.in", role:"Medical Officer", district:"Dehradun", phone:"9412000005"},
    {name:"Ms. Kavita Joshi", email:"auditor@uk.gov.in", role:"Viewer / Auditor", district:"State", phone:"9412000006"},
  ]);
  const moVals: any[] = [];
  for(let i=0;i<50;i++){
    const di = i % 13;
    const fac = facs.filter(f=>f.districtId===dRows[di].id)[i%3];
    const trained = i < 22;
    moVals.push({
      name:`Dr. ${FIRST[i]} ${LAST[i%LAST.length].replace(" ","")}`,
      designation: i%5===0?"Senior Medical Officer":"Medical Officer",
      regNo:`UKMC/${2020+i}/${1000+i}`,
      facilityId: fac.id, districtId: dRows[di].id,
      phone:`94120${String(10000+i)}`, email:`mo${i+1}@uk.gov.in`,
      qualification: i%4===0?"MD (Anaesthesia)":"MBBS",
      doj:`202${i%4}-0${(i%9)+1}-15`, trained,
      priority: trained?20: (fac.emergencyCare?95:60+ (i%30)),
    });
  }
  const mos = db.insert(s.medicalOfficers).values(moVals);
  const batches = db.insert(s.batches).values([
    {code:"NELS-2026-01", title:"NELS Batch 1 — Dehradun", venue:"AIIMS Rishikesh, Lecture Hall A", centre:"AIIMS Rishikesh", startDate:"2026-01-12", endDate:"2026-01-16", capacity:30, trainer:"Dr. Vikram Rawat", status:"Completed"},
    {code:"NELS-2026-02", title:"NELS Batch 2 — Haldwani", venue:"Govt Medical College Haldwani", centre:"GMC Haldwani", startDate:"2026-02-09", endDate:"2026-02-13", capacity:30, trainer:"Dr. Sunita Negi", status:"Ongoing"},
    {code:"NELS-2026-03", title:"NELS Batch 3 — Srinagar", venue:"Base Hospital Srinagar", centre:"Base Hospital Srinagar", startDate:"2026-03-02", endDate:"2026-03-06", capacity:25, trainer:"Dr. Rajesh Chauhan", status:"Scheduled"},
    {code:"NELS-2026-04", title:"NELS Batch 4 — Almora (Proposed)", venue:"District Hospital Almora", centre:"DH Almora", startDate:"2026-03-02", endDate:"2026-03-06", capacity:25, trainer:"Dr. Meena Joshi", status:"Scheduled"},
  ]);
  const statuses = ["Confirmed","Approved","Nominated","Waitlisted","Confirmed","Approved","Nominated","Rejected"];
  const nomVals: any[] = [];
  mos.slice(22,42).forEach((mo,i)=>{
    nomVals.push({moId:mo.id, batchId: i<10? batches[1].id : i<16? batches[2].id : null, districtId:mo.districtId, status:statuses[i%statuses.length], priorityScore:mo.priority||50, reason: (mo.priority||0)>85?"Emergency-care facility, untrained":"District nomination"});
  });
  db.insert(s.nominations).values(nomVals);
  // attendance + assessments for batch1
  const attVals:any[]=[]; const assVals:any[]=[];
  mos.slice(0,22).forEach((mo,i)=>{
    for(let d=0;d<5;d++) attVals.push({batchId:batches[0].id, moId:mo.id, date:`2026-01-${12+d}`, present: i%7!==0, method: d%2?"QR":"Manual"});
    const pre = 6+ (i%6); const post = 14+ (i%7);
    assVals.push({batchId:batches[0].id, moId:mo.id, type:"Pre-test", score:pre, total:20, passed:pre>=14, date:"2026-01-12"});
    assVals.push({batchId:batches[0].id, moId:mo.id, type:"Post-test", score:post, total:20, passed:post>=14, date:"2026-01-16"});
    assVals.push({batchId:batches[0].id, moId:mo.id, type:"Skill Station", score:8+(i%3), total:10, passed:true, date:"2026-01-16"});
  });
  db.insert(s.attendance).values(attVals);
  db.insert(s.assessments).values(assVals);
  const certVals:any[]=[];
  mos.slice(0,18).forEach((mo,i)=>{
    const expYear = i<4? "2026" : "2029";
    certVals.push({certNo:`NELS/UK/2026/${String(1001+i)}`, moId:mo.id, batchId:batches[0].id, issueDate:"2026-01-17", expiryDate:`${expYear}-01-17`, status: i<4?"Expiring Soon":"Valid"});
  });
  db.insert(s.certificates).values(certVals);
  db.insert(s.feedback).values(mos.slice(0,15).map((mo,i)=>({batchId:batches[0].id, moId:mo.id, rating:4+(i%2), category:["Content","Faculty","Logistics"][i%3], comments:"Excellent hands-on skill stations. Very practical for PHC emergencies."})));
  db.insert(s.announcements).values([
    {title:"NELS Batch 3 nominations open", body:"Districts may nominate up to 25 MOs for Batch 3 at Srinagar (2–6 Mar 2026). Priority to untrained MOs at emergency-care facilities.", audience:"District Nodal Officers"},
    {title:"Refresher due: 4 certificates expiring", body:"Certificates issued in Jan 2023 expire in Jan 2026. Please nominate officers for refresher batches.", audience:"All"},
    {title:"Pre-course reading updated", body:"New NELS algorithms v4.2 uploaded to Learning Resources. Enrolled trainees must complete before Day 1.", audience:"Trainees"},
  ]);
  db.insert(s.resources).values([
    {title:"NELS Provider Manual (PDF)", type:"Reading", description:"Complete course manual — airway, breathing, circulation, trauma & environmental emergencies."},
    {title:"Adult ALS Algorithm Chart", type:"Protocol", description:"One-page wall chart for emergency rooms."},
    {title:"Airway Management — Video (12 min)", type:"Video", description:"Bag-valve-mask, supraglottic airway & intubation demonstration."},
    {title:"Trauma Primary Survey Slides", type:"Presentation", description:"Faculty slides for Day 2 sessions."},
    {title:"Pediatric Emergency Protocols", type:"Reading", description:"PALS-aligned protocols adapted for district hospitals."},
    {title:"Skill Station Checklists", type:"Checklist", description:"Print-ready checklists for all 6 skill stations."},
  ]);
  const Q = [
    ["First action for an unresponsive adult with no breathing?",["Call for help & check response","Give IV fluids","Start CPR immediately","Give adrenaline"],0,"Airway"],
    ["Correct compression rate for adult CPR?",["80–100/min","100–120/min","120–140/min","60–80/min"],1,"Circulation"],
    ["First drug in VF/pulseless VT?",["Adrenaline","Amiodarone","Atropine","Magnesium"],0,"Circulation"],
    ["GCS eye opening — opens to voice scores?",["1","2","3","4"],2,"Assessment"],
    ["Oxygen target SpO2 in most emergencies?",["88–92%","94–98%","100%","85–90%"],1,"Breathing"],
    ["First step in trauma primary survey?",["Airway with C-spine","Disability","Exposure","Breathing"],0,"Trauma"],
    ["Defibrillation energy (biphasic adult)?",["120–200 J","360 J","50 J","300 J"],0,"Circulation"],
    ["Sign of tension pneumothorax?",["Tracheal deviation + hypotension","Bradycardia only","Normal BP","Clear chest"],0,"Trauma"],
    ["Pediatric BLS compression-ventilation ratio (2 rescuers)?",["15:2","30:2","30:1","15:1"],0,"Pediatric"],
    ["ROSC — first post-resuscitation action?",["12-lead ECG & monitor","Give fluids","Discharge","Start antibiotics"],0,"Post-ROSC"],
  ];
  db.insert(s.questions).values(Q.map(q=>({text:q[0] as string, options:q[1], answer:q[2] as number, topic:q[3] as string})));
  db.insert(s.settings).values([{passMark:70, validityYears:3, minAttendance:80}]);
  db.insert(s.auditLogs).values([
    {userName:"System", action:"Seed", details:"Demo data seeded: 13 districts, 39 facilities, 50 MOs, 4 batches"},
    {userName:"Dr. R.K. Pant", action:"Login", details:"State Admin session started"},
  ]);
}


function loadDb(): Db {
  if (typeof window !== "undefined") {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try { return new Db(JSON.parse(raw)); } catch { /* fall through to reseed */ }
    }
  }
  const db = new Db({});
  seed(db);
  save(db);
  return db;
}

function save(db: Db) {
  if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db.state));
}

export function resetDemoData() {
  if (typeof window !== "undefined") window.localStorage.removeItem(STORAGE_KEY);
}

export async function getState() {
  const db = loadDb();
  const { _seq, settings, ...rest } = db.state;
  void _seq;
  return structuredClone({ ...rest, settings: settings[0] || { passMark: 70, validityYears: 3, minAttendance: 80 } });
}

export async function runAction(type: string, payload: any, user: string): Promise<any> {
  const db = loadDb();
  const st = db.state;
  const log = (action: string, details: string) => db.insert(s.auditLogs).values([{ userName: user || "System", action, details }]);
  const ok = (extra: Row = {}) => { save(db); return { ok: true, ...extra }; };
  try {
    switch (type) {
      case "addMO": { const r = db.insert(s.medicalOfficers).values([payload]); log("Add MO", payload.name); return ok({ row: r[0] }); }
      case "bulkMO": {
        let added = 0, dup = 0; const errors: string[] = [];
        for (const row of payload.rows) {
          if (!row.name || !row.regNo) { errors.push(`Row missing name/regNo: ${JSON.stringify(row)}`); continue; }
          if (st.mos.some((m: Row) => m.regNo === row.regNo)) { dup++; errors.push(`Duplicate regNo ${row.regNo} (${row.name}) skipped`); continue; }
          db.insert(s.medicalOfficers).values([{ name: row.name, regNo: row.regNo, designation: row.designation || "Medical Officer", phone: row.phone || "", email: row.email || "", qualification: row.qualification || "MBBS", districtId: row.districtId || 1, facilityId: row.facilityId || 1, priority: 70 }]);
          added++;
        }
        log("Bulk Upload", `${added} added, ${dup} duplicates`);
        return ok({ added, dup, errors });
      }
      case "addBatch": {
        const overlap = st.batches.find((b: Row) => b.venue === payload.venue && !(payload.endDate < b.startDate || payload.startDate > b.endDate));
        if (overlap) return { ok: false, error: `Venue clash with ${overlap.code} (${overlap.startDate} to ${overlap.endDate}). Choose another venue/date.` };
        if (st.batches.some((b: Row) => b.code === payload.code)) return { ok: false, error: `Batch code ${payload.code} already exists` };
        const r = db.insert(s.batches).values([payload]); log("Create Batch", payload.code); return ok({ row: r[0] });
      }
      case "updateNomination": {
        const n = st.nominations.find((x: Row) => x.id === payload.id);
        if (n) { n.status = payload.status; if (payload.batchId) n.batchId = payload.batchId; }
        log("Nomination " + payload.status, `Nomination #${payload.id}`); return ok();
      }
      case "addNomination": { const r = db.insert(s.nominations).values([payload]); log("Nominate", `MO ${payload.moId}`); return ok({ row: r[0] }); }
      case "attendance": { db.insert(s.attendance).values(payload.rows); log("Attendance", `Batch ${payload.batchId} — ${payload.rows.length} records`); return ok(); }
      case "assessment": { const r = db.insert(s.assessments).values([payload]); log("Assessment", `${payload.type} score ${payload.score}/${payload.total}`); return ok({ row: r[0] }); }
      case "certificate": {
        if (st.certificates.some((c: Row) => c.certNo === payload.certNo)) return { ok: false, error: `Certificate ${payload.certNo} already exists` };
        const r = db.insert(s.certificates).values([payload]);
        const mo = st.mos.find((m: Row) => m.id === payload.moId); if (mo) mo.trained = true;
        log("Certificate Issued", payload.certNo); return ok({ row: r[0] });
      }
      case "feedback": { db.insert(s.feedback).values([payload]); log("Feedback", payload.category); return ok(); }
      case "announcement": { db.insert(s.announcements).values([payload]); log("Announcement", payload.title); return ok(); }
      case "addFacility": { const r = db.insert(s.facilities).values([payload]); log("Add Facility", payload.name); return ok({ row: r[0] }); }
      case "addResource": { db.insert(s.resources).values([payload]); return ok(); }
      case "settings": {
        if (st.settings.length) Object.assign(st.settings[0], payload); else db.insert(s.settings).values([payload]);
        log("Settings Updated", JSON.stringify(payload)); return ok();
      }
      case "audit": { log(payload.action, payload.details); return ok(); }
      default: return { ok: false, error: "Unknown action" };
    }
  } catch (e: any) { return { ok: false, error: e.message }; }
}

export async function verifyCertificate(certNo: string) {
  const st = loadDb().state;
  const c = st.certificates.find((x: Row) => x.certNo === certNo);
  if (!c) return { valid: false, message: "Certificate not found" };
  const expired = new Date(c.expiryDate) < new Date();
  return { valid: !expired, expired, certificate: c, officer: st.mos.find((m: Row) => m.id === c.moId), batch: st.batches.find((b: Row) => b.id === c.batchId) };
}
