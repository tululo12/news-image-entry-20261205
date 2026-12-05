// The world in one day: Saturday 5 December 2026 — v2
// Copy-only entry: validates entry.png and copies it to /output/entry.png.
import { readFileSync, writeFileSync, mkdirSync, chmodSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1_048_576; // 1 MiB
const EXPECTED_W = 1024;
const EXPECTED_H = 1024;

function fail(message: string): never {
  console.error(`entry failed: ${message}`);
  process.exit(1);
}

function sha256(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

function validatePng(buf: Buffer): void {
  if (buf.length === 0) fail("entry.png is empty");
  if (buf.length > MAX_BYTES) {
    fail(`entry.png is ${buf.length} bytes, over the ${MAX_BYTES}-byte limit`);
  }
  const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  for (let i = 0; i < signature.length; i++) {
    if (buf[i] !== signature[i]) fail("entry.png has an invalid PNG signature");
  }
  // First chunk must be IHDR: length(4) + "IHDR" + width(4) + height(4).
  if (buf.length < 33) fail("entry.png is too short to contain an IHDR chunk");
  const ihdrLen = buf.readUInt32BE(8);
  const ihdrType = buf.toString("ascii", 12, 16);
  if (ihdrType !== "IHDR" || ihdrLen !== 13) {
    fail(`first PNG chunk is ${ihdrType}/${ihdrLen}, expected IHDR/13`);
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width !== EXPECTED_W || height !== EXPECTED_H) {
    fail(`entry.png is ${width}x${height}, expected ${EXPECTED_W}x${EXPECTED_H}`);
  }
}

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const sourcePath = join(here, "entry.png");
  let source: Buffer;
  try {
    source = readFileSync(sourcePath);
  } catch (err) {
    fail(`cannot read ${sourcePath}: ${(err as Error).message}`);
  }
  validatePng(source);

  // /output is a grader mount point: only ever create it, never remove or
  // re-permission the directory itself.
  mkdirSync("/output", { recursive: true });
  const destPath = "/output/entry.png";
  writeFileSync(destPath, source);
  chmodSync(destPath, 0o644);

  const copied = readFileSync(destPath);
  validatePng(copied);
  const sourceHash = sha256(source);
  const copiedHash = sha256(copied);
  if (sourceHash !== copiedHash) {
    fail(`sha256 mismatch: source ${sourceHash} != copy ${copiedHash}`);
  }
  console.log(
    `entry.png copied to ${destPath} (${copied.length} bytes, sha256 ${copiedHash})`
  );
}

main();
