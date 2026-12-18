'use strict';
/* Server-side game engine: board, union-find over features, co-op scoring. */
const T = require('./shared/tiles.js');
const { TD, DIR, key } = T;

function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

class Game {
  constructor(deckSize) {
    this.board = new Map();   // key -> {id,rot,x,y,k,nodes}
    this.nodes = [];
    this.pieces = [];         // {pl,node,k,fi}
    this.score = 0;
    this.log = [];
    this.flash = [];
    const ids = [];
    Object.keys(TD).forEach(id => { for (let i = 0; i < TD[id].n; i++) ids.push(id); });
    ids.splice(ids.indexOf('D'), 1);
    this.deck = shuffle(ids).slice(0, Math.max(8, Math.min(71, deckSize - 1)));
    this.place('D', 0, 0, 0);
  }
  addLog(txt, pl) { this.log.unshift({ txt, pl: pl == null ? null : pl, t: Date.now() }); if (this.log.length > 40) this.log.pop(); }
  find(i) { const N = this.nodes; let r = i; while (N[r].parent >= 0) r = N[r].parent; while (N[i].parent >= 0) { const nx = N[i].parent; N[i].parent = r; i = nx; } return r; }
  nodeAt(t, q) { return t.nodes[TD[t.id].pf[((q - 3 * t.rot) % 12 + 12) % 12]]; }
  join(a, b, center) {
    const ra = this.find(a), rb = this.find(b), A = this.nodes[ra], B = this.nodes[rb];
    const track = (A.t === 'city' || A.t === 'road');
    if (track && !center) return;
    if (ra === rb) { if (track) A.open -= 2; return; }
    B.parent = ra; A.open += B.open - (track ? 2 : 0); A.sh += B.sh;
    B.tiles.forEach(x => A.tiles.add(x)); A.meeples = A.meeples.concat(B.meeples);
  }
  place(id, x, y, rot) {
    const d = TD[id], k = key(x, y), t = { id, x, y, rot, k, nodes: [] };
    d.f.forEach((f, fi) => {
      const edges = new Set(f.p.map(p => Math.floor(((p + 3 * rot) % 12) / 3)));
      const nd = { id: this.nodes.length, t: f.t, open: (f.t === 'city' || f.t === 'road') ? edges.size : 0, sh: f.sh || 0, tiles: new Set([k]), meeples: [], parent: -1, scored: false, tile: k };
      this.nodes.push(nd); t.nodes.push(nd.id);
    });
    this.board.set(k, t);
    for (let e = 0; e < 4; e++) {
      const nb = this.board.get(key(x + DIR[e][0], y + DIR[e][1])); if (!nb) continue;
      for (let q = 0; q < 3; q++) this.join(this.nodeAt(t, 3 * e + q), this.nodeAt(nb, 3 * ((e + 2) % 4) + (2 - q)), q === 1);
    }
    return t;
  }
  neighbors8(t) { let c = 0; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { if ((dx || dy) && this.board.has(key(t.x + dx, t.y + dy))) c++; } return c; }
  complete(root) {
    const N = this.nodes[root];
    if (N.t === 'city' || N.t === 'road') return N.open === 0;
    if (N.t === 'monk') return this.neighbors8(this.board.get(N.tile)) === 8;
    return false;
  }
  /* options for a meeple on the tile just placed: features (not fields) with no meeple yet */
  meepleOptions(t) {
    const o = [];
    TD[t.id].f.forEach((f, fi) => { if (f.t === 'field') return; if (this.nodes[this.find(t.nodes[fi])].meeples.length === 0) o.push(fi); });
    return o;
  }
  putMeeple(t, fi, pl) {
    const nid = t.nodes[fi];
    this.nodes[this.find(nid)].meeples.push(pl);
    this.pieces.push({ pl, node: nid, k: t.k, fi });
  }
  /* co-op scoring: normal points, doubled when a helper (meeple) stands on the feature. Returns events. */
  scoreRoot(root, final) {
    const N = this.nodes[root];
    if (N.t === 'field') return null;
    const comp = this.complete(root);
    if (!comp && !final) return null;
    let pts = 0, what = '';
    if (N.t === 'road') { pts = N.tiles.size; what = 'road'; }
    else if (N.t === 'city') { pts = (comp ? 2 : 1) * (N.tiles.size + N.sh); what = 'city'; }
    else { pts = comp ? 9 : 1 + this.neighbors8(this.board.get(N.tile)); what = 'church'; }
    const helped = N.meeples.length > 0;
    if (helped && comp) pts *= 2;
    const who = N.meeples.slice();
    const tiles = [...N.tiles];
    this.score += pts;
    const freed = [];
    this.pieces = this.pieces.filter(pc => { if (this.find(pc.node) === root) { freed.push(pc.pl); return false; } return true; });
    N.meeples = []; N.scored = true;
    return { pts, what, comp, helped, tiles, freed, who };
  }
  resolve(t) {
    const roots = new Set();
    TD[t.id].f.forEach((f, fi) => { if (f.t !== 'field') roots.add(this.find(t.nodes[fi])); });
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const nb = this.board.get(key(t.x + dx, t.y + dy)); if (!nb) continue;
      TD[nb.id].f.forEach((f, fi) => { if (f.t === 'monk') roots.add(this.find(nb.nodes[fi])); });
    }
    const out = [];
    roots.forEach(r => { const N = this.nodes[r]; if (N.scored) return; const res = this.scoreRoot(r, false); if (res) out.push(res); });
    return out;
  }
  final() {
    const seen = new Set(), out = [];
    this.nodes.forEach(n => {
      const r = this.find(n.id); if (seen.has(r)) return; seen.add(r);
      const N = this.nodes[r]; if (N.scored || N.t === 'field') return;
      // count only features that actually have more than the single tile worth, skip untouched singletons to keep it quick
      const res = this.scoreRoot(r, true); if (res) out.push(res);
    });
    return out;
  }
}
module.exports = { Game, shuffle };
