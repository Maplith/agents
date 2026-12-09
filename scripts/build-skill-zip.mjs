// Packs plugins/maplith/skills/maplith/SKILL.md as maplith-skill.zip, the file
// a person uploads to Claude (Settings → Capabilities → Skills) when they do
// not use Claude Code. The zip holds one folder, maplith/, with SKILL.md in it.
//
//   node scripts/build-skill-zip.mjs               write dist/maplith-skill.zip
//   node scripts/build-skill-zip.mjs --out <dir>   write <dir>/maplith-skill.zip
//   node scripts/build-skill-zip.mjs --check       build it, read it back, write nothing
//
// The zip is built for a release and attached to it; it is not kept in the
// repository, and the plugin folder holds no archive. The bytes depend on
// SKILL.md alone: stored (not compressed), with a fixed timestamp, so a
// rebuild of the same text gives the same file. No dependencies.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const SKILL_PATH = join(ROOT, 'plugins', 'maplith', 'skills', 'maplith', 'SKILL.md');
export const ZIP_NAME = 'maplith-skill.zip';
export const ZIP_PATH = join(ROOT, 'dist', ZIP_NAME);
export const ENTRY = 'maplith/SKILL.md';

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

// 2026-01-01 00:00 in MS-DOS date and time.
const DOS_TIME = 0;
const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;

/** A zip with one stored file. */
export function skillZip(content) {
  const name = Buffer.from(ENTRY, 'utf8');
  const data = Buffer.from(content);
  const crc = crc32(data);
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4); // version needed
  local.writeUInt16LE(0x0800, 6); // UTF-8 names
  local.writeUInt16LE(0, 8); // stored
  local.writeUInt16LE(DOS_TIME, 10);
  local.writeUInt16LE(DOS_DATE, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(data.length, 22);
  local.writeUInt16LE(name.length, 26);
  local.writeUInt16LE(0, 28);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4); // made by
  central.writeUInt16LE(20, 6); // version needed
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(0, 10);
  central.writeUInt16LE(DOS_TIME, 12);
  central.writeUInt16LE(DOS_DATE, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(data.length, 24);
  central.writeUInt16LE(name.length, 28);
  central.writeUInt16LE(0, 30); // extra
  central.writeUInt16LE(0, 32); // comment
  central.writeUInt16LE(0, 34); // disk
  central.writeUInt16LE(0, 36); // internal attributes
  central.writeUInt32LE(0, 38); // external attributes
  central.writeUInt32LE(0, 42); // offset of the local header
  const localSize = local.length + name.length + data.length;
  const centralSize = central.length + name.length;
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(1, 8);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(localSize, 16);
  return Buffer.concat([local, name, data, central, name, end]);
}

/** The files in a zip skillZip wrote: [{ name, data }], each stored file's
 *  checksum verified. Throws on anything else (a compressed entry, a bad
 *  checksum, a truncated file), so a reader of this function's result can
 *  trust it. */
export function readStoredZip(zip) {
  const files = [];
  let at = 0;
  while (at + 4 <= zip.length && zip.readUInt32LE(at) === 0x04034b50) {
    if (zip.readUInt16LE(at + 8) !== 0) throw new Error('a compressed entry');
    const crc = zip.readUInt32LE(at + 14);
    const size = zip.readUInt32LE(at + 18);
    const nameLength = zip.readUInt16LE(at + 26);
    const extraLength = zip.readUInt16LE(at + 28);
    const start = at + 30 + nameLength + extraLength;
    if (start + size > zip.length) throw new Error('a truncated entry');
    const data = zip.subarray(start, start + size);
    if (crc32(data) !== crc) throw new Error('a checksum that does not match');
    files.push({ name: zip.subarray(at + 30, at + 30 + nameLength).toString('utf8'), data });
    at = start + size;
  }
  if (at + 4 > zip.length || zip.readUInt32LE(at) !== 0x02014b50) throw new Error('no central directory after the files');
  return files;
}

/** What is wrong with a skill zip for this SKILL.md; empty when nothing is. */
export function skillZipProblems(zip, content) {
  let files;
  try {
    files = readStoredZip(zip);
  } catch (e) {
    return [`not a zip this script wrote: ${e.message}`];
  }
  const problems = [];
  if (files.length !== 1) problems.push(`holds ${files.length} files, not one`);
  else if (files[0].name !== ENTRY) problems.push(`its file is ${files[0].name}, not ${ENTRY}`);
  else if (!files[0].data.equals(Buffer.from(content))) problems.push(`${ENTRY} is not the current SKILL.md`);
  return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2);
  const skill = readFileSync(SKILL_PATH);
  const zip = skillZip(skill);
  const problems = skillZipProblems(zip, skill);
  if (problems.length > 0) {
    console.error(`${ZIP_NAME}: ${problems.join('; ')}`);
    process.exit(1);
  }
  if (args.includes('--check')) {
    console.log(`${ZIP_NAME} builds from plugins/maplith/skills/maplith/SKILL.md (${zip.length} bytes, one file, ${ENTRY})`);
  } else {
    const out = args.includes('--out') ? args[args.indexOf('--out') + 1] : undefined;
    if (args.includes('--out') && !out) {
      console.error('--out needs a folder');
      process.exit(1);
    }
    const path = out ? join(resolve(out), ZIP_NAME) : ZIP_PATH;
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, zip);
    console.log(`wrote ${path} (${zip.length} bytes)`);
  }
}
