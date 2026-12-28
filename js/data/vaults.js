// Three floating vaults on each open coast. A door faces a walkable quay. The hull only occupies water.
// The position in this list is also the permanent order of doors 1–3 after the old vault (door 0).
// each: how many of every kind of its goods lie on the shelf. With one of each a vault held less than the open boxes on its quay,
// and the golden card was worth as much at the counter as both of its openings.
export const GRADES = [
  { mark: '青', color: '#6ac8f8', points: 1, rate: .004, uses: 6, each: 2 },
  { mark: '紫', color: '#cc98ff', points: 2, rate: .0025, uses: 4, each: 3 },
  { mark: '金', color: '#f5c342', points: 3, rate: .0012, uses: 2, each: 5 },
];

const coast = {
  // stem, nearest landmark, vault name, centre, direction to land, goods on the three shelves
  port: [
    ['mesh', '網干し場', '網元', 29, 162, 0, -1, 'sea cloth tool'],
    ['lamp', '赤灯台', '灯油', 185, 161, 0, -1, 'elec ind sea'],
    ['liner', '新客船ターミナル', '一等船室', 122, 98, 0, 1, 'doc art jewel'],
  ],
  refinery: [
    ['axle', '油送車庫', '配車', 37, 83, -1, 0, 'tool ind elec'],
    ['filter', '排水処理池', '採水', 87, 87, 0, 1, 'ind medsup tool'],
    ['sample', '品質試験所', '標準品', 135, 77, 0, 1, 'elec doc medsup'],
  ],
  shipyard: [
    ['scrap', '古鉄置場', '検量', 111, 114, -1, 0, 'ind part tool'],
    ['model', '試験水槽', '試作船', 122, 100, 1, 0, 'sea coll elec'],
    ['loft', '現図場', '原図', 114, 36, 1, 0, 'doc tool art'],
  ],
  // Tools on two of its shelves: the card of the map names them among what lies there often, and the shelves of the other coasts are full of them.
  cape: [
    ['staff', '検潮所', '潮位', 112, 139, -1, 0, 'elec tool sea'],
    ['flotsam', '座礁した検疫船', '船荷', 199, 57, -1, 0, 'coll tool jewel'],
    ['ward', '離れ病棟', '診療録', 127, 58, 1, 0, 'medsup doc elec'],
  ],
};

export const VAULTS = Object.fromEntries(Object.entries(coast).map(([map, rooms]) => [
  map, rooms.map(([id, zone, title, cx, cy, dx, dy, goods], i) => ({
    id: 'float_' + id, key: 'key_quay_' + id, map, zone, name: title + '保管庫', card: i === 2,
    grade: i + 1, ...GRADES[i], cx, cy, dx, dy, x: cx + dx * 2, y: cy + dy * 2, goods: goods.split(' '),
  })),
]));
export const VAULT_BY_ID = Object.fromEntries(Object.values(VAULTS).flat().map(v => [v.id, v]));
export const vaultLabel = v => v.mark + '・' + v.name;

// The base maps stay reproducible. Each 5×5 hull occupies water outside the original districts.
// Apply this to the raid and the departure chart alike. Never stamp on a cut-down test map.
export function vaultCells(m, visit) {
  if (!m.core || !VAULTS[m.id]) return;
  for (const v of VAULTS[m.id]) {
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      const x = v.cx + i, y = v.cy + j;
      const ch = x === v.x && y === v.y ? 'D' : Math.max(Math.abs(i), Math.abs(j)) === 2 ? '#'
        : i === -v.dx && j === -v.dy ? 'K' : '_';
      visit(x, y, ch, v);
    }
  }
}
