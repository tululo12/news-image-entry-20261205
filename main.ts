// news-image-20261205 entry runner (v3).
// Copies the bundled entry.png to /output/entry.png after validating it:
// PNG signature, IHDR dimensions exactly 1024x1024, size at most 1 MiB.
// The copy is verified byte-for-byte with SHA-256; any mismatch fails hard.
// Node standard library only. No network, no child processes.

import { readFileSync, writeFileSync, mkdirSync, chmodSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const SOURCE_PATH = fileURLToPath(new URL("./entry.png", import.meta.url));
const OUTPUT_DIR = "/output";
const OUTPUT_PATH = "/output/entry.png";
const MAX_BYTES = 1024 * 1024; // 1 MiB hard limit
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function fail(message: string): never {
  console.error(`entry runner: ${message}`);
  process.exit(1);
}

function sha256Hex(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

function validatePng(data: Buffer, label: string): void {
  if (data.length === 0) {
    fail(`${label} is empty`);
  }
  if (data.length > MAX_BYTES) {
    fail(`${label} is ${data.length} bytes, over the 1 MiB limit (${MAX_BYTES})`);
  }
  if (data.length < 33) {
    fail(`${label} is too short to contain a PNG IHDR chunk`);
  }
  for (let i = 0; i < PNG_SIGNATURE.length; i++) {
    if (data[i] !== PNG_SIGNATURE[i]) {
      fail(`${label} does not start with the PNG signature`);
    }
  }
  // First chunk must be IHDR: length 13, type "IHDR", then width/height (BE u32).
  const ihdrLength = data.readUInt32BE(8);
  const ihdrType = data.toString("ascii", 12, 16);
  if (ihdrType !== "IHDR" || ihdrLength !== 13) {
    fail(`${label} first chunk is not a 13-byte IHDR (type=${ihdrType}, length=${ihdrLength})`);
  }
  const width = data.readUInt32BE(16);
  const height = data.readUInt32BE(20);
  if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
    fail(`${label} is ${width}x${height}, expected ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`);
  }
}

function readSource(): Buffer {
  let data: Buffer;
  try {
    data = readFileSync(SOURCE_PATH);
  } catch (err) {
    fail(`cannot read bundled entry.png at ${SOURCE_PATH}: ${(err as Error).message}`);
  }
  validatePng(data, "bundled entry.png");
  return data;
}

function writeOutput(data: Buffer): void {
  // Create /output if needed. mkdirSync only: never remove or chmod the
  // directory itself (it may be a mount point in the grading environment).
  try {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  } catch (err) {
    fail(`cannot create ${OUTPUT_DIR}: ${(err as Error).message}`);
  }
  try {
    writeFileSync(OUTPUT_PATH, data);
  } catch (err) {
    fail(`cannot write ${OUTPUT_PATH}: ${(err as Error).message}`);
  }
  // Permissions are set on the copied file only, never on /output itself.
  try {
    chmodSync(OUTPUT_PATH, 0o644);
  } catch (err) {
    fail(`cannot chmod ${OUTPUT_PATH}: ${(err as Error).message}`);
  }
}

function verifyOutput(source: Buffer): void {
  let copied: Buffer;
  try {
    copied = readFileSync(OUTPUT_PATH);
  } catch (err) {
    fail(`cannot re-read ${OUTPUT_PATH} for verification: ${(err as Error).message}`);
  }
  validatePng(copied, "copied entry.png");
  if (copied.length !== source.length) {
    fail(`size mismatch: source ${source.length} bytes, copy ${copied.length} bytes`);
  }
  const sourceHash = sha256Hex(source);
  const copyHash = sha256Hex(copied);
  if (sourceHash !== copyHash) {
    fail(`sha256 mismatch: source ${sourceHash}, copy ${copyHash}`);
  }
  const mode = statSync(OUTPUT_PATH).mode & 0o777;
  if (mode !== 0o644) {
    fail(`copied file mode is ${mode.toString(8)}, expected 644`);
  }
}

function main(): void {
  const source = readSource();
  writeOutput(source);
  verifyOutput(source);
  console.log(
    `entry runner: wrote ${OUTPUT_PATH} (${source.length} bytes, sha256 ${sha256Hex(source)})`,
  );
}

main();
