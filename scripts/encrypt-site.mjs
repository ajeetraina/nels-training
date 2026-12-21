#!/usr/bin/env node
// Encrypts the whole static export (out/) behind a password.
//
// Every file Next.js produced (HTML, JS chunks, CSS, RSC .txt payloads, fonts...) is
// replaced by an AES-256-GCM blob under out/__enc/. What stays public is only:
//   index.html / 404.html  – the password gate (no app code, no data)
//   sw.js                  – service worker that decrypts blobs after unlock
//   __enc/meta.json        – PBKDF2 salt + iteration count + a password-check blob
//
// Key = PBKDF2-SHA256(password, random salt, 600k iterations). Each blob uses a random
// 96-bit IV and its file path as AAD, so blobs cannot be swapped or tampered with.
//
// Usage: PORTAL_PASSWORD=... [SESSION_HOURS=12] [NEXT_PUBLIC_BASE_PATH=...] node scripts/encrypt-site.mjs

import { webcrypto as crypto } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve(process.argv[2] || "out");
const PASSWORD = process.env.PORTAL_PASSWORD || "";
const ITERATIONS = 600_000;
const SESSION_HOURS = Number(process.env.SESSION_HOURS || 12);
const BASE = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
const KEEP = new Set(["CNAME", ".nojekyll"]);
const MIN_LEN = 16;

if (PASSWORD.length < MIN_LEN) {
  console.error(`✗ PORTAL_PASSWORD must be set and at least ${MIN_LEN} characters (got ${PASSWORD.length}). Refusing to publish an unprotected site.`);
  process.exit(1);
}
if (!fs.existsSync(path.join(OUT, "index.html"))) {
  console.error(`✗ ${OUT}/index.html not found – run "next build" first.`);
  process.exit(1);
}
if (fs.existsSync(path.join(OUT, "__enc"))) {
  console.error(`✗ ${OUT} is already encrypted.`);
  process.exit(1);
}

const enc = new TextEncoder();
const b64 = (u8) => Buffer.from(u8).toString("base64");
const hex = (buf) => Buffer.from(buf).toString("hex");

const salt = crypto.getRandomValues(new Uint8Array(16));
const baseKey = await crypto.subtle.importKey("raw", enc.encode(PASSWORD), "PBKDF2", false, ["deriveKey"]);
const key = await crypto.subtle.deriveKey(
  { name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS },
  baseKey, { name: "AES-GCM", length: 256 }, false, ["encrypt"],
);

async function encrypt(bytes, aad) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: enc.encode(aad) }, key, bytes));
  const out = new Uint8Array(12 + ct.length);
  out.set(iv); out.set(ct, 12);
  return out;
}

// Collect files
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) walk(abs);
    else files.push(path.relative(OUT, abs).split(path.sep).join("/"));
  }
})(OUT);

const encDir = path.join(OUT, "__enc");
fs.mkdirSync(encDir);
let count = 0;
for (const rel of files) {
  if (KEEP.has(rel)) continue;
  const abs = path.join(OUT, rel);
  const blob = await encrypt(fs.readFileSync(abs), rel);
  // Blob name = SHA-256 of the path, so the file list itself isn't readable either.
  const name = hex(await crypto.subtle.digest("SHA-256", enc.encode(rel)));
  fs.writeFileSync(path.join(encDir, name + ".bin"), blob);
  fs.rmSync(abs);
  count++;
}
// Remove now-empty directories
(function prune(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const abs = path.join(dir, e.name);
    prune(abs);
    if (fs.readdirSync(abs).length === 0) fs.rmdirSync(abs);
  }
})(OUT);

const check = await encrypt(enc.encode("nels-portal-ok"), "__check__");
fs.writeFileSync(path.join(encDir, "meta.json"), JSON.stringify({ v: 1, salt: b64(salt), iterations: ITERATIONS, check: b64(check) }));

// Public files
const tpl = path.join(path.dirname(new URL(import.meta.url).pathname), "gate");
const fill = (s) => s.replaceAll("__BASE__", BASE).replaceAll("__SESSION_HOURS__", String(SESSION_HOURS));
const gate = fill(fs.readFileSync(path.join(tpl, "gate.html"), "utf8"));
fs.writeFileSync(path.join(OUT, "index.html"), gate);
fs.writeFileSync(path.join(OUT, "404.html"), gate);
fs.writeFileSync(path.join(OUT, "sw.js"), fill(fs.readFileSync(path.join(tpl, "sw.js"), "utf8")));
fs.writeFileSync(path.join(OUT, "robots.txt"), "User-agent: *\nDisallow: /\n");

console.log(`✓ Encrypted ${count} files into ${path.relative(process.cwd(), encDir)}/ (PBKDF2 ${ITERATIONS} iterations, session ${SESSION_HOURS}h).`);
