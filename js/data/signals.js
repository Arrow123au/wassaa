// 霧中通信 — two sides of the same night. Each station plays its first missing entry.
export const STATIONS = {
  port: { name: '霧浜港務局', frequency: '84.6', cargo: 'v_spool', find: 'v_chart', weapon: 'smg_tern', ammo: 'a9_ap' },
  refinery: { name: '潮見消防隊', frequency: '92.1', cargo: 'v_relay', find: 'v_prism', weapon: 'dmr_shear', ammo: 'a556_ap' },
};

export const RECORDINGS = [
  { id: 'roll', map: 'port', time: '02:08', title: '足りない一隻',
    text: '避難船、十二隻を確認。……待て。十三番の札が残ってる。あの船は誰が出した？' },
  { id: 'knock', map: 'port', time: '02:17', title: '鉄を打つ音',
    text: '沖から三つ、間を置いて二つ。あれは浮標の音じゃない。誰かが船べりを叩いてる。霧笛を止めろ。' },
  { id: 'lantern', map: 'port', time: '02:31', title: '赤い灯',
    text: '潮見の方角に、赤い光。三つ、二つ。……了解。十三番の札は、まだ裏返さずにおく。' },
  { id: 'berth', map: 'refinery', time: '02:12', title: '戻り船',
    text: '十三番船より消防隊。桟橋の先に人がいる。いったん港を離れる。定員？　毛布を海に捨てれば乗れるさ。' },
  { id: 'match', map: 'refinery', time: '02:24', title: '最後の一本',
    text: 'こちら潮見。全員乗ったが、白潮で船の電源が落ちた。港に合図を送る。発炎筒を一本、貸してくれ。' },
  { id: 'dawn', map: 'refinery', time: '04:46', title: '朝の点呼',
    text: '岸壁の皆さん、綱を頼む。乗員二名、避難者十七名。それと、さっき生まれた子が一人。名簿に一行、足してくれ。' },
];

export function recordingsFor(map) {
  return RECORDINGS.filter((r) => r.map === map);
}

// Use known IDs only. A damaged save must not grant progress or arbitrary display text.
export function archived(profile, map) {
  const ids = profile?.flags?.recordings;
  return Array.isArray(ids) ? RECORDINGS.filter((r) => (!map || r.map === map) && ids.includes(r.id)) : [];
}

export function nextRecording(profile, map) {
  const have = archived(profile, map);
  return recordingsFor(map).find((r) => !have.includes(r));
}
