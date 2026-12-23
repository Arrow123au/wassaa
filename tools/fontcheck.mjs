// FOGLINE font coverage check. The fonts in assets/fonts are subsets that hold only the characters the game uses,
// so a new kanji in the UI text would fall back to a system font. This finds such characters.
//   node tools/fontcheck.mjs           → PASS, or the missing characters per font (exit code 1)
//   node tools/fontcheck.mjs --chars   → every character the game uses, for re-subsetting (pyftsubset --text-file)
// Scans index.html and js/**/*.js without their comments. How to rebuild the subsets: AGENTS.md「フォント」.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** ASCII; the signs that stand between figures (· × – — … → −); the Japanese ranges: CJK punctuation, kana, CJK ideographs (ext A,
 *  unified, compatibility), full-width forms. */
const ASCII = [[0x21, 0x7e]];
const SIGNS = [0xb7, 0xd7, 0x2013, 0x2014, 0x2026, 0x2192, 0x2212].map((c) => [c, c]);
const JAPANESE = [[0x21, 0x7e], [0x3000, 0x30ff], [0x31f0, 0x31ff], [0x3400, 0x4dbf], [0x4e00, 0x9fff], [0xf900, 0xfaff], [0xff00, 0xffef]];

/** The bundled fonts and the ranges each must cover. Other symbols may fall back; the source fonts lack some of them. */
export const FONTS = [
  { file: 'ZenKakuGothicNew-Regular.woff2', ranges: JAPANESE },
  { file: 'ZenKakuGothicNew-Medium.woff2', ranges: JAPANESE },
  { file: 'ZenKakuGothicNew-Bold.woff2', ranges: JAPANESE },
  { file: 'DelaGothicOne-Regular.woff2', ranges: JAPANESE },
  { file: 'BigShouldersDisplay.woff2', ranges: [...ASCII, ...SIGNS] },
];

const KNOWN_TAGS = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep',
  'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS',
  'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln',
  'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf',
  'Silf', 'Glat', 'Gloc', 'Feat', 'Sill'];

/** Code points a WOFF2 font maps to a real glyph, read from its cmap table (WOFF2 never transforms cmap). */
export function woff2Codepoints(buf) {
  if (buf.toString('latin1', 0, 4) !== 'wOF2') throw new Error('not a WOFF2 file');
  const numTables = buf.readUInt16BE(12);
  const compressed = buf.readUInt32BE(20);
  let o = 48;
  const base128 = () => {
    let v = 0;
    for (let i = 0; i < 5; i++) { const b = buf[o++]; v = v * 128 + (b & 127); if (!(b & 128)) return v; }
    throw new Error('bad UIntBase128');
  };
  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const flags = buf[o++];
    const tag = (flags & 63) === 63 ? buf.toString('latin1', o, (o += 4)) : KNOWN_TAGS[flags & 63];
    const version = flags >> 6;
    const origLength = base128();
    const transformed = tag === 'glyf' || tag === 'loca' ? version === 0 : version !== 0;
    tables.push({ tag, length: transformed ? base128() : origLength });
  }
  const data = zlib.brotliDecompressSync(buf.subarray(o, o + compressed));
  let off = 0;
  for (const t of tables) {
    if (t.tag === 'cmap') return cmapCodepoints(data.subarray(off, off + t.length));
    off += t.length;
  }
  throw new Error('no cmap table');
}

function cmapCodepoints(c) {
  const set = new Set();
  const n = c.readUInt16BE(2);
  for (let i = 0; i < n; i++) {
    const rec = 4 + i * 8;
    const pid = c.readUInt16BE(rec), eid = c.readUInt16BE(rec + 2), at = c.readUInt32BE(rec + 4);
    if (!(pid === 0 || (pid === 3 && (eid === 1 || eid === 10)))) continue;
    const fmt = c.readUInt16BE(at);
    if (fmt === 4) {
      const segX2 = c.readUInt16BE(at + 6);
      const ends = at + 14, starts = ends + segX2 + 2, deltas = starts + segX2, ranges = deltas + segX2;
      for (let s = 0; s < segX2; s += 2) {
        const end = c.readUInt16BE(ends + s), start = c.readUInt16BE(starts + s);
        const delta = c.readUInt16BE(deltas + s), ro = c.readUInt16BE(ranges + s);
        for (let cp = start; cp <= end && cp !== 0xffff; cp++) {
          let g = ro === 0 ? (cp + delta) & 0xffff : c.readUInt16BE(ranges + s + ro + (cp - start) * 2);
          if (ro !== 0 && g) g = (g + delta) & 0xffff;
          if (g) set.add(cp);
        }
      }
    } else if (fmt === 12) {
      const groups = c.readUInt32BE(at + 12);
      for (let k = 0; k < groups; k++) {
        const p = at + 16 + k * 12;
        const a = c.readUInt32BE(p), b = c.readUInt32BE(p + 4), g0 = c.readUInt32BE(p + 8);
        for (let cp = a; cp <= b; cp++) if (g0 + (cp - a)) set.add(cp);
      }
    }
  }
  return set;
}

function sourceFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) sourceFiles(p, out);
    else if (/\.m?js$/.test(e.name)) out.push(p);
  }
  return out;
}

/** Drop comments: block comments, HTML comments, and line comments that start a line or follow a space or bracket. */
export function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/(^|[\s;{}(),])\/\/.*$/gm, '$1');
}

/** Every visible character in the game's sources outside comments, as sorted code points. */
export function usedCodepoints(base = root) {
  const files = [path.join(base, 'index.html'), ...sourceFiles(path.join(base, 'js'))];
  const set = new Set();
  for (const f of files) for (const ch of stripComments(fs.readFileSync(f, 'utf8'))) {
    const cp = ch.codePointAt(0);
    if (cp >= 0x20 && cp !== 0x7f) set.add(cp);
  }
  return [...set].sort((a, b) => a - b);
}

/** [{file, missing: [code points]}] for every bundled font. */
export function checkFonts(base = root) {
  const used = usedCodepoints(base);
  return FONTS.map((f) => {
    const have = woff2Codepoints(fs.readFileSync(path.join(base, 'assets/fonts', f.file)));
    const need = used.filter((cp) => f.ranges.some(([a, b]) => cp >= a && cp <= b));
    return { file: f.file, missing: need.filter((cp) => !have.has(cp)) };
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--chars')) {
    process.stdout.write(String.fromCodePoint(...usedCodepoints()) + '\n');
  } else {
    let bad = 0;
    for (const r of checkFonts()) {
      if (!r.missing.length) continue;
      bad++;
      console.log(r.file + ': ' + r.missing.length + ' 文字がない → ' + String.fromCodePoint(...r.missing.slice(0, 80)) + (r.missing.length > 80 ? ' …' : ''));
    }
    console.log(bad ? 'FONT CHECK FAILED（作り直し方は AGENTS.md の「フォント」）' : 'FONT CHECK PASS (' + usedCodepoints().length + ' chars in use)');
    process.exitCode = bad ? 1 : 0;
  }
}
