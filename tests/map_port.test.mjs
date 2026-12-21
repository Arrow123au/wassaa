// node --test tests/*.test.mjs — the shipped port map passes the map checker.
import test from 'node:test';
import assert from 'node:assert';
import map from '../js/data/map_port.js';
import { checkMap } from '../tools/mapcheck.mjs';
import { GameMap } from '../js/world/map.js';

test('port map passes mapcheck', () => {
  const r = checkMap(map);
  assert.ok(r.ok, r.errors.join('\n'));
});

test('reachability mask: vault sealed until its door opens', () => {
  const m = new GameMap(map);
  assert.ok(m.reach, 'reach mask built');
  const d = m.doors[0];
  assert.ok(d, 'map has a locked door');
  // a tile behind the door (vault interior) must not be reachable while closed
  let behind = null;
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const tx = d.tx + dx, ty = d.ty + dy;
    if (m.walkable(tx, ty) && !m.reachable(tx, ty)) behind = [tx, ty];
  }
  assert.ok(behind, 'one side of the door is unreachable while locked');
  for (let i = 0; i < 200; i++) {
    const p = m.nearestFree(behind[0] * 32 + 16, behind[1] * 32 + 16, 6);
    assert.ok(p && m.reachable(Math.floor(p[0] / 32), Math.floor(p[1] / 32)));
  }
  m.setDoorOpen(d.tx, d.ty);
  assert.ok(m.reachable(behind[0], behind[1]), 'vault reachable after opening');
});
