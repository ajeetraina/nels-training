"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldCheck, ShieldX, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { verifyCertificate } from "@/lib/store";

function Verify(){
  const id = useSearchParams().get("id") || "";
  const [data,setData]=useState<any>(null);
  useEffect(()=>{ verifyCertificate(id).then(setData); },[id]);
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-8">
        <Link href="/" className="text-sm text-blue-700 flex items-center gap-1 mb-4"><ArrowLeft size={14}/> Back to Portal</Link>
        <div className="text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 flex items-center justify-center">{data?.valid ? <ShieldCheck className="text-emerald-700" size={32}/> : <ShieldX className="text-red-600" size={32}/>}</div>
          <h1 className="text-xl font-bold mt-4">Certificate Verification</h1>
          <p className="text-sm text-slate-500">NELS Training Management Portal • Govt. of Uttarakhand</p>
        </div>
        {!data ? <p className="text-center mt-6 text-slate-500">Verifying…</p> : data.valid || data.certificate ? (
          <div className="mt-6 space-y-2 text-sm">
            <div className={`p-3 rounded-lg text-center font-semibold ${data.valid?"bg-emerald-50 text-emerald-800":"bg-amber-50 text-amber-800"}`}>{data.valid?"✓ VALID CERTIFICATE": data.expired?"⚠ EXPIRED — Refresher Due":"Certificate Found"}</div>
            {data.officer && <p><b>Officer:</b> {data.officer.name} ({data.officer.regNo})</p>}
            {data.batch && <p><b>Batch:</b> {data.batch.title} — {data.batch.venue}</p>}
            {data.certificate && <><p><b>Certificate No:</b> {data.certificate.certNo}</p><p><b>Issued:</b> {data.certificate.issueDate} • <b>Valid till:</b> {data.certificate.expiryDate}</p></>}
          </div>
        ) : <p className="text-center mt-6 text-red-600 font-medium">✗ {data.message}</p>}
        <p className="text-xs text-slate-400 mt-6 text-center">Demo build: verification checks certificates stored in this browser. This is a public verification service. No personal data beyond name & certificate details is disclosed (DPDP Act, 2023).</p>
      </div>
    </div>
  );
}

export default function VerifyPage(){
  return <Suspense fallback={null}><Verify/></Suspense>;
}
