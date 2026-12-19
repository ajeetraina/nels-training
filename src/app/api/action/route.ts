import { db } from "@/db";
import * as s from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

async function log(user:string, action:string, details:string){
  await db.insert(s.auditLogs).values([{userName:user||"System", action, details}]);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { type, payload, user } = body;
  try {
    if (type === "addMO") {
      const r = await db.insert(s.medicalOfficers).values([payload]).returning();
      await log(user,"Add MO", payload.name);
      return NextResponse.json({ok:true, row:r[0]});
    }
    if (type === "bulkMO") {
      let added=0, dup=0, errors:string[]=[];
      for(const row of payload.rows){
        if(!row.name || !row.regNo){ errors.push(`Row missing name/regNo: ${JSON.stringify(row)}`); continue; }
        const ex = await db.select().from(s.medicalOfficers).where(eq(s.medicalOfficers.regNo, row.regNo));
        if(ex.length){ dup++; errors.push(`Duplicate regNo ${row.regNo} (${row.name}) skipped`); continue; }
        await db.insert(s.medicalOfficers).values([{name:row.name, regNo:row.regNo, designation:row.designation||"Medical Officer", phone:row.phone||"", email:row.email||"", qualification:row.qualification||"MBBS", districtId:row.districtId||1, facilityId:row.facilityId||1, priority:70}]);
        added++;
      }
      await log(user,"Bulk Upload", `${added} added, ${dup} duplicates`);
      return NextResponse.json({ok:true, added, dup, errors});
    }
    if (type === "addBatch") {
      // clash detection: same venue overlapping dates
      const clash = await db.select().from(s.batches).where(eq(s.batches.venue, payload.venue));
      const overlap = clash.find(b=> !(payload.endDate < b.startDate || payload.startDate > b.endDate));
      if(overlap) return NextResponse.json({ok:false, error:`Venue clash with ${overlap.code} (${overlap.startDate} to ${overlap.endDate}). Choose another venue/date.`});
      const r = await db.insert(s.batches).values([payload]).returning();
      await log(user,"Create Batch", payload.code);
      return NextResponse.json({ok:true, row:r[0]});
    }
    if (type === "updateNomination") {
      await db.update(s.nominations).set({status:payload.status, batchId:payload.batchId||undefined}).where(eq(s.nominations.id, payload.id));
      await log(user,"Nomination "+payload.status, `Nomination #${payload.id}`);
      return NextResponse.json({ok:true});
    }
    if (type === "addNomination") {
      const r = await db.insert(s.nominations).values([payload]).returning();
      await log(user,"Nominate", `MO ${payload.moId}`);
      return NextResponse.json({ok:true, row:r[0]});
    }
    if (type === "attendance") {
      await db.insert(s.attendance).values(payload.rows);
      await log(user,"Attendance", `Batch ${payload.batchId} — ${payload.rows.length} records`);
      return NextResponse.json({ok:true});
    }
    if (type === "assessment") {
      const r = await db.insert(s.assessments).values([payload]).returning();
      await log(user,"Assessment", `${payload.type} score ${payload.score}/${payload.total}`);
      return NextResponse.json({ok:true, row:r[0]});
    }
    if (type === "certificate") {
      const r = await db.insert(s.certificates).values([payload]).returning();
      await db.update(s.medicalOfficers).set({trained:true}).where(eq(s.medicalOfficers.id, payload.moId));
      await log(user,"Certificate Issued", payload.certNo);
      return NextResponse.json({ok:true, row:r[0]});
    }
    if (type === "feedback") {
      await db.insert(s.feedback).values([payload]);
      await log(user,"Feedback", payload.category);
      return NextResponse.json({ok:true});
    }
    if (type === "announcement") {
      await db.insert(s.announcements).values([payload]);
      await log(user,"Announcement", payload.title);
      return NextResponse.json({ok:true});
    }
    if (type === "addFacility") {
      const r = await db.insert(s.facilities).values([payload]).returning();
      await log(user,"Add Facility", payload.name);
      return NextResponse.json({ok:true, row:r[0]});
    }
    if (type === "addResource") {
      await db.insert(s.resources).values([payload]);
      return NextResponse.json({ok:true});
    }
    if (type === "settings") {
      const all = await db.select().from(s.settings);
      if(all.length) await db.update(s.settings).set(payload).where(eq(s.settings.id, all[0].id));
      else await db.insert(s.settings).values([payload]);
      await log(user,"Settings Updated", JSON.stringify(payload));
      return NextResponse.json({ok:true});
    }
    if (type === "audit") { await log(user, payload.action, payload.details); return NextResponse.json({ok:true}); }
    return NextResponse.json({ok:false, error:"Unknown action"});
  } catch(e:any){ return NextResponse.json({ok:false, error:e.message}); }
}
