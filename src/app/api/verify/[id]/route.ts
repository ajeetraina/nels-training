import { db } from "@/db";
import * as s from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const certs = await db.select().from(s.certificates).where(eq(s.certificates.certNo, decodeURIComponent(id)));
  if (!certs.length) return NextResponse.json({ valid: false, message: "Certificate not found" });
  const c = certs[0];
  const mos = await db.select().from(s.medicalOfficers).where(eq(s.medicalOfficers.id, c.moId!));
  const batches = await db.select().from(s.batches).where(eq(s.batches.id, c.batchId!));
  const expired = new Date(c.expiryDate) < new Date();
  return NextResponse.json({ valid: !expired, expired, certificate: c, officer: mos[0], batch: batches[0] });
}
