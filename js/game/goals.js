// What one raid adds to a goal: the same question for the requests of the traders, the main story and the notices on the board.
// Pure: reads the goal and the result of the raid (Raid.end()), changes nothing.

/**
 * Kills of a raid that count for a goal: by faction, or from the log ([faction, class of the gun, head, metres, mark]) when it asks how. assists: { faction: n } that
 * somebody else has finished after I had hit them. They count where only the enemy matters; how he was killed is up to whoever has done it.
 */
export function killsFor(g, kills, log, assists = {}) {
  if (!g.wclass && !g.head && !g.from) return [kills, assists].reduce((s, o) => s + (g.faction ? o[g.faction] || 0 : Object.values(o).reduce((a, n) => a + n, 0)), 0);
  return (log || []).filter((e) => (!g.faction || e[0] === g.faction) && inThatWay(g, e)).length;
}
const inThatWay = (g, [, cls, head, m]) => (!g.wclass || cls === g.wclass) && (!g.head || head) && m >= (g.from || 0);

/** The conditions of a goal. All but the weather are about the whole way, so they ask for coming home, too. */
function holds(g, r) {
  if (g.when && !g.when.includes(r.weather)) return false;
  const way = g.hush || g.peace || g.whole !== undefined || g.under || g.home;
  if (way && r.state !== 'extracted') return false;
  if (g.hush && r.shots) return false;
  if (g.peace && Object.values(r.kills || {}).some((n) => n > 0)) return false;
  if (g.whole !== undefined && !(r.dmgTaken <= g.whole)) return false;
  return !g.under || r.time <= g.under * 60;
}

/** How much the raid adds to the progress of goal `g` of the request `id` (0: nothing). recording: did it bring a new one home? */
export function raidProgress(g, r, id, recording = null) {
  // Older results without a map came from the port. Use the actual raid, never the current hub selection.
  if (g.map !== 'any' && (g.map ?? 'port') !== (r.map ?? 'port')) return 0;
  if (!holds(g, r)) return 0;
  const out = r.state === 'extracted';
  switch (g.type) {
    case 'kill': return killsFor(g, r.kills || {}, r.log, r.assists);
    case 'unlock': return r.unlocked || 0;
    case 'extract': return out && (!g.signal || recording) ? 1 : 0;
    case 'extract_via': return out && r.exId === g.extract ? 1 : 0;
    case 'switch': return (r.switches || []).includes(g.switch) ? 1 : 0;
    case 'loot_value': return out && (r.lootValue || 0) >= (g.n || 0) ? g.n : 0;
    case 'visit': return g.zones.every((z) => (r.zones?.[z] || 0) >= (g.stay || 0.5)) ? 1 : 0;
    // Somebody else of the party may have got him. Where the way matters it has to be one's own shot.
    case 'wanted': return (r.log || []).some((e) => e[4] === id && inThatWay(g, e)) || (!g.wclass && !g.head && !g.from && (r.marks || []).includes(id)) ? 1 : 0;
    default: return 0;
  }
}
