// The index stays a string of four-character words. Individual entries are the codes used since 0.8.
// Dense pages use an immutable dictionary of those same codes. Reordering the catalogue is safe.
// A page header (!008 …) and each of its 18-bit words (~aaa) are outside the item alphabet.
import { PAGES } from '../data/dexpages.js';

export const DIGITS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const pages = new Map();
const address = new Map();
for (const [tag, list] of Object.entries(PAGES)) {
  const page = { tag, list, length: Math.ceil(list.length / 18) };
  pages.set(tag, page);
  list.forEach((code, i) => address.set(code, { page, i }));
}

export function readIndex(text) {
  const result = new Set();
  for (let i = 0; i + 4 <= text.length; i += 4) {
    const word = text.slice(i, i + 4);
    const page = pages.get(word);
    if (!page) {
      // Keep an unknown page intact, even when many of its words are identical.
      const start = i;
      if (word[0] === '!') while (i + 8 <= text.length && text[i + 4] === '~') i += 4;
      result.add(text.slice(start, i + 4));
      continue;
    }
    // Stop at a torn page. A following ordinary code or independent page can still be recovered.
    for (let j = 0; j < page.length && i + 8 <= text.length && text[i + 4] === '~'; j++) {
      i += 4;
      for (let k = 0; k < 3; k++) {
        const n = DIGITS.indexOf(text[i + 1 + k]);
        if (n <= 0) continue;
        for (let bit = 0; bit < 6; bit++) {
          const index = 18 * j + 6 * k + bit;
          if ((n & (1 << bit)) && index < page.list.length) result.add(page.list[index]);
        }
      }
    }
  }
  return result;
}

function block(page, bits) {
  let out = page.tag;
  for (let i = 0; i < bits.length; i += 3) out += '~' + DIGITS[bits[i]] + DIGITS[bits[i + 1]] + DIGITS[bits[i + 2]];
  return out;
}

export function writeIndex(set) {
  const counts = new Map();
  for (const code of set) {
    const addr = address.get(code);
    if (addr) counts.set(addr.page, (counts.get(addr.page) || 0) + 1);
  }
  const packed = new Map();
  for (const [page, count] of counts) {
    if (count > 1 + page.length) packed.set(page, new Uint8Array(3 * page.length));
  }
  if (!packed.size) return [...set].join('');
  let out = '';
  for (const code of set) {
    const addr = address.get(code), bits = addr && packed.get(addr.page);
    if (!bits) { out += code; continue; }  // keep sparse entries and codes from other editions
    bits[Math.floor(addr.i / 6)] |= 1 << (addr.i % 6);
  }
  for (const [page, bits] of packed) out += block(page, bits);
  return out;
}
