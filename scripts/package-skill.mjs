#!/usr/bin/env node
// Build the question-writer downloads for a release:
//   lab-question-writer.zip          the skill (Claude, ChatGPT Skills, Codex, Gemini CLI)
//   lab-question-writer-gem-kit.zip  instructions and references for a Gemini Gem (no scripts)
//   SHA256SUMS.txt                   checksums of both
// Usage: node scripts/package-skill.mjs [outDir]   (default: release/, not committed)
// The release workflow (.github/workflows/release.yml) runs this on a version tag.
import { readdirSync, readFileSync, statSync, mkdirSync, writeFileSync } from "node:fs";
import { join, relative, sep, basename } from "node:path";
import { deflateRawSync } from "node:zlib";
import { createHash } from "node:crypto";

const SKILL = ".claude/skills/lab-question-writer";
const GEM_INSTRUCTIONS = "guide/gem-instructions.md";
const OUT_DIR = process.argv[2] || "release";
// evals/ holds test prompts for developing the skill; users don't need them.
const SKIP = new Set(["__pycache__", ".DS_Store", "evals"]);

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (SKIP.has(name) || name.endsWith(".pyc")) return [];
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

// A plain zip (deflate, fixed timestamps so the same files give the same bytes).
// Entries are marked as ordinary Unix files (rw-r--r--); some platforms refuse
// skills whose files unpack as private (rw-------).
function zip(entries) {
  const local = [];
  const central = [];
  let offset = 0;
  for (const { name: n, data } of entries) {
    const name = Buffer.from(n);
    const comp = deflateRawSync(data, { level: 9 });
    const crc = crc32(data);
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(20, 4); head.writeUInt16LE(0x0800, 6);
    head.writeUInt16LE(8, 8); head.writeUInt16LE(0, 10); head.writeUInt16LE(0x21, 12); // fixed date, 1980-01-01, so builds are reproducible
    head.writeUInt32LE(crc, 14); head.writeUInt32LE(comp.length, 18); head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(name.length, 26); head.writeUInt16LE(0, 28);
    local.push(head, name, comp);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE((3 << 8) | 20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8);
    cen.writeUInt16LE(8, 10); cen.writeUInt16LE(0, 12); cen.writeUInt16LE(0x21, 14); cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(comp.length, 20); cen.writeUInt32LE(data.length, 24); cen.writeUInt16LE(name.length, 28);
    cen.writeUInt32LE((0o100644 << 16) >>> 0, 38);
    cen.writeUInt32LE(offset, 42);
    central.push(cen, name);
    offset += head.length + name.length + comp.length;
  }
  const cenBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cenBuf.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, cenBuf, end]);
}

const inFolder = (folder, root, file) => [folder, ...relative(root, file).split(sep)].join("/");
const skillFiles = walk(SKILL).sort();

const skillZip = zip(skillFiles.map((f) => ({ name: inFolder("lab-question-writer", SKILL, f), data: readFileSync(f) })));

// The Gem kit: no scripts, since a Gem can't run code.
const gemFiles = skillFiles.filter((f) => f.includes(`${sep}references${sep}`) || f.includes(`${sep}assets${sep}`));
const gemNames = gemFiles.map((f) => basename(f));
const clash = gemNames.find((n, i) => gemNames.indexOf(n) !== i);
if (clash) throw new Error(`Two Gem kit files are both called ${clash}`);
const gemZip = zip([
  { name: "lab-question-writer-gem-kit/INSTRUCTIONS.md", data: readFileSync(GEM_INSTRUCTIONS) },
  ...gemFiles.map((f) => ({ name: `lab-question-writer-gem-kit/${basename(f)}`, data: readFileSync(f) })),
]);

mkdirSync(OUT_DIR, { recursive: true });
const outputs = { "lab-question-writer.zip": skillZip, "lab-question-writer-gem-kit.zip": gemZip };
const sums = [];
for (const [name, buf] of Object.entries(outputs)) {
  writeFileSync(join(OUT_DIR, name), buf);
  sums.push(`${createHash("sha256").update(buf).digest("hex")}  ${name}`);
}
writeFileSync(join(OUT_DIR, "SHA256SUMS.txt"), sums.join("\n") + "\n");
console.log(`Packaged ${skillFiles.length} skill files and the Gem kit into ${OUT_DIR}/`);
console.log(sums.join("\n"));
