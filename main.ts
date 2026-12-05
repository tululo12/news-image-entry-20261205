// The world in one day: Saturday 5 December 2026
// Copy-only entry program: validates the bundled newspaper image and
// publishes it, byte for byte, into the harness output directory.

import { createHash } from "node:crypto";
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1024 * 1024; // 1 MiB ceiling from the campaign rules
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function fail(message: string): never {
  console.error(`entry: ${message}`);
  process.exit(1);
}

function sha256Hex(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

// Reads the IHDR chunk of a PNG buffer and returns its pixel size.
// Throws (via fail) on anything that is not a well-formed PNG header.
function pngDimensions(data: Buffer): { width: number; height: number } {
  if (data.length < 33) {
    fail("file is too small to be a PNG");
  }
  for (let i = 0; i < PNG_SIGNATURE.length; i++) {
    if (data[i] !== PNG_SIGNATURE[i]) {
      fail("missing PNG signature");
    }
  }
  const ihdrLength = data.readUInt32BE(8);
  const ihdrType = data.toString("ascii", 12, 16);
  if (ihdrType !== "IHDR" || ihdrLength !== 13) {
    fail("first chunk is not a 13-byte IHDR");
  }
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
}

// Loads the newspaper image that ships beside this program and checks
// it against the campaign limits before anything is written out.
function loadSourceImage(sourcePath: string): Buffer {
  let data: Buffer;
  try {
    data = readFileSync(sourcePath);
  } catch {
    fail(`cannot read bundled image at ${sourcePath}`);
  }
  if (data.length === 0) {
    fail("bundled image is empty");
  }
  if (data.length > MAX_BYTES) {
    fail(`bundled image is ${data.length} bytes, over the 1 MiB limit`);
  }
  const { width, height } = pngDimensions(data);
  if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
    fail(`bundled image is ${width}x${height}, expected 1024x1024`);
  }
  return data;
}

// Publishes the image into the output directory, then proves the copy
// is identical to the source: same length, same SHA-256 digest.
function publish(data: Buffer, outputDir: string): string {
  mkdirSync(outputDir, { recursive: true });
  const targetPath = join(outputDir, "entry.png");
  writeFileSync(targetPath, data);
  chmodSync(targetPath, 0o644);

  const written = readFileSync(targetPath);
  if (written.length !== data.length) {
    fail(
      `copied image is ${written.length} bytes, source is ${data.length} bytes`,
    );
  }
  const sourceDigest = sha256Hex(data);
  const writtenDigest = sha256Hex(written);
  if (writtenDigest !== sourceDigest) {
    fail("copied image digest does not match the source digest");
  }
  return writtenDigest;
}

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const sourcePath = join(here, "entry.png");
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  const image = loadSourceImage(sourcePath);
  const digest = publish(image, outputDir);

  console.log(
    `entry.png published: ${image.length} bytes, 1024x1024, sha256 ${digest}`,
  );
}

main();
