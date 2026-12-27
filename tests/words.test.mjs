// One name for one thing: words the game must not show, with the word it uses instead (AGENTS.md「画面の文言」).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { stripComments } from '../tools/fontcheck.mjs';

const root = new URL('../', import.meta.url);
const INSTEAD = {
  発煙筒: '発炎筒', 全部: 'すべて', 体力: 'HP', 脱出口: '脱出地点', 金庫室: '保管庫',
  要操作: '要起動', 制御盤を操作: '制御盤を起動', 制御盤の操作: '制御盤の起動',
  キーカード: 'カードキー', 耐圧計: '圧力計', セミオート: '単発', フルオート: '連射',
  補給物資: '封鎖物資箱', 旧い: '古い',
  ランナー: '客・同業者', レイダー: '客・同業者',   // what other games call their players (docs/research/brief.md §6)
};

test('the game calls every thing by one name', () => {
  const files = ['index.html', ...readdirSync(new URL('js/', root), { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => 'js/' + f)];
  assert.ok(files.length > 40, files.length + ' files');
  const found = [];
  for (const f of files) {
    stripComments(readFileSync(new URL(f, root), 'utf8')).split('\n').forEach((line) => {
      for (const [word, use] of Object.entries(INSTEAD)) if (line.includes(word)) found.push(f + ': ' + word + ' → ' + use + '   ' + line.trim().slice(0, 80));
    });
  }
  assert.deepEqual(found, []);
});
