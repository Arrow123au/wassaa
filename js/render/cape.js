// Site art for 鴎崎検疫岬 (Kamomezaki Quarantine Cape): the Fresnel lighthouse tower and foghorn promontory, the pre-war
// quarantine pavilions, the stepped stone tide cistern (地下潮位渠), the Stevenson weather screens and the cargo cage of the
// cliffside ropeway (荷揚げ籠, exit id 'gondola'). All geometry comes from the map definition (tools/mapgen_cape.mjs). Static
// chunks paint statelessly with deterministic coordinates; dynamic hooks animate the arriving cage and the sweeping beam of
// the auxiliary light (予備灯).
import { TAU } from '../core/util.js';
import { disc, steel } from './refinery.js';

const T = 32;
const INK = '#060a0a';
const SHADE = 'rgba(2,6,6,';
const CHALK = 'rgba(220,224,212,';
const STONE = ['#464f4c', '#525b58', '#3c4542', '#5b6460'];
const WOOD = ['#5d4830', '#6c5338', '#54412c', '#77603f'];

function rnd(a, b = 0) { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }
function rect(g, x, y, w, h, color) { g.fillStyle = color; g.fillRect(x, y, w, h); }
function ring(g, x, y, r, width, color) { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
function blot(g, x, y, rx, ry, color, a = 0) { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); }
function line(g, color, width, pts) {
  g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.stroke();
}

/** Sunken stone tide cistern (地下潮位渠): stepped granite walls, central drainage channel, four stone stairways. */
function paintCistern(g, c) {
  const x = c.x * T, y = c.y * T, w = c.w * T, h = c.h * T, st = (c.step || 2) * T;
  rect(g, x - 3, y - 3, w + 6, h + 6, INK);
  rect(g, x, y, w, h, '#2c3635');
  // stepped stone ledges
  for (let k = 1; k <= 2; k++) {
    const o = k * (st / 2);
    rect(g, x + o - 2, y + o - 2, w - 2 * o + 4, h - 2 * o + 4, INK);
    rect(g, x + o, y + o, w - 2 * o, h - 2 * o, k === 1 ? '#364240' : '#232c2b');
    g.strokeStyle = 'rgba(210,224,218,0.16)'; g.lineWidth = 1.5;
    g.strokeRect(x + o + 1, y + o + 1, w - 2 * o - 2, h - 2 * o - 2);
  }
  // central wet tidal sluice groove (flush with floor)
  const gx = x + st + 16, gy = y + h / 2 - 10, gw = w - 2 * st - 32;
  rect(g, gx, gy, gw, 20, '#131d1d');
  rect(g, gx + 2, gy + 3, gw - 4, 14, '#1b2d2e');
  for (let sx = gx + 12; sx < gx + gw - 12; sx += 18) rect(g, sx, gy + 1, 3, 18, '#394644');
  // moss & salt stains
  for (let i = 0; i < 18; i++) {
    const px = x + st + 14 + rnd(i, 3) * (w - 2 * st - 28);
    const py = y + st + 14 + rnd(i, 7) * (h - 2 * st - 28);
    blot(g, px, py, 8 + rnd(i, 11) * 14, 5 + rnd(i, 13) * 9, i & 1 ? 'rgba(62,92,76,0.22)' : 'rgba(195,208,204,0.1)', rnd(i, 19) * 3);
  }
  // stone stairways
  for (const [sx, sy, sw, sh, dir] of c.stairs || []) {
    const px = sx * T, py = sy * T, pw = sw * T, ph = sh * T;
    rect(g, px - 1, py - 1, pw + 2, ph + 2, INK);
    rect(g, px, py, pw, ph, '#4c5754');
    const horiz = dir === 'e' || dir === 'w';
    const steps = horiz ? Math.max(3, sw * 3) : Math.max(3, sh * 3);
    for (let i = 0; i < steps; i++) {
      if (horiz) {
        const tx = px + (i / steps) * pw;
        rect(g, tx, py + 1, 2, ph - 2, 'rgba(12,18,17,0.65)');
        rect(g, tx + 2, py + 1, 1.5, ph - 2, 'rgba(226,234,228,0.2)');
      } else {
        const ty = py + (i / steps) * ph;
        rect(g, px + 1, ty, pw - 2, 2, 'rgba(12,18,17,0.65)');
        rect(g, px + 1, ty + 2, pw - 2, 1.5, 'rgba(226,234,228,0.2)');
      }
    }
  }
}

// The haul cables run RUN tiles out over the sea (farther than anybody on the platform sees) and sag SAG px per px on the way
// out; the cage leaves the support at their far end and comes in on them at CAGE_V tiles per second. Farther than BEYOND tiles from
// the platform it is over the land on the other side.
const RUN = 42, SAG = 0.0184, CAGE_V = 0.745, BEYOND = 22;
/** Is the cage still over the other shore, where people walk about under it? */
export const cageAloft = (ex, t) => ex.openAt != null && (ex.openAt - t) * CAGE_V > BEYOND;
const cableY = (h, k) => h * (k ? 0.68 : 0.32);
/** Where the cage hangs at the moment t: its middle, in px. */
export function cageAt(cable, ex, t, tile) {
  const x = (cable.x + cable.w + 0.9 + CAGE_V * Math.max(0, ex.openAt - t)) * tile;
  return { x, y: (cable.y + cable.h / 2) * tile + (x - cable.x * tile - 8) * SAG };
}

/** Cliffside ropeway platform and steel suspension cables extending over the eastern sea cliff. */
function paintCablePlatform(g, cb) {
  const x = cb.x * T, y = cb.y * T, w = cb.w * T, h = cb.h * T;
  rect(g, x - 2, y - 2, w + 4, h + 4, INK);
  rect(g, x, y, w, h, '#3a4341');
  // timber & steel decking planks
  for (let py = y + 4; py < y + h - 4; py += 10) {
    rect(g, x + 3, py, w - 6, 7, WOOD[(py / 10 | 0) % 4]);
    rect(g, x + 3, py, w - 6, 1.5, 'rgba(255,238,208,0.14)');
  }
  // yellow/black hazard edge facing the cliff
  for (let py = y + 2; py < y + h - 6; py += 16) {
    rect(g, x + w - 9, py, 7, 8, '#c79b46');
    rect(g, x + w - 9, py + 8, 7, 8, '#1a201f');
  }
  // heavy twin haul cables stretching east out over the sea
  const x0 = x + 8, x1 = x + w + RUN * T, fall = (x1 - x0) * SAG;
  for (const cy of [y + cableY(h, 0), y + cableY(h, 1)]) {
    line(g, 'rgba(6,10,10,0.65)', 5, [x0, cy + 4, x1, cy + 6 + fall]);
    line(g, '#8d9994', 2.8, [x0, cy, x1, cy + fall]);
    line(g, 'rgba(232,240,236,0.35)', 1, [x0, cy - 0.8, x1, cy - 0.8 + fall]);
    disc(g, x + 12, cy, 6, INK);
    disc(g, x + 12, cy, 4, '#67736f');
  }
}

/** Seawall stone steps & landing terrace on the southern shore. */
function paintSeawall(g, sw) {
  const x = sw.x * T, y = sw.y * T, w = sw.w * T, h = sw.h * T;
  rect(g, x - 2, y - 2, w + 4, h + 4, INK);
  rect(g, x, y, w, h, '#46514e');
  for (let i = 0; i < 6; i++) {
    const sy = y + 6 + i * ((h - 12) / 6);
    rect(g, x + 4, sy, w - 8, 2.2, 'rgba(8,14,13,0.62)');
    rect(g, x + 4, sy + 2.2, w - 8, 1.4, 'rgba(222,232,226,0.22)');
  }
  for (let bx = x + 18; bx < x + w - 12; bx += 48) {
    disc(g, bx, y + h - 10, 6.5, INK);
    disc(g, bx, y + h - 10, 4.5, '#7c857e');
  }
}

/** Ground decals: quarantine cross markings, bay outlines, drainage trenches, wall lamp light pools. */
function drawDecal(g, p) {
  const x = p.x * T, y = p.y * T, w = p.w * T, h = p.h * T;
  if (GROUND[p.kind]) {
    g.save();
    g.translate(x, y);
    GROUND[p.kind](g, w, h, p.x * 31 + p.y, p);
    g.restore();
  } else if (p.kind === 'bay') {
    g.save();
    g.strokeStyle = 'rgba(208,184,116,0.34)'; g.lineWidth = 2;
    g.setLineDash([10, 7]); g.strokeRect(x + 2, y + 2, w - 4, h - 4); g.setLineDash([]);
    g.restore();
  } else if (p.kind === 'cross') {
    // faded pre-war quarantine emblem painted on courtyard concrete, teal like every medical mark here (a red cross is a protected emblem)
    const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * 0.42, teal = 'rgba(71,151,137,0.36)';
    ring(g, cx, cy, r, 2.5, 'rgba(196,186,154,0.24)');
    rect(g, cx - r * 0.55, cy - r * 0.17, r * 1.1, r * 0.34, teal);
    for (const s of [-0.55, 0.17]) rect(g, cx - r * 0.17, cy + r * s, r * 0.34, r * 0.38, teal);
  } else if (p.kind === 'trench') {
    rect(g, x, y, w, h, '#141b1a');
    g.strokeStyle = 'rgba(140,152,146,0.28)'; g.lineWidth = 1;
    if (w > h) {
      for (let tx = x + 4; tx < x + w - 4; tx += 7) line(g, 'rgba(120,132,128,0.34)', 1.4, [tx, y + 1, tx, y + h - 1]);
    } else {
      for (let ty = y + 4; ty < y + h - 4; ty += 7) line(g, 'rgba(120,132,128,0.34)', 1.4, [x + 1, ty, x + w - 1, ty]);
    }
  } else if (p.kind === 'helipad') {
    const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * 0.44;
    ring(g, cx, cy, r, 3.2, 'rgba(216,188,108,0.3)');
    rect(g, cx - 14, cy - 18, 5, 36, 'rgba(216,188,108,0.3)');
    rect(g, cx + 9, cy - 18, 5, 36, 'rgba(216,188,108,0.3)');
    rect(g, cx - 14, cy - 2.5, 28, 5, 'rgba(216,188,108,0.3)');
  } else if (p.kind === 'lamp') {
    const cx = p.dir === 'w' ? x + w : p.dir === 'e' ? x : x + w / 2;
    const cy = p.dir === 'n' ? y + h : p.dir === 's' ? y : y + h / 2;
    const R = Math.min(w, h);            // the box holds half a disc: a larger radius is cut off in straight edges
    const gr = g.createRadialGradient(cx, cy, 2, cx, cy, R);
    gr.addColorStop(0, 'rgba(255,214,142,0.22)');
    gr.addColorStop(0.5, 'rgba(255,196,112,0.08)');
    gr.addColorStop(1, 'rgba(255,196,112,0)');
    g.fillStyle = gr;
    g.fillRect(x, y, w, h);
  }
}

function lampHead(g, p) {
  const cx = (p.dir === 'w' ? p.x + p.w : p.dir === 'e' ? p.x : p.x + p.w / 2) * T;
  const cy = (p.dir === 'n' ? p.y + p.h : p.dir === 's' ? p.y : p.y + p.h / 2) * T;
  disc(g, cx, cy, 4.2, INK);
  disc(g, cx, cy, 2.6, '#ffdf9a');
}

/** Fresnel lighthouse tower of the cape (鴎崎灯台): 4x4 tile stone plinth, white concrete cylinder, brass lantern & gallery. */
function paintLighthouse(g, tw) {
  const cx = (tw.x + tw.w / 2) * T, cy = (tw.y + tw.h / 2) * T, w = tw.w * T, h = tw.h * T;
  const x0 = tw.x * T, y0 = tw.y * T;
  // cast shadow south-east
  blot(g, cx + 14, cy + 16, w * 0.52, h * 0.52, SHADE + '0.48)');
  // octagonal granite base plinth
  rect(g, x0 + 2, y0 + 2, w - 4, h - 4, INK);
  rect(g, x0 + 5, y0 + 5, w - 10, h - 10, '#4d5653');
  rect(g, x0 + 5, y0 + 5, w - 10, 3, 'rgba(232,238,232,0.25)');
  // weathered white concrete tower drum
  const rOuter = Math.min(w, h) * 0.42;
  disc(g, cx, cy, rOuter + 2.5, INK);
  const gr = g.createRadialGradient(cx - rOuter * 0.28, cy - rOuter * 0.28, 4, cx, cy, rOuter);
  gr.addColorStop(0, '#d8ddd6');
  gr.addColorStop(0.62, '#a5aea8');
  gr.addColorStop(1, '#66706c');
  disc(g, cx, cy, rOuter, gr);
  // salt streaks & rust ribs
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    line(g, 'rgba(34,42,40,0.35)', 1.4, [cx + Math.cos(a) * (rOuter * 0.55), cy + Math.sin(a) * (rOuter * 0.55), cx + Math.cos(a) * rOuter, cy + Math.sin(a) * rOuter]);
  }
  // iron gallery walkway & handrail
  ring(g, cx, cy, rOuter * 0.72, 4, INK);
  ring(g, cx, cy, rOuter * 0.72, 2.2, '#394341');
  // brass & glass Fresnel lantern dome
  const rLan = rOuter * 0.48;
  disc(g, cx, cy, rLan + 2, INK);
  disc(g, cx, cy, rLan, '#263435');
  ring(g, cx, cy, rLan * 0.84, 2.4, '#b88f4a');
  const lens = g.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, rLan * 0.72);
  lens.addColorStop(0, '#fff4cf');
  lens.addColorStop(0.45, '#e8b95c');
  lens.addColorStop(1, 'rgba(184,132,54,0.2)');
  disc(g, cx, cy, rLan * 0.72, lens);
  // copper cupola cap & lightning rod finial
  disc(g, cx, cy, rLan * 0.28, '#4c6d63');
  disc(g, cx, cy, 2.5, '#dfe6dc');
}

// The new headlands. Only paint from the data in this tile group. Every scuff
// stays put when a neighbouring chunk, rain or an off-screen light is redrawn.
const SALT = '#abb4a6', MOSS = '#57746a', OXIDE = '#9a553a', BRASS = '#bba16d';
const FADE = 'rgba(213,226,202,0.24)', SOOT = 'rgba(1,10,11,0.5)';

function polygon(g, color, pts) {
  g.beginPath(); g.moveTo(pts[0], pts[1]);
  for (let i=2; i<pts.length; i+=2) g.lineTo(pts[i], pts[i+1]);
  g.closePath(); g.fillStyle = color; g.fill();
}

// The crossings start inside the old shoreline. Keep stones and shadows
// inside the deck, including rotated pebbles along the two outside edges.
function clipDeck(g, w, h) {
  g.beginPath(); g.rect(0, 0, w, h); g.clip();
}

function lip(g, x, y, w, h, color, border = 2) {
  rect(g, x+3, y+4, w, h, SOOT);
  rect(g, x, y, w, h, INK);
  rect(g, x+border, y+border, w-2*border, h-2*border, color);
  rect(g, x+border, y+border, w-2*border, 2, FADE);
  rect(g, x+border, y+h-border-3, w-2*border, 3, SOOT);
}

function bolts(g, x, y, r, n, color) {
  for (let i=0; i<n; i++) {
    const a = TAU*i/n, u = x+r*Math.cos(a), v = y+r*Math.sin(a);
    disc(g, u+1, v+2, 2.4, INK);
    disc(g, u, v, 1.9, color);
  }
}

function sheave(g, x, y, r, metal) {
  disc(g, x+2, y+4, r+2, SOOT);
  disc(g, x, y, r, INK);
  ring(g, x, y, r*0.83, Math.min(6,r*0.22), metal);
  disc(g, x, y, r*0.54, '#354542');
  bolts(g, x, y, r*0.53, 6, SALT);
  disc(g, x, y, r*0.24, INK);
  disc(g, x-1, y-1, r*0.15, BRASS);
}

// Hull, keel and two thwarts, viewed from above. The tow-line marks the bow.
function cutter(g, width, height, hull) {
  const across=width>height;
  const w=across?height:width, h=across?width:height, cx=w/2;
  g.save();
  if (across) { g.translate(0,height); g.rotate(-Math.PI/2); }
  polygon(g, INK, [cx,1, w*.83,h*.15, w-1,h*.48, w*.85,h-1, w*.15,h-1, 1,h*.48, w*.17,h*.15]);
  polygon(g, hull, [cx,5, w*.78,h*.17, w-5,h*.48, w*.8,h-6, w*.2,h-6, 5,h*.48, w*.22,h*.17]);
  polygon(g, '#272f2b', [cx,11, w*.72,h*.22,w*.85,h*.46,w*.72,h-12,w*.28,h-12,w*.15,h*.46,w*.28,h*.22]);
  rect(g,cx-2,12,4,h-24,WOOD[1]);
  for (const y of [h*.32,h*.61,h*.78]) lip(g, w*.16,y,w*.68,7, WOOD[3],1);
  line(g,BRASS,1.8,[cx,0,cx-3,9,cx,16]);
  g.restore();
  // The lifebuoy sits between the two forward benches.
  ring(g,across?h*.45:cx,across?cx:h*.45,Math.min(10,w*.1),3,SALT);
}

const SHORE = {
  anchorTower(g, w, h) {
    lip(g, 1,1,w-3,h-3, '#384746');
    for (let y=8; y<h-8; y+=36) {
      line(g,INK,6,[8,y, w-8,y+30, w-8,y, 8,y+30]);
      line(g,'#7e8b80',3,[8,y-2, w-8,y+28, w-8,y-2, 8,y+28]);
    }
    for (const x of [6,w-19]) {
      steel(g,x,4,12,h-8,'#ae6549','#593925');
      for (let y=9;y<h-4;y+=24) rect(g,x,y,12,6,INK);
    }
    // Both cable sockets are at the height of the lines that reach this side.
    for (const lane of [0,1]) {
      const cy = (cableY(7,lane)-1)*T + (47*T-8)*SAG;
      steel(g,0,cy-7,w-8,14,SALT,INK);
      sheave(g, 35, cy, 24, OXIDE);
      sheave(g, 72, cy, 12, BRASS);
    }
  },
  lashing(g, w, h) {
    clipDeck(g, w, h);
    lip(g,1,1,w-2,h-3,WOOD[2]);
    for (const y of [4,13,22]) steel(g,3,y,w-7,7,WOOD[3],WOOD[2]);
    for (const x of [9,w-16]) for (let j=0;j<3;j++) rect(g,x+3*j,2,2,h-6,BRASS);
  },
  shingle(g, w, h, k) {
    clipDeck(g, w, h);
    for (let i=0;i<9;i++) {
      const x=8+(w-16)*rnd(k,i), y=7+(h-14)*rnd(i+3,k), r=7+6*rnd(k,20+i);
      blot(g,x+1,y+2,r+2,r*.78,SOOT);
      blot(g,x,y,r,r*.68,STONE[(i+k)%4],i*.67);
      blot(g,x-2,y-2,r*.61,r*.27,FADE,i*.67);
    }
  },

  // Each sloping face follows the blocked cells of one half of a sound mirror.
  // A dark throat on the concave side, a chalky concrete cap on the outside.
  reflector(g, w, h, k, p) {
    const ridge=[];
    for (let j=0; j<=h/T; j++) {
      const x=(p.spine[j] ?? 0)*T+T/2, y=j*T;
      // The cap curves across each stepped block towards the common focus.
      const t = p.foot ? j && Math.min(1,(j+.5)*T/h) : 1-j*T/h;      // the lower half steps aside half a row earlier
      ridge.push(T/2+(w-T)*(1-t*t),y);
      if (j===h/T) break;
      const nx=(p.spine[j+1] ?? 0)*T+T/2;
      const l=Math.min(x,nx)-16, r=Math.max(x,nx)+16;
      rect(g,l,y,r-l,T,'#303b38');
      for (let i=0;i<7;i++) blot(g,l+rnd(k+i,j)*(r-l),y+rnd(j+1,k+i)*T,3,1,FADE);
      line(g,INK,4,[l,y+2,r-2,y+2]);
    }
    for (const [offset,width,c] of [[0,30,INK],[0,25,'#7a847e'],[-5,14,'#3d4845'],[-2,8,'#67736f'],[6,4,SALT]]) {
      line(g,c,width,ridge.map((v,i)=>i%2?v:v+offset));
    }
    for (let j=0;j<h/T;j++) {
      const x=(ridge[2*j]+ridge[2*j+2])/2, y=(j+.5)*T;
      line(g,SOOT,2,[x-12,y,x+13,y-3]);
      for (const dx of [-8,8]) disc(g,x+dx,y-1,2.5,INK);
    }
    if (p.foot) lip(g,w-24,1,19,10,BRASS);
    else lip(g,w-24,h-11,19,10,BRASS);
  },
  receiver(g, w, h) {
    lip(g,1,1,w-3,h-3,'#38473f');
    for (let x=7;x<w-28;x+=23) {
      rect(g,x,6,18,10,INK);
      rect(g,x+2,7,14,6,'#b9ad74');
      line(g,INK,1,[x+10,15,x+6,9]);
      for (const v of [5,14]) disc(g,x+v,22,3,SALT);
    }
    for (let y=7;y<27;y+=4) rect(g,w-24,y,16,2,INK);
  },

  emplacement(g, w, h, k, p) {
    const cx=w/2, cy=h/2;
    ring(g,cx,cy,76,6,'#222c2b');
    ring(g,cx,cy,74,2,'#829187');
    ring(g,cx,cy,43,4,'#131b1a');
    bolts(g,cx,cy,62,24,'#7b7969');
    // Retain the open sector where the trench enters the emplacement.
    for (let j=0;j<8;j++) for (let i=0;i<8;i++) {
      const d=Math.hypot(i-3.5,j-3.5);
      if (d<=3.1 || d>4 || (j>=3 && j<=4 && (p.west ? i>4 : i<3))) continue;
      const x=i*T, y=j*T;
      lip(g,x,y,T,T,STONE[(k+i+j)%4],1);
      for (let b=0;b<3;b++) {
        const py=y+4+b*9;
        blot(g,x+16,py+4,13,5,SOOT);
        blot(g,x+15,py+3,13,4,b===1?'#887e62':'#776e54',rnd(k,i+b)*.25-.12);
      }
    }
    const dx=p.west?-1:1, dy=p.far?1:-1;
    line(g,SOOT,6,[cx+dx*34,cy+dy*34,cx+dx*57,cy+dy*57]);
    line(g,BRASS,2,[cx+dx*34,cy+dy*34,cx+dx*57,cy+dy*57]);
  },
  breech(g,w,h,k,p) {
    const cx=w/2, cy=h/2, dx=p.west?-1:1, dy=p.far?1:-1;
    sheave(g,cx,cy,31,'#56665b');
    line(g,INK,20,[cx-10*dx,cy-10*dy,cx+27*dx,cy+27*dy]);
    line(g,'#889185',14,[cx-9*dx,cy-9*dy,cx+24*dx,cy+24*dy]);
    line(g,'#38473e',8,[cx-9*dx,cy-9*dy+2,cx+24*dx,cy+24*dy+2]);
    lip(g,cx-11,cy-10,22,20,'#605849');
  },
  lampBoard(g, w, h) {
    lip(g,1,1,w-3,h-3,'#435552');
    for (const x of [17,43,69]) {
      disc(g,x,15,10,INK);
      disc(g,x,15,7,x===43?'#ecc57d':'#856049');
      rect(g,x-6,14,12,2,SOOT);
    }
    rect(g,w-13,8,6,14,INK); rect(g,w-12,10,4,5,OXIDE);
  },
  rangeFinder(g,w,h) {
    lip(g,1,3,w-2,h-6,'#313e3b');
    steel(g,6,11,w-12,12,'#8e9990',INK);
    for (const x of [5,16,w-26,w-15]) steel(g,x,6,8,21,'#675740','#291e1b');
    sheave(g,w/2,h/2,16,BRASS);
  },
  cot(g,w,h,k) {
    lip(g,1,1,w-3,h-2,'#748680');
    rect(g,4,6,w-9,h-13,'#c1c5af');
    rect(g,4,19,w-9,h-25,k%3?'#557972':'#6f847c');
    line(g,FADE,2,[5,20,w-6,24,10,31]);
    rect(g,5,9,w-11,8,'#e1ddbf');
    for (const y of [2,h-6]) steel(g,1,y,w-2,5,'#96aaa0',INK);
  },
  dispenser(g,w,h,k) {
    lip(g,1,2,w-3,h-6,'#63766b');
    for (let i=6;i<w-16;i+=17) {
      rect(g,i,5,15,11,INK);
      for (const x of [i+4,i+11]) {
        disc(g,x,10,3,rnd(k,x)>.6?BRASS:SALT);
        rect(g,x-2,19,4,5,'#d5d7be');
      }
    }
  },
  tray(g,w,h) {
    lip(g,1,1,w-3,h-3,SALT);
    rect(g,5,5,w-12,h-12,'#344441');
    for (let y=8;y<h-8;y+=6) rect(g,10,y,w-23,3,'#89978b');
    disc(g,w-16,h/2,7,'#6b4737');
  },
  // The stranded ship is 38 tiles long. Draw three adjoining sections,
  // continuing the rivet spacing and leaving the five gangways clear.
  shipRail(g,w,h,k,p) {
    const section=p.part;
    for (let y=0; y<h; y+=T) {
      const j=section+y/T;
      for (const east of [false,true]) {
        if ((east && [12,13,27,28].includes(j)) || (!east && [6,7,21,22,23].includes(j))) continue;
        const inset=Math.max(0,4-j), depth=j>0 && j<=3?2:1;
        const x=east?w-(inset+depth)*T:inset*T;
        rect(g,x,y,T*depth,T,INK);
        rect(g,x+2,y+1,T*depth-4,T-1,j%4===1?'#9c9e8e':'#8d958c');
        rect(g,x+(east?5:T*depth-12),y,7,T,'#733b30');
        rect(g,x+(east?T*depth-8:3),y,4,T,'#333e3c');
        for (let i=0;i<5;i++) {
          const u=x+8+rnd(i+k,j)*15, v=y+3+rnd(j+k,i)*25;
          blot(g,u,v,3+rnd(j,i)*4,1+i*.32, i%2?'rgba(89,45,23,.45)':FADE,j+i);
        }
        if (j%3===2) {
          disc(g,x+depth*16,y+15,7,INK);
          ring(g,x+depth*16,y+15,6,2,'#acb4a4');
        }
        for (const q of [5,26]) disc(g,x+depth*16,y+q,1.5,'#4a514c');
      }
      if (j===0 || j===37) {
        for (const x of (j?[1,2,3,7,8,9]:[5])) lip(g,x*T,y,T,T,'#7d8882');
      }
      if ((j>=9 && j<=18) || (j>=25 && j<=34)) for (const x of [4*T+6,7*T-8]) {
        rect(g,x,y,3,T*.73,'rgba(210,179,110,.48)');
      }
    }
  },
  capstan(g,w,h) {
    lip(g,2,2,w-4,h-4,'#41524f');
    for (const x of [w*.3,w*.7]) {
      sheave(g,x,h/2,22,OXIDE);
      ring(g,x,h/2,12,2,SALT);
    }
  },
  hold(g,w,h) {
    lip(g,0,0,w,h,'#713e33');
    for (let y=9;y<h-8;y+=11) steel(g,5,y,w-10,8,'#927465','#392c26');
    for (const x of [10,w-14]) rect(g,x,2,4,h-4,'#584139');
    lip(g,w/2-10,h/2-6,20,12,BRASS);
  },
  dike(g,w,h,k) {
    lip(g,1,1,w-2,h-2,'#776749');
    const long=w>h;
    for (let i=0;i<Math.max(w,h);i+=15) {
      const x=long?i+6:w/2, y=long?h/2:i+6;
      blot(g,x+1,y+2,long?6:12,long?12:6,SOOT);
      blot(g,x,y,long?6:12,long?12:6,rnd(k,i)>.5?'#89856c':'#a09473',rnd(k+1,i)*.2-.1);
      blot(g,x-1,y-2,long?4:10,long?10:4,FADE);
    }
  },
  rakes(g,w,h) {
    lip(g,1,2,w-2,h-4,WOOD[2]);
    for (const y of [10,20]) {
      const x=y===10?w-30:25;
      line(g,INK,5,[9,y,w-11,y]);
      line(g,BRASS,3,[8,y-1,w-12,y-1]);
      for (let b=0;b<6;b++) rect(g,x+b*2,5,1,21,SALT);
    }
  },

  bedding(g,w,h,k) {
    lip(g,2,2,w-5,h-5,k%2?'#765745':'#4d7168');
    rect(g,6,6,14,h-13,'#c1bca5');
    for (let x=25;x<w-6;x+=6) rect(g,x,7,2,h-14,FADE);
  },
  /** A rowing boat on its cradle; the cradle fills the whole blocked rectangle. */
  skiff(g,w,h) {
    lip(g,1,1,w-3,h-3,WOOD[1]);
    for (let i=6;i<Math.max(w,h)-4;i+=12) if (w>h) rect(g,i,5,3,h-10,SOOT); else rect(g,5,i,w-10,3,SOOT);
    cutter(g,w,h,w>h?'#887252':'#7b947e');
  },
  lookout(g,w,h) {
    const cx=w/2,cy=h/2;
    lip(g,1,1,w-3,h-3,WOOD[1]);
    for (let i=6;i<w-4;i+=9) rect(g,i,5,2,h-10,SOOT);
    for (const x of [10,w-10]) for (const y of [10,h-10]) {
      disc(g,x,y,8,INK); disc(g,x,y,6,WOOD[3]); disc(g,x,y,2,SALT);
    }
    for (const e of [-1,1]) {
      polygon(g,e>0?'#465b59':'#57746d',[cx,cy,cx+48,cy+e*48,cx-48,cy+e*48]);
      for (const d of [-1,1]) line(g,INK,3,[cx,cy,cx+d*47,cy+e*47]);
    }
    for (const d of [-1,1]) {
      polygon(g,d<0?'#688781':'#334542',[cx,cy,cx+d*48,cy-48,cx+d*48,cy+48]);
      line(g,SOOT,4,[cx+d*34,cy+24,cx+d*34,cy-24]);
    }
    sheave(g,cx,cy,19,BRASS);
    disc(g,cx,cy,7,'#eece8e');
    rect(g,w-15,45,8,38,INK);
    for (let y=46;y<83;y+=7) rect(g,w-16,y,11,2,BRASS);
  },

  // Moss collects in the joints of the cemetery's split stone retaining walls.
  revetment(g, w, h, k) {
    clipDeck(g, w, h);
    rect(g, 0, 0, w, h, INK);
    rect(g, 2, 3, w - 4, h - 6, '#252e2b');
    const rows = Math.max(2, Math.round(h / 16)), depth = (h - 7) / rows;
    for (let j = 0; j < rows; j++) {
      const y = 2 + j * depth;
      for (let x = 2, i = 0; x < w - 3; i++) {
        let width = Math.min(w - 2 - x, 19 + Math.floor(13 * rnd(k + i, j)));
        if (x + width > w - 14) width = w - 2 - x;
        const d = rnd(k + j, x);
        rect(g, x, y, width - 1, depth - 1, STONE[Math.floor(d * STONE.length)]);
        rect(g, x + 1, y, width - 3, 2, FADE);
        rect(g, x, y + 1, 2, depth - 4, FADE);
        if (d < .36) line(g, SOOT, 1.6, [x + 6,y, x + 9,y + 4, x + 7,y + 8, x + 12,y + depth - 2]);
        if (d > .66 || j === rows - 1) {
          for (let n = 0; n < 3; n++) {
            const u = x + 4 + rnd(k + j + n, x + n) * (width - 7);
            blot(g, u, y + depth - 3 - n, 4 - n, 2.4, n ? '#647455' : '#344737', n - .6);
          }
        }
        x += width;
      }
    }
  },
  // Cooled ash is collected in high iron hoppers. A slotted lid faces each furnace.
  ashHopper(g, w, h, k) {
    clipDeck(g, w, h);
    lip(g, 1, 1, w - 2, h - 3, '#60564a');
    lip(g, 5, 5, w - 10, h - 12, '#302f2c');
    for (let y = 10; y < h - 10; y += 7) {
      rect(g, 8, y, w - 16, 4, rnd(k,y) > .5 ? '#645951' : '#4f4841');
      rect(g, 8, y, w - 16, 1, SALT);
    }
    for (let x = 28; x < w - 12; x += 29) {
      rect(g, x - 3, 5, 8, h - 11, INK);
      rect(g, x - 2, 5, 5, h - 12, OXIDE);
    }
    for (const x of [4, w - 5]) {
      rect(g, x - 1, 6, 3, h - 14, '#937458');
      for (let y = 8; y < h - 6; y += 16) {
        disc(g, x, y, 2.8, INK);
        disc(g, x, y - .5, 1.7, BRASS);
      }
    }
    rect(g, w / 2 - 10, h - 9, 20, 6, INK);
    for (let x = w / 2 - 9; x < w / 2 + 7; x += 6) line(g, BRASS, 3, [x,h - 4, x + 3,h - 8]);
  },
  stones(g,w,h,k) {
    for (let x=0;x<w;x+=T*3) {
      const d=rnd(k,x), size=12+d*9;
      blot(g,x+17,21,16,10,SOOT);
      lip(g,x+3,10,25,15,'#545954');
      lip(g,x+16-size/2,3,size,16,d>.76?'#888e81':'#71776d');
      rect(g,x+16-size*.3,5,size*.6,2,SALT);
      if (d<.3) {
        disc(g,x+9,26,4,MOSS); disc(g,x+6,23,2,BRASS);
      }
    }
  },
  votive(g,w,h,k) {
    lip(g,1,1,w-3,h-3,'#763f2a');
    for (let x=13;x<w-9;x+=18) {
      disc(g,x,16,8,INK);
      ring(g,x,16,5,2,BRASS);
      disc(g,x,16,3,rnd(k,x)>.5?'#f7c978':'#797863');
    }
  },
  oldPine(g,w,h,k) {
    const cx=w/2,cy=h/2;
    lip(g,3,5,w-6,h-9,'#384339');
    for (let i=0;i<22;i++) {
      const a=i*2.4, d=Math.sqrt(i/22)*50;
      const x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;
      line(g,'#271e17',7,[cx,cy,x,y]);
      line(g,WOOD[3],3,[cx,cy-1,x,y-2]);
      for (let j=0;j<6;j++) {
        const u=x+rnd(k+i,j)*19-10,v=y+rnd(k+j,i)*17-9;
        blot(g,u+4,v+7,15,12,SOOT,a);
        blot(g,u,v,13,11,['#2e4736','#425840','#394a35'][j%3],a);
        blot(g,u-2,v-4,10,4,'rgba(133,158,98,.22)',a);
      }
    }
    line(g,'#35291c',10,[54,119,78,80,54,65,66,45]);
    line(g,'#816645',4,[53,117,76,80,53,65,64,45]);
    for (let x=0;x<3;x++) line(g,BRASS,2,[59+x*2,101-x*3,71+x*2,108-x*3]);
  },

  kiln(g,w,h,k) {
    lip(g,2,2,w-4,h-4,'#493c32');
    const cx=w/2;
    for (let y=9;y<h-9;y+=13) for (let x=8;x<w-18;x+=23) {
      const dx=(y%2)*5;
      rect(g,x+dx,y,20,11,rnd(k+x,y)>.6?'#81503f':'#673f32');
      rect(g,x+dx,y,18,1,FADE);
    }
    lip(g,23,5,w-46,34,'#222b29');
    for (let x=34;x<w-30;x+=10) rect(g,x,14,4,17,'#955436');
    lip(g,26,48,w-52,h-76,'#2f3735');
    for (let y=57;y<h-38;y+=16) steel(g,34,y,w-68,12,'#62534a',INK);
    for (const x of [16,w-26]) {
      rect(g,x,5,10,h-10,'#393532');
      for (let y=14;y<h-8;y+=36) disc(g,x+5,y,3,BRASS);
    }
    for (const y of [68,h-50]) lip(g,4,y,w-8,13,'#6a7064');
    sheave(g,cx,h*.54,28,OXIDE);
  },
  cart(g,w,h) {
    lip(g,1,2,w-4,h-5,'#553b2f');
    for (let x=7;x<w-12;x+=13) rect(g,x,6,8,h-12,'#392c27');
    for (const x of [12,w-26]) {
      rect(g,x,1,12,h-2,INK); steel(g,x+2,4,8,h-8,'#687470',INK);
    }
  },
  stack(g,w,h) {
    const r=w/2,x=w/2,y=h/2;
    disc(g,x+5,y+5,r,SOOT);
    disc(g,x,y,r,INK);
    for (let i=0;i<24;i++) {
      const a=TAU*i/24, b=a+.24;
      polygon(g,i%3===0?'#9e6748':'#7f4833',[x,y,x+Math.cos(a)*(r-4),y+Math.sin(a)*(r-4),x+Math.cos(b)*(r-4),y+Math.sin(b)*(r-4)]);
    }
    disc(g,x,y,r*.72,'#171817');
    ring(g,x,y,r*.74,5,'#42342b');
    ring(g,x,y,r*.59,4,'#302720');
    disc(g,x,y-5,r*.54,INK);
    ring(g,x,y,r*.95,2,STONE[2]); bolts(g,x,y,r*.85,12,BRASS);
    for (let j=0;j<4;j++) rect(g,6,47+9*j,14,4,SALT);
  },
  sterilizer(g,w,h,k) {
    lip(g,2,3,w-5,h-6,'#323e3c');
    const band=g.createLinearGradient(6,0,w-6,0);
    for (const [p,c] of [[0,'#243534'],[.32,'#8d9d94'],[.86,'#475752'],[1,'#182523']]) band.addColorStop(p,c);
    rect(g,7,6,w-14,h-12,band);
    for (const y of [12,58,h-20]) steel(g,4,y,w-8,9,'#7d8781',INK);
    sheave(g,w/2,37,20,'#ac8a58');
    for (let i=0;i<4;i++) rect(g,16,74+i*5,29,2,SOOT);
    disc(g,17,h-27,5,k%3===0?'#9e583e':'#5c8266');
    rect(g,25,h-30,16,6,'#c9c5ac');
  },
  racks(g,w,h) {
    lip(g,1,1,w-3,h-3,'#50605b');
    for (let y=5;y<h-16;y+=20) {
      rect(g,5,y,w-10,2,INK); rect(g,6,y+6,6,6,BRASS);
      for (let x=16;x<24;x+=3) rect(g,x,y+7,1,8,INK);
    }
  },

  chalkRock(g,w,h,k) {
    // Stepped limestone slabs, white on the windward edge with seams and bird nests.
    const cx=w*.5,cy=h*.5;
    const outline=[2,h*.18, w*.23,2, w*.73,0, w-1,h*.14, w-2,h*.87, w*.72,h-1, w*.21,h-2, 1,h*.8];
    polygon(g,INK,outline);
    for (const [r,color] of [[.96,'#525850'],[.87,'#868b7f'],[.65,'#a3a692']]) {
      polygon(g,color,outline.map((v,i)=>(v-(i%2?cy:cx))*r+(i%2?cy*.94:cx*.97)));
    }
    line(g,'#b9bbab',3,[w*.12,h*.26,w*.3,h*.15,w*.71,h*.12,w*.83,h*.19]);
    for (let i=0;i<29;i++) {
      const x=(.14+rnd(k,i)*.72)*w, y=(.16+rnd(i,k)*.64)*h;
      blot(g,x,y,1+rnd(i,k)*4,1.4,i%3?FADE:'rgba(28,34,22,.28)',i*.5);
    }
    line(g,'#50594d',2,[w*.16,h*.92,w*.38,h*.69,w*.32,h*.64,w*.51,h*.37]);
    if (k%3===1) {
      blot(g,cx,cy,16,11,'#72634e');
      blot(g,cx,cy,12,8,'#504433');
      for (const x of [-6,0,6]) blot(g,cx+x,cy+x%5,3.5,2.4,'#d0cbbb',x);
    }
  },
  scope(g,w,h) {
    lip(g,2,2,w-4,h-5,WOOD[0]);
    line(g,INK,5,[w*.42,9,w*.6,h-9,w*.7,8]);
    steel(g,12,22,w-24,17,'#81938a',INK);
    steel(g,6,15,20,30,'#4e726c',INK);
    steel(g,w-24,19,14,22,'#3a4f47',INK);
    ring(g,w/2,26,8,3,BRASS);
  },
  recorder(g,w,h,k) {
    lip(g,1,2,w-3,h-5,WOOD[3]);
    rect(g,20,5,w-40,h-11,'#bdb294');
    const pts=[];
    for (let x=20;x<w-17;x+=3) pts.push(x,14+6*Math.sin(.12*x)+rnd(x,k)*3);
    line(g,OXIDE,1.3,pts);
    for (const x of [18,w-25]) {
      rect(g,x,3,8,h-6,INK); rect(g,x+2,5,3,h-10,SALT);
    }
  },
  well(g,w,h) {
    const cx=w*.5,cy=h*.5;
    lip(g,2,2,w-4,h-4,'#476762');
    for (const x of [6,w-17]) for (let y=9;y<h-8;y+=13) rect(g,x,y,11,5,BRASS);
    disc(g,cx,cy,53,INK); ring(g,cx,cy,46,6,'#6d8d85');
    disc(g,cx,cy,40,'#192627'); ring(g,cx,cy,29,3,SALT);
    for (let i=0;i<24;i++) {
      const a=i*TAU/24, r=i%3===0?29:34;
      line(g,BRASS,2,[cx+r*Math.cos(a),cy+r*Math.sin(a),cx+38*Math.cos(a),cy+38*Math.sin(a)]);
    }
    line(g,'#d78049',4,[cx-9,cy+10,cx+28,cy-30]);
    disc(g,cx,cy,9,INK); disc(g,cx,cy,6,BRASS);
    bolts(g,cx,cy,48,12,CHALK+'0.87)');
  },
};

// Ground markings stay below rubble and the moving cage. On a narrow screen
// the low sides of each bridge leave two continuous lanes in the middle.
function gangway(g,w,h,k,iron) {
  rect(g,0,0,w,h,iron?'#364a4b':'#272925');
  const pitch=iron?16:9;
  for (let x=0;x<w;x+=pitch) {
    if (iron) {
      rect(g,x+1,3,14,h-6,x%32?'#4e6260':'#445752');
      rect(g,x+1,4,1,h-8,FADE);
      if (x%64===0) {
        rect(g,x,0,7,h,INK);
        rect(g,x+2,1,4,h-2,'#895938');
        for (let a=11;a<h-6;a+=34) disc(g,x+3,a,1.7,SALT);
      }
    } else {
      const step=Math.min(pitch-1,w-x);
      rect(g,x,3,step,h-6,WOOD[Math.floor(rnd(k,x)*4)]);
      rect(g,x,3,1,h-6,'rgba(217,185,132,.17)');
    }
  }
  for (const y of [6,h-6]) {
    line(g,INK,7,[0,y,w,y]); line(g,iron?'#788780':'#ac966c',3,[0,y-1,w,y-1]);
    for (let x=24;x<w-4;x+=48) {
      disc(g,x,y,5,INK); disc(g,x,y-1,3,iron?OXIDE:BRASS);
    }
  }
}

function ripples(g,w,h,k) {
  for (let j=0;j<19;j++) {
    const x=3+rnd(k,j)*(w-18), y=4+rnd(j,k)*(h-9);
    line(g,FADE,.9,[x,y,x+6,y-2,x+13,y+1]);
  }
}

const GROUND = {
  suspension(g,w,h,k) { gangway(g,w,h,k,false); },
  pontoons(g,w,h,k) { gangway(g,w,h,k,true); },
  steps(g,w,h,k) {
    clipDeck(g, w, h);
    for (let i=0;i<w/T;i++) for (let j=0;j<h/T;j++) {
      const x=i*T+T/2, y=j*T+T/2;
      blot(g,x+1,y+1,17,14,SOOT,i-j);
      blot(g,x,y-1,16,13,STONE[Math.floor(rnd(k+i,j)*4)],i-j);
      blot(g,x,y-2,13,10,'rgba(134,152,138,.17)',i-j);
    }
  },
  tideway(g,w,h,k) {
    clipDeck(g, w, h);
    for (let j=0;j<w/T;j++) {
      const x=(j+.5)*T;
      rect(g,j*T,0,T,h,j%3===0?'rgba(106,134,120,.12)':'rgba(161,149,109,.14)');
      for (let i=0;i<h;i+=13) {
        const v=x+rnd(k+j,i)*16-8, y=i+4;
        blot(g,v,y,3+rnd(k,i)*10,1.4,FADE,.06);
        blot(g,v-5,y+4,4,1,SOOT,.18);
      }
    }
  },
  stays(g,w,h) {
    for (const y of [28,h-16]) {
      rect(g,0,y,w,2,'rgba(197,166,85,.38)');
      for (let i=0;i<w;i+=14) rect(g,i,y,7,2,SOOT);
    }
  },
  acoustic(g,w,h) {
    for (let j=0;j<3;j++) {
      g.beginPath(); g.arc(10,h/2,w*(.22+.12*j),-.55,.55);
      g.strokeStyle='rgba(205,208,160,.23)'; g.lineWidth=2.5; g.stroke();
    }
    const x=w*.33, y=h/2;
    for (const [u,v] of [[-18,6],[17,10],[-2,-18]]) line(g,SOOT,4,[x,y,x+u,y+v]);
    disc(g,x,y,8,INK);
    disc(g,x,y,5,BRASS);
  },
  wire(g,w,h) {
    for (const x of [w*.4,w*.48]) {
      line(g,INK,4,[x,0,x,h*.45,x+9,h*.57,x+9,h]);
      line(g,OXIDE,1.7,[x,0,x,h*.45,x+9,h*.57,x+9,h]);
    }
    for (let i=12;i<h-7;i+=22) rect(g,w*.4-4+(i>h*.5?9:0),i,w*.08+8,3,STONE[1]);
  },
  bearings(g,w,h) {
    const cx=w*.5;
    for (let i=0;i<17;i++) {
      const x=12+i*(w-24)/16;
      rect(g,x,13,2,i%4===0?22:12,FADE);
    }
    line(g,FADE,2,[12,10,w-12,10]);
    line(g,'rgba(220,175,95,.38)',3,[cx-7,36,cx,22,cx+7,36]);
  },
  cisternBed(g,w,h,k) {
    for (let i=0;i<44;i++) {
      const x=10+rnd(k,i)*(w-20),y=12+rnd(i,k)*(h-24);
      blot(g,x,y,6+rnd(k,i)*9,5,'rgba(82,124,71,.24)',i);
      if (!(i%3)) blot(g,x,y,3,2,'rgba(211,189,113,.38)');
    }
    for (let x=12;x<w-6;x+=24) rect(g,x,h*.56,19,22,'rgba(172,179,160,.14)');
  },
  crossMark(g,w,h) {
    ring(g,w/2,h/2,w*.41,3,'rgba(206,219,191,.35)');
    for (const [a,b] of [[.18,.62],[.62,.18]]) rect(g,w*(1-a)*.5,h*(1-b)*.5,w*a,h*b,'rgba(71,151,137,.48)');
  },
  masts(g,w,h) {
    for (const y of [20,h-20]) {
      line(g,SOOT,6,[9,y,w-24,y]); line(g,WOOD[3],3,[8,y-1,w-24,y-1]);
      for (const x of [19,w-33]) { disc(g,x,y,11,INK); ring(g,x,y,7,4,OXIDE); }
    }
    line(g,'rgba(218,214,175,.35)',2,[34,20,w-42,h-20]);
  },
  saltbed(g,w,h,k,p) {
    const colors=['rgba(152,193,169,.08)','rgba(171,185,165,.15)','rgba(208,191,146,.25)'];
    // Leave the seawater visible, including the narrow sill on the brine pans.
    const wet=(x,y)=>p.dry===0 ? (x>=2&&x<9&&y>=2&&y<7)||(x>=3&&x<8&&y===7)
      : p.dry===1 && ((x>=6&&x<9&&y>=3&&y<7)||(x>=2&&x<6&&y===6));
    for (let j=0;j<h/T;j++) for (let i=0;i<w/T;i++) {
      if (wet(i,j)) continue;
      const x=i*T,y=j*T;
      rect(g,x,y,T,T,colors[p.dry]);
      for (let a=0;a<5;a++) {
        const r=k+13*i+j*121;
        rect(g,x+3+rnd(r,a)*21,y+3+rnd(a,r)*25,4+rnd(a+1,r)*6,1.4,FADE);
      }
      if (wet(i-1,j)) rect(g,x,y,3,T,FADE);
      if (wet(i+1,j)) rect(g,x+T-3,y,3,T,FADE);
      if (wet(i,j-1)) rect(g,x,y,T,3,FADE);
      if (wet(i,j+1)) rect(g,x,y+T-3,T,3,FADE);
    }
  },
  sill(g,w,h) {
    for (let y=h*.16;y<h-3;y+=9) rect(g,2,y,w-4,6,'rgba(169,161,132,.32)');
  },
  woven(g,w,h) {
    rect(g,2,3,w-4,h-6,'rgba(123,82,53,.52)');
    for (let i=6;i<w-4;i+=5) rect(g,i,4,1,h-8,FADE);
    for (const y of [9,h-11]) rect(g,2,y,w-4,4,SOOT);
  },
  pilot(g,w,h,k) { ripples(g,w,h,k); cutter(g,w,h,'#9b6244'); },
  vows(g,w,h,k) {
    rect(g,6,4,w-12,h-8,'rgba(117,47,30,.31)');
    for (let i=9;i<w-14;i+=16) {
      const y=11+rnd(k,i)*(h-28);
      rect(g,i,y,6,14,FADE); rect(g,i+2,y+3,1,7,SOOT);
    }
  },
  ash(g,w,h,k) {
    blot(g,w/2,h*.3,w*.39,h*.28,'rgba(30,25,24,.52)');
    for (let i=0;i<83;i++) {
      const x=w*(.10+.8*rnd(k,i)), y=h*(.07+.79*rnd(i,k)**2);
      blot(g,x,y,3+rnd(k+i,i)*9,1+i%3,i%3===0?FADE:'rgba(16,15,12,.42)',k+i);
    }
  },
  beacon(g,w,h) {
    const x=w*.5,y=h*.5;
    disc(g,x,y,18,SOOT); disc(g,x,y,14,'#314444');
    ring(g,x,y,10,3,OXIDE); disc(g,x,y,5,'#c79147');
  },
  feathers(g,w,h,k) {
    for (let i=0;i<14;i++) {
      const x=9+rnd(k,i)*(w-18),y=9+rnd(i,k)*(h-18);
      blot(g,x,y,6+3*rnd(i+1,k),2,'rgba(220,219,199,.54)',i*.62);
      line(g,FADE,.8,[x+6*Math.cos(i*.62),y+6*Math.sin(i*.62),x-7*Math.cos(i*.62),y-7*Math.sin(i*.62)]);
    }
  },
  datum(g,w,h) {
    for (let i=6;i<w-3;i+=7) rect(g,i,h-27,3,i%35===6?23:11,FADE);
    rect(g,6,h-28,w-9,2,'rgba(222,167,90,.56)');
  },
  slipway(g,w,h) {
    for (const x of [w*.28,w*.7]) {
      rect(g,x,0,9,h,INK); rect(g,x+2,1,4,h-2,'#715744');
    }
    for (let i=6;i<h-3;i+=16) rect(g,w*.17,i,w*.68,5,SOOT);
  },
  quay(g,w,h) {
    for (let y=0;y<h;y+=10) {
      rect(g,0,y,w,Math.min(9,h-y),'rgba(139,100,65,.32)');
      for (const x of [5,w-5]) disc(g,x,y+4,1.5,INK);
    }
    for (const x of [3,w-6]) rect(g,x,0,3,h,'rgba(215,178,102,.5)');
  },
  skiffWake(g,w,h,k) { ripples(g,w,h,k); },
};

const PROP = {
  ...SHORE,
  /** Stevenson meteorological screen (百葉箱) on wooden legs. */
  screen(g, w, h) {
    rect(g, 4, 6, w - 4, h - 4, SHADE + '0.38)');
    rect(g, 3, 3, w - 6, h - 6, INK);
    rect(g, 5, 5, w - 10, h - 10, '#cfd4cb');
    for (let y = 8; y < h - 8; y += 5) rect(g, 7, y, w - 14, 1.8, '#7e8782');
    line(g, 'rgba(255,255,255,0.45)', 1.5, [5, 5, w - 5, 5]);
  },
  /** Steel radio / weather anemometer lattice mast (68.4 MHz). */
  mast(g, w, h) {
    const cx = w / 2, cy = h / 2;
    blot(g, cx + 8, cy + 10, w * 0.42, h * 0.36, SHADE + '0.4)');
    rect(g, 4, 4, w - 8, h - 8, INK);
    rect(g, 6, 6, w - 12, h - 12, '#343e3c');
    line(g, '#8d9893', 2.4, [7, 7, w - 7, h - 7]);
    line(g, '#8d9893', 2.4, [w - 7, 7, 7, h - 7]);
    ring(g, cx, cy, Math.min(w, h) * 0.28, 2.2, '#c56b3e');
    disc(g, cx, cy, 5, INK);
    disc(g, cx, cy, 3.2, '#ff6a46');
  },
  /** Pre-war horizontal steam autoclave sterilizer for quarantine bedding. */
  autoclave(g, w, h) {
    rect(g, 3, 5, w - 2, h - 4, SHADE + '0.42)');
    rect(g, 2, 3, w - 4, h - 6, INK);
    steel(g, 4, 5, w - 8, h - 10, '#7e908a', '#2c3735');
    for (const fx of [0.22, 0.5, 0.78]) rect(g, w * fx - 2, 4, 4, h - 8, '#46524f');
    disc(g, 7, h / 2, h * 0.28, INK);
    disc(g, 7, h / 2, h * 0.22, '#b58b47');
  },
  /** Disinfection chemical / formalin cylindrical storage tank. */
  tank(g, w, h) {
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.44;
    blot(g, cx + 6, cy + 8, r, r * 0.92, SHADE + '0.42)');
    disc(g, cx, cy, r + 1.8, INK);
    const gr = g.createRadialGradient(cx - r * 0.3, cy - r * 0.3, 2, cx, cy, r);
    gr.addColorStop(0, '#8ca19a');
    gr.addColorStop(0.7, '#556661');
    gr.addColorStop(1, '#2d3836');
    disc(g, cx, cy, r, gr);
    ring(g, cx, cy, r * 0.58, 1.8, 'rgba(22,30,28,0.6)');
    disc(g, cx + r * 0.25, cy - r * 0.15, 4, '#b8683e');
  },
  /** Haulage winch drum of the ropeway with steel wire coils. */
  winch(g, w, h) {
    rect(g, 3, 5, w - 2, h - 3, SHADE + '0.44)');
    rect(g, 1, 2, w - 2, h - 4, INK);
    rect(g, 3, 4, w - 6, h - 8, '#36413f');
    steel(g, 9, 7, w - 18, h - 14, '#9aa39c', '#3c4340');
    for (let x = 12; x < w - 12; x += 4) line(g, 'rgba(20,26,25,0.55)', 1.3, [x, 7, x, h - 7]);
    rect(g, 4, 5, 5, h - 10, '#a35235');
    rect(g, w - 9, 5, 5, h - 10, '#a35235');
  },
  /** Stone cistern / verandah support pillar. */
  pillar(g, w, h, k) {
    rect(g, 3, 5, w - 2, h - 2, SHADE + '0.42)');
    rect(g, 1, 1, w - 2, h - 2, INK);
    rect(g, 3, 3, w - 6, h - 6, STONE[k % 4]);
    rect(g, 3, 3, w - 6, 2, 'rgba(232,238,234,0.24)');
    rect(g, 3, h - 6, w - 6, 3, 'rgba(14,20,19,0.5)');
  },
  /** Wave-breaker concrete tetrapod cluster along the cliff shore. */
  tetra(g, w, h, k) {
    const n = Math.max(1, Math.round(Math.max(w, h) / T));
    for (let i = 0; i < n; i++) {
      const cx = w > h ? (i + 0.5) * (w / n) : w / 2 + (rnd(k, i) - 0.5) * 5;
      const cy = h >= w ? (i + 0.5) * (h / n) : h / 2 + (rnd(i, k) - 0.5) * 5;
      blot(g, cx + 3, cy + 4, 12, 10, SHADE + '0.4)');
      for (let a = 0; a < 3; a++) {
        const th = rnd(k + i, a) * 2 + a * (TAU / 3);
        line(g, INK, 9.5, [cx, cy, cx + Math.cos(th) * 11, cy + Math.sin(th) * 11]);
        line(g, '#7c847e', 6.5, [cx, cy, cx + Math.cos(th) * 10, cy + Math.sin(th) * 10]);
      }
      disc(g, cx - 1, cy - 1, 4.5, '#9da59e');
    }
  },
  /** Stone parapet / low windbreak wall on exposed cliff paths. */
  parapet(g, w, h, k) {
    rect(g, 2, 4, w - 1, h - 2, SHADE + '0.35)');
    rect(g, 0, 1, w, h - 2, INK);
    rect(g, 2, 3, w - 4, h - 6, '#58625e');
    rect(g, 2, 3, w - 4, 2, 'rgba(228,236,230,0.25)');
    if (w > h) {
      for (let x = 16; x < w - 8; x += 20) rect(g, x, 3, 1.6, h - 6, 'rgba(18,24,23,0.55)');
    } else {
      for (let y = 16; y < h - 8; y += 20) rect(g, 3, y, w - 6, 1.6, 'rgba(18,24,23,0.55)');
    }
    blot(g, 8 + rnd(k, 1) * Math.max(8, w - 16), h / 2, 5, 3, 'rgba(72,98,78,0.25)');
  },
  /** Foghorn compressed-air horn bank on the headland edge. */
  foghorn(g, w, h) {
    rect(g, 3, 5, w - 2, h - 3, SHADE + '0.44)');
    rect(g, 1, 2, w - 2, h - 4, INK);
    rect(g, 3, 4, w - 6, h - 8, '#3f4946');
    for (const fy of [0.3, 0.7]) {
      const cy = h * fy;
      g.fillStyle = INK;
      g.beginPath(); g.moveTo(8, cy - 4); g.lineTo(w - 4, cy - 9); g.lineTo(w - 4, cy + 9); g.lineTo(8, cy + 4); g.closePath(); g.fill();
      g.fillStyle = '#b68c48';
      g.beginPath(); g.moveTo(9, cy - 2.8); g.lineTo(w - 6, cy - 7.2); g.lineTo(w - 6, cy + 7.2); g.lineTo(9, cy + 2.8); g.closePath(); g.fill();
    }
  },
};

function drawProp(g, p) {
  const fn = PROP[p.kind];
  if (!fn) return;
  g.save();
  g.translate(p.x * T, p.y * T);
  fn(g, p.w * T, p.h * T, p.x * 13 + p.y, p);
  g.restore();
}

export function paintCapeGround(g, def, tile, x0, y0, x1, y1) {
  const vis = (x, y, w, h) => x < x1 && x + w > x0 && y < y1 && y + h > y0;
  if (def.cistern && vis(def.cistern.x - 1, def.cistern.y - 1, def.cistern.w + 2, def.cistern.h + 2)) paintCistern(g, def.cistern);
  if (def.cable && vis(def.cable.x - 1, def.cable.y - 1, def.cable.w + RUN + 2, def.cable.h + 2)) paintCablePlatform(g, def.cable);
  if (def.seawall && vis(def.seawall.x - 1, def.seawall.y - 1, def.seawall.w + 2, def.seawall.h + 2)) paintSeawall(g, def.seawall);
  for (const d of def.decals || []) if (vis(d.x - 1, d.y - 1, d.w + 2, d.h + 2)) drawDecal(g, d);
}

export function paintCape(g, def, tile, x0, y0, x1, y1) {
  const vis = (x, y, w, h) => x < x1 && x + w > x0 && y < y1 && y + h > y0;
  for (const p of def.props || []) if (p.kind !== 'boxes' && vis(p.x, p.y, p.w + 1, p.h + 1)) drawProp(g, p);
  if (def.tower && vis(def.tower.x - 1, def.tower.y - 1, def.tower.w + 2, def.tower.h + 2)) paintLighthouse(g, def.tower);
  for (const d of def.decals || []) if (d.kind === 'lamp' && vis(d.x - 1, d.y - 1, d.w + 2, d.h + 2)) lampHead(g, d);
}

const _own = new WeakMap();
/** Tiles drawn by cape.js landmarks so sprites.js skips default shipping-box / cover art on them. */
export function ownedTiles(map) {
  let o = _own.get(map.def);
  if (o) return o;
  o = new Uint8Array(map.w * map.h);
  const own = (x, y, w, h) => {
    for (let j = Math.floor(y); j < y + h; j++) for (let i = Math.floor(x); i < x + w; i++) {
      if ('Hcf'.includes(map.charAt(i, j)) && map.charAt(i, j)) o[j * map.w + i] = 1;
    }
  };
  if (map.def.tower) own(map.def.tower.x, map.def.tower.y, map.def.tower.w, map.def.tower.h);
  if (map.def.cistern) own(map.def.cistern.x, map.def.cistern.y, map.def.cistern.w, map.def.cistern.h);
  for (const p of map.def.props || []) if (p.kind !== 'boxes') own(p.x, p.y, p.w, p.h);
  _own.set(map.def, o);
  return o;
}

/** The cargo cage (荷揚げ籠, exit id 'gondola') on its way in from the sea: an open crate of steel and planks slung under the two haul cables. */
export function drawGondola(g, cable, ex, t, tile, inView) {
  if (ex.openAt == null || !cable) return;
  const { x, y } = cageAt(cable, ex, t, tile);
  if (!inView(x, y, 160)) return;
  const away = ex.openAt > t;
  g.save();
  g.translate(x, y);
  const span = (cableY(cable.h, 1) - cableY(cable.h, 0)) / 2 * tile;
  blot(g, 12, 16, 34, 38, 'rgba(2,8,8,0.42)');                                   // shadow on the surf below
  g.save();
  g.translate(0, 1.5 * Math.sin(t * 2.1));
  g.rotate(away ? 0.035 * Math.sin(t * 2.4) : 0.008 * Math.sin(t * 1.5));       // the load swings, the trolleys stay on their cables
  // floor of planks, open to the sky
  rect(g, -27, -35, 54, 70, INK);
  for (let i = 0; i < 6; i++) { rect(g, -23, -31 + i * 10.4, 46, 9.4, WOOD[i % 4]); rect(g, -23, -31 + i * 10.4, 46, 1.4, 'rgba(255,238,208,0.16)'); }
  // cargo lashed to the seaward side: a crate, a drum, a coil of rope
  rect(g, 3, -27, 18, 24, SHADE + '0.5)'); rect(g, 1, -29, 18, 24, INK); rect(g, 2, -28, 16, 22, '#8a6c44');
  line(g, 'rgba(38,26,14,0.7)', 1.6, [2, -28, 18, -6]); line(g, 'rgba(38,26,14,0.7)', 1.6, [18, -28, 2, -6]);
  disc(g, 12, 9, 8.5, INK); disc(g, 11, 8, 7.4, '#4d6f6a'); ring(g, 11, 8, 4.6, 1.4, 'rgba(12,20,19,0.55)');
  ring(g, 11, 24, 5, 3.2, '#b79c67'); ring(g, 11, 24, 5, 1, 'rgba(60,44,22,0.6)');
  // knee-high rails on three sides, corner posts; the landward side is a chain between two striped posts
  for (const r of [[-24, -34, 48, 4], [-24, 30, 48, 4], [22, -32, 4, 64]]) { rect(g, r[0], r[1], r[2], r[3], '#6f7d78'); rect(g, r[0], r[1], r[2], 1.2, 'rgba(236,244,238,0.45)'); }
  for (let k = -14; k <= 14; k += 14) { rect(g, k - 1, -34, 2, 4, '#2a3432'); rect(g, k - 1, 30, 2, 4, '#2a3432'); }
  for (let k = -20; k <= 20; k += 4) disc(g, -24, k, 1.3, '#c79b46');
  for (const [px, py] of [[-24, -32], [-24, 32], [24, -32], [24, 32]]) { disc(g, px, py, 4.6, INK); disc(g, px, py, 3.2, px < 0 ? '#d8a94c' : '#93a09a'); }
  // sling: four chains from the corners to the hook
  for (const [px, py] of [[-24, -32], [-24, 32], [24, -32], [24, 32]]) { line(g, 'rgba(6,10,10,0.8)', 3.2, [px, py, 0, 0]); line(g, '#a7b1ab', 1.5, [px, py, 0, 0]); }
  disc(g, -24, 0, 9 + 3 * Math.sin(t * 5.2), 'rgba(255,135,64,0.34)'); disc(g, -24, 0, 4.2, '#ff8d42');      // lamp at the way in
  g.restore();
  // spreader beam between the cables, the hook under its middle, a trolley with two sheaves on each cable
  rect(g, -5, -span, 10, 2 * span, INK); rect(g, -3.4, -span, 6.8, 2 * span, '#8f5a36'); rect(g, -3.4, -span, 1.4, 2 * span, 'rgba(255,214,170,0.35)');
  disc(g, 0, 0, 7, INK); ring(g, 0, 0, 4.2, 2.4, '#d2b06a');
  for (const sy of [-span, span]) {
    rect(g, -18, sy - 5, 36, 10, INK); rect(g, -16.5, sy - 3.5, 33, 7, '#7c8883'); rect(g, -16.5, sy - 3.5, 33, 1.4, 'rgba(236,244,238,0.4)');
    for (const sx of [-10, 10]) { disc(g, sx, sy, 4.6, INK); disc(g, sx, sy, 3.4, '#b89047'); }
  }
  g.restore();
}

const MORSE = [0.9, 0.3, 0.3, 0.3, 0.9, 0.3, 0.3, 1.6];   // on, off, on, … in seconds: the lamp of the signal boat answers the battery
function lampOn(t) { let s = t % 4.9, i = 0; while (s >= MORSE[i]) s -= MORSE[i++]; return i % 2 === 0; }

/**
 * The boats of the cape. 海食洞の舟 and 水先船 lie at their places only on the days they are there; 信号船 comes down the shore from the
 * north once the lamp of the battery has been lit, and puts out a plank.
 */
export function drawCapeBoat(g, ex, t, tile, inView) {
  if (ex.id !== 'signal_boat' ? !ex.open : ex.openAt == null) return;
  const left = ex.id === 'signal_boat' ? Math.max(0, ex.openAt - t) : 0;
  const x = ex.id === 'pilot_boat' ? 2.4 * tile : ex.id === 'cove_boat' ? ex.x + ex.w / 2 : 205.9 * tile;
  const y = ex.id === 'pilot_boat' ? 154.5 * tile : ex.id === 'cove_boat' ? 77.5 * tile : (77.9 - 0.55 * left) * tile;
  if (!inView(x, y, 150)) return;
  g.save(); g.translate(x + 0.8 * Math.sin(t * 1.1), y + 1.1 * Math.sin(t * 0.9)); g.rotate(0.006 * Math.sin(t * 0.7));
  if (ex.id === 'cove_boat') { g.translate(-86, -29); blot(g, 88, 34, 84, 26, SHADE + '0.4)'); cutter(g, 172, 58, '#6f6a4c'); line(g, '#a98f62', 2, [120, 8, 128, -20]); }
  else if (ex.id === 'pilot_boat') {
    g.translate(-41, -126); blot(g, 46, 132, 40, 118, SHADE + '0.4)');
    cutter(g, 82, 252, '#487d79'); lip(g, 22, 78, 39, 57, '#afaa8e'); rect(g, 26, 83, 30, 11, '#314c50'); ring(g, 42, 151, 12, 5, OXIDE);
    line(g, '#a98f62', 2, [74, 206, 118, 214]);
  } else {
    if (left > 0) for (const s of [-1, 1]) line(g, 'rgba(205,226,222,0.22)', 3, [s * 20, -108, s * 34, -150, s * 52, -196]);   // the wake
    else { rect(g, -8, 104, 15, 44, INK); rect(g, -6, 106, 11, 40, WOOD[3]); for (let i = 0; i < 4; i++) rect(g, -6, 112 + i * 9, 11, 2, WOOD[0]); }
    blot(g, 5, 6, 38, 112, SHADE + '0.42)');
    g.save(); g.rotate(Math.PI); g.translate(-39, -113); cutter(g, 78, 226, '#54686c'); g.restore();
    lip(g, -22, -52, 44, 66, '#b9b59d'); rect(g, -18, 0, 36, 10, '#2f474c'); rect(g, -18, -48, 36, 3, OXIDE);
    ring(g, 0, -78, 11, 5, OXIDE);
    rect(g, -2.5, 30, 5, 44, INK); rect(g, -1.5, 31, 3, 42, SALT); line(g, SALT, 2, [-13, 44, 13, 44]);                          // the mast
    const on = left > 0 || lampOn(t);
    if (on) { disc(g, 0, 50, 34, 'rgba(255,214,140,0.13)'); disc(g, 0, 50, 15, 'rgba(255,221,150,0.3)'); }
    disc(g, 0, 50, 6.4, INK); disc(g, 0, 50, 4.6, on ? '#fff0c0' : '#6b6552');
  }
  g.restore();
}

/**
 * Rotating auxiliary Fresnel beam of 鴎崎灯台: returns { x, y, ang, len, intensity } in world px so render.js can
 * sweep a pale warm beam through the fog and night sky.
 */
export function lighthouseBeam(def, t, condFog) {
  const tw = def && def.tower;
  if (!tw) return null;
  const x = (tw.x + tw.w / 2) * T, y = (tw.y + tw.h / 2) * T;
  const ang = (t * 0.32) % TAU;
  const night = condFog === 'night', heavy = condFog === 'heavy' || condFog === 'rain';
  return { x, y, ang, len: night ? 620 : heavy ? 480 : 400, k: night ? 0.92 : heavy ? 0.65 : 0.45 };
}
