import { db } from "@/db";
import * as s from "@/db/schema";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const DISTRICTS = ["Dehradun","Haridwar","Nainital","Udham Singh Nagar","Pauri Garhwal","Tehri Garhwal","Almora","Bageshwar","Chamoli","Champawat","Pithoragarh","Rudraprayag","Uttarkashi"];
const FIRST = ["Amit","Sunita","Rajesh","Priya","Vikram","Anjali","Suresh","Kavita","Manoj","Neha","Rohit","Pooja","Arvind","Meena","Kailash","Divya","Sanjay","Rekha","Naveen","Shalini","Deepak","Geeta","Harish","Sunita","Yogesh","Kamla","Pankaj","Asha","Bhupendra","Ritu","Anil","Seema","Vijay","Lata","Girish","Mamta","Rakesh","Nisha","Dinesh","Kalpana","Ashok","Vandana","Surendra","Pallavi","Rajiv","Jaya","Kiran","Shweta","Tarun","Aarti"];
const LAST = ["Sharma","Verma","Rawat","Neg i","Bisht","Kala","Chauhan","Joshi","Pande","Kandpal","Gusain","Rana","Thapa","Dobhal","Saklani","Uniyal","Bhandari","Karki","Mehta","Lingwal"];

async function seed() {
  const existing = await db.select().from(s.districts).limit(1);
  if (existing.length) return;
  const dRows = await db.insert(s.districts).values(DISTRICTS.map((name,i)=>({name, code:`UK-${String(i+1).padStart(2,"0")}`}))).returning();
  const facVals: any[] = [];
  dRows.forEach((d,di)=>{
    facVals.push({name:`District Hospital ${d.name}`, districtId:d.id, type:"District Hospital", emergencyCare:true});
    facVals.push({name:`CHC ${d.name}`, districtId:d.id, type:"Community Health Centre", emergencyCare: di%2===0});
    facVals.push({name:`PHC ${d.name}`, districtId:d.id, type:"Primary Health Centre", emergencyCare:false});
  });
  const facs = await db.insert(s.facilities).values(facVals).returning();
  await db.insert(s.users).values([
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
  const mos = await db.insert(s.medicalOfficers).values(moVals).returning();
  const batches = await db.insert(s.batches).values([
    {code:"NELS-2026-01", title:"NELS Batch 1 — Dehradun", venue:"AIIMS Rishikesh, Lecture Hall A", centre:"AIIMS Rishikesh", startDate:"2026-01-12", endDate:"2026-01-16", capacity:30, trainer:"Dr. Vikram Rawat", status:"Completed"},
    {code:"NELS-2026-02", title:"NELS Batch 2 — Haldwani", venue:"Govt Medical College Haldwani", centre:"GMC Haldwani", startDate:"2026-02-09", endDate:"2026-02-13", capacity:30, trainer:"Dr. Sunita Negi", status:"Ongoing"},
    {code:"NELS-2026-03", title:"NELS Batch 3 — Srinagar", venue:"Base Hospital Srinagar", centre:"Base Hospital Srinagar", startDate:"2026-03-02", endDate:"2026-03-06", capacity:25, trainer:"Dr. Rajesh Chauhan", status:"Scheduled"},
    {code:"NELS-2026-04", title:"NELS Batch 4 — Almora (Proposed)", venue:"District Hospital Almora", centre:"DH Almora", startDate:"2026-03-02", endDate:"2026-03-06", capacity:25, trainer:"Dr. Meena Joshi", status:"Scheduled"},
  ]).returning();
  const statuses = ["Confirmed","Approved","Nominated","Waitlisted","Confirmed","Approved","Nominated","Rejected"];
  const nomVals: any[] = [];
  mos.slice(22,42).forEach((mo,i)=>{
    nomVals.push({moId:mo.id, batchId: i<10? batches[1].id : i<16? batches[2].id : null, districtId:mo.districtId, status:statuses[i%statuses.length], priorityScore:mo.priority||50, reason: (mo.priority||0)>85?"Emergency-care facility, untrained":"District nomination"});
  });
  await db.insert(s.nominations).values(nomVals);
  // attendance + assessments for batch1
  const attVals:any[]=[]; const assVals:any[]=[];
  mos.slice(0,22).forEach((mo,i)=>{
    for(let d=0;d<5;d++) attVals.push({batchId:batches[0].id, moId:mo.id, date:`2026-01-${12+d}`, present: i%7!==0, method: d%2?"QR":"Manual"});
    const pre = 6+ (i%6); const post = 14+ (i%7);
    assVals.push({batchId:batches[0].id, moId:mo.id, type:"Pre-test", score:pre, total:20, passed:pre>=14, date:"2026-01-12"});
    assVals.push({batchId:batches[0].id, moId:mo.id, type:"Post-test", score:post, total:20, passed:post>=14, date:"2026-01-16"});
    assVals.push({batchId:batches[0].id, moId:mo.id, type:"Skill Station", score:8+(i%3), total:10, passed:true, date:"2026-01-16"});
  });
  await db.insert(s.attendance).values(attVals);
  await db.insert(s.assessments).values(assVals);
  const certVals:any[]=[];
  mos.slice(0,18).forEach((mo,i)=>{
    const expYear = i<4? "2026" : "2029";
    certVals.push({certNo:`NELS/UK/2026/${String(1001+i)}`, moId:mo.id, batchId:batches[0].id, issueDate:"2026-01-17", expiryDate:`${expYear}-01-17`, status: i<4?"Expiring Soon":"Valid"});
  });
  await db.insert(s.certificates).values(certVals);
  await db.insert(s.feedback).values(mos.slice(0,15).map((mo,i)=>({batchId:batches[0].id, moId:mo.id, rating:4+(i%2), category:["Content","Faculty","Logistics"][i%3], comments:"Excellent hands-on skill stations. Very practical for PHC emergencies."})));
  await db.insert(s.announcements).values([
    {title:"NELS Batch 3 nominations open", body:"Districts may nominate up to 25 MOs for Batch 3 at Srinagar (2–6 Mar 2026). Priority to untrained MOs at emergency-care facilities.", audience:"District Nodal Officers"},
    {title:"Refresher due: 4 certificates expiring", body:"Certificates issued in Jan 2023 expire in Jan 2026. Please nominate officers for refresher batches.", audience:"All"},
    {title:"Pre-course reading updated", body:"New NELS algorithms v4.2 uploaded to Learning Resources. Enrolled trainees must complete before Day 1.", audience:"Trainees"},
  ]);
  await db.insert(s.resources).values([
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
  await db.insert(s.questions).values(Q.map(q=>({text:q[0] as string, options:q[1], answer:q[2] as number, topic:q[3] as string})));
  await db.insert(s.settings).values([{passMark:70, validityYears:3, minAttendance:80}]);
  await db.insert(s.auditLogs).values([
    {userName:"System", action:"Seed", details:"Demo data seeded: 13 districts, 39 facilities, 50 MOs, 4 batches"},
    {userName:"Dr. R.K. Pant", action:"Login", details:"State Admin session started"},
  ]);
}

export async function GET() {
  await seed();
  const [districts, facilities, users, mos, batches, nominations, attendance, assessments, certificates, feedback, announcements, auditLogs, resources, questions, settings] = await Promise.all([
    db.select().from(s.districts), db.select().from(s.facilities), db.select().from(s.users),
    db.select().from(s.medicalOfficers), db.select().from(s.batches), db.select().from(s.nominations),
    db.select().from(s.attendance), db.select().from(s.assessments), db.select().from(s.certificates),
    db.select().from(s.feedback), db.select().from(s.announcements), db.select().from(s.auditLogs),
    db.select().from(s.resources), db.select().from(s.questions), db.select().from(s.settings),
  ]);
  return NextResponse.json({districts, facilities, users, mos, batches, nominations, attendance, assessments, certificates, feedback, announcements, auditLogs, resources, questions, settings: settings[0]||{passMark:70,validityYears:3,minAttendance:80}});
}
