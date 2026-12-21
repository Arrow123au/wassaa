// 霧中通信 — three sides of the same night. Each station plays its first missing entry.
// By the clock the story starts in the dry dock (01:38), crosses the port and the refinery and ends at dawn (04:46).
// 三つ、間を置いて二つ: the shipwright's signal for "no leaks", heard again from the sea by the harbour office.
export const STATIONS = {
  port: { name: '霧浜港務局', frequency: '84.6', cargo: 'v_spool', find: 'v_chart', weapon: 'smg_tern', ammo: 'a9_ap' },
  refinery: { name: '潮見消防隊', frequency: '92.1', cargo: 'v_relay', find: 'v_prism', weapon: 'dmr_shear', ammo: 'a556_ap' },
  shipyard: { name: '黒崎船渠', frequency: '79.3', cargo: 'v_mallet', find: 'v_axe', weapon: 'sg_cormorant', ammo: 'a12_slug' },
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
  { id: 'dock', map: 'shipyard', time: '01:38', title: '数に入れるな',
    text: 'こちら黒崎、第一乾ドック。十三番船は機関の片方を外したままだ。避難船の数には入れるな。……人なら、あと十数人は乗せられるがな。' },
  { id: 'mallet', map: 'shipyard', time: '01:51', title: '三つと二つ',
    text: '棟梁が木槌で船底を叩いて回ってる。三つ、間を置いて二つ。「漏れなし」の合図だ。……よし、片肺で出す。ドックに水を入れろ。' },
  { id: 'gate', map: 'shipyard', time: '02:03', title: '水門の男',
    text: '停電で水門が止まった。棟梁が手で押さえてる。十三番、今のうちに抜けろ！　……棟梁は？　乗ってない。手を離したら、門が閉まるんだ。' },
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
