'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const T = require('./shared/tiles.js');
const { TD, key } = T;
const { Game } = require('./game.js');
const { TaskPicker, PACKS } = require('./tasks.js');

const PORT = process.env.PORT || 3000;
const DEBUG = !!process.env.DEBUG_ANSWERS;
const COLORS = ['#d43a30', '#2f6bd6', '#f0c419', '#2b2b33', '#8e44ad', '#f08a1c', '#e86aa6', '#8a8f98'];
const COLOR_NAMES = ['Red', 'Blue', 'Yellow', 'Black', 'Purple', 'Orange', 'Pink', 'Grey'];
const MAX_PLAYERS = 8;
const rooms = new Map();

const rid = n => crypto.randomBytes(n).toString('hex');
function newCode() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; let c; do { c = Array.from({ length: 4 }, () => A[Math.random() * A.length | 0]).join(''); } while (rooms.has(c)); return c; }
const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };

class Room {
  constructor() {
    this.code = newCode(); this.teacherKey = rid(12);
    this.teachers = new Set(); this.players = new Map();
    this.phase = 'lobby'; this.topic = 'food'; this.deckSize = 36; this.game = null; this.picker = new TaskPicker();
    this.taskLog = []; this.paused = false; this.last = Date.now(); this.flash = [];
    this.result = null;
  }
  goal() { return Math.round(this.deckSize * 2); }
  stars() { const s = this.game ? this.game.score : 0, g = this.goal(); return s >= g * 1.5 ? 3 : s >= g ? 2 : s >= g * .5 ? 1 : 0; }
  pendCells() { const o = []; this.players.forEach(p => { if (p.pend) o.push([p.pend.x, p.pend.y]); }); return o; }
  blocked(x, y) { return this.pendCells().some(([px, py]) => Math.abs(px - x) + Math.abs(py - y) <= 1); }
  nextTile(p) {
    const g = this.game;
    while (g.deck.length) {
      const id = g.deck.pop();
      if (T.anyRot(g.board, id) >= 0) return id;
      g.addLog('A tile that fits nowhere was thrown away.');
    }
    return null;
  }
  fillHand(p) { while (p.hand.length < 2) { const id = this.nextTile(p); if (!id) break; p.hand.push(id); } }
  refreshHands() {
    const g = this.game;
    this.players.forEach(p => {
      for (let i = p.hand.length - 1; i >= 0; i--) {
        if (p.pend && p.pend.idx === i) continue;
        if (T.anyRot(g.board, p.hand[i]) < 0) { p.hand.splice(i, 1); g.addLog('A tile in ' + p.name + "'s hand fits nowhere and was swapped.", p.n); }
      }
      if (!p.pend) this.fillHand(p);
    });
  }
  start(deckSize, topic) {
    this.topic = PACKS[topic] ? topic : 'food';
    this.deckSize = Math.max(16, Math.min(72, deckSize | 0 || 36));
    this.game = new Game(this.deckSize); this.phase = 'play'; this.paused = false; this.result = null; this.taskLog = [];
    this.picker = new TaskPicker(this.topic);
    this.players.forEach(p => { p.hand = []; p.pend = null; p.meepleOpts = null; p.meeples = 7; p.stats = { ok: 0, total: 0 }; p.status = 'idle'; p.task = null; p.draft = null; });
    this.players.forEach(p => this.fillHand(p));
    this.game.addLog('The game has started. Work together!');
  }
  addPlayer(name, ws) {
    if (this.players.size >= MAX_PLAYERS) return null;
    const used = new Set([...this.players.values()].map(p => p.n));
    let n = 0; while (used.has(n)) n++;
    const p = { id: rid(4), token: rid(12), n, name: String(name || 'Player').slice(0, 14), color: COLORS[n], colorName: COLOR_NAMES[n], ws, connected: true,
      hand: [], pend: null, meepleOpts: null, meeples: 7, stats: { ok: 0, total: 0 }, status: 'idle', task: null, draft: null };
    this.players.set(p.id, p);
    if (this.phase === 'play') { this.fillHand(p); }
    return p;
  }
  pub() {
    const g = this.game;
    return {
      t: 'state', topic: this.topic, topicTitle: PACKS[this.topic].title, topics: Object.keys(PACKS).map(k => ({ id: k, title: PACKS[k].title })), code: this.code, phase: this.phase, paused: this.paused, deckSize: this.deckSize, goal: this.goal(), stars: this.stars(),
      score: g ? g.score : 0, deckLeft: g ? g.deck.length : this.deckSize,
      board: g ? [...g.board.values()].map(t => ({ k: t.k, id: t.id, x: t.x, y: t.y, rot: t.rot })) : [],
      pieces: g ? g.pieces.map(pc => ({ k: pc.k, fi: pc.fi, pl: pc.pl })) : [],
      players: [...this.players.values()].map(p => ({ id: p.id, n: p.n, name: p.name, color: p.color, colorName: p.colorName, connected: p.connected, status: p.status, ok: p.stats.ok, total: p.stats.total, meeples: p.meeples, hand: p.hand.length, pend: p.pend ? { x: p.pend.x, y: p.pend.y, rot: p.pend.rot, id: p.pend.tile } : null })),
      log: g ? g.log.slice(0, 14) : [], flash: this.flash, result: this.result
    };
  }
  broadcast() {
    this.last = Date.now();
    const st = this.pub();
    const live = [...this.players.values()].map(p => ({ id: p.id, task: p.task ? p.task.pub : null, tries: p.pend ? p.pend.tries : 0, draft: p.draft, reveal: DEBUG && p.task ? { ans: p.task.src.answer || (p.task.src.blanks || []).map(b => b.ans[0]) } : null, meepleOpts: p.meepleOpts }));
    this.teachers.forEach(ws => send(ws, Object.assign({}, st, { live, taskLog: this.taskLog.slice(0, 60), isTeacher: true })));
    this.players.forEach(p => {
      if (!p.ws) return;
      send(p.ws, Object.assign({}, st, { me: { id: p.id, n: p.n, hand: p.hand, task: p.task ? p.task.pub : null, tries: p.pend ? p.pend.tries : 0, pend: p.pend ? { x: p.pend.x, y: p.pend.y, rot: p.pend.rot, idx: p.pend.idx } : null, meepleOpts: p.meepleOpts, token: p.token, answerDebug: DEBUG && p.task ? { ans: p.task.src.answer || (p.task.src.blanks || []).map(b => b.ans[0]) } : null } }));
    });
  }
  tileKind(id) {
    const f = TD[id].f;
    if (f.some(x => x.t === 'monk') || f.some(x => x.sh)) return 'speak';
    if (f.some(x => x.t === 'city')) return 'vocab';
    return 'grammar';
  }
  /* ---- player actions ---- */
  pick(p, m) {
    if (this.phase !== 'play' || this.paused) return 'Game is paused.';
    if (p.status !== 'idle') return 'Finish your task first.';
    const idx = m.idx | 0, id = p.hand[idx]; if (!id) return 'No such tile.';
    const rot = ((m.rot | 0) % 4 + 4) % 4, x = m.x | 0, y = m.y | 0;
    if (!T.validAt(this.game.board, id, rot, x, y)) return 'The tile does not fit there.';
    if (this.blocked(x, y)) return 'Someone is working next to this place. Choose another place.';
    const task = this.picker.next(this.tileKind(id));
    p.pend = { x, y, rot, idx, tile: id, tries: 0 }; p.task = task; p.status = 'task'; p.draft = null;
    return null;
  }
  logTask(p, task, ok, given, why) {
    this.taskLog.unshift({ t: Date.now(), pl: p.n, name: p.name, ex: task.pub.ex, q: task.pub.sentence || task.pub.prompt, kind: task.pub.kind, ok, given, why, reveal: ok ? null : task.reveal });
    if (this.taskLog.length > 80) this.taskLog.pop();
  }
  answer(p, a, forceOk) {
    if (p.status !== 'task' || !p.task) return false;
    const ok = forceOk || this.picker.check(p.task, a);
    p.stats.total += (p.pend.tries === 0 ? 1 : 0);
    if (ok) {
      if (p.pend.tries === 0 || true) p.stats.ok += (p.pend.tries === 0 ? 1 : 0);
      this.logTask(p, p.task, true, a, p.pend.tries ? 'second try' : (forceOk ? 'accepted by teacher' : ''));
      this.commit(p);
      return true;
    }
    p.pend.tries++;
    if (p.pend.tries >= 2) {
      this.logTask(p, p.task, false, a, 'two wrong tries');
      p.revealed = p.task.reveal; p.pend = null; p.task = null; p.status = 'idle'; p.draft = null;
      send(p.ws, { t: 'failed', reveal: p.revealed });
    } else {
      send(p.ws, { t: 'wrong' });
    }
    return true;
  }
  commit(p) {
    const g = this.game, pd = p.pend;
    const tile = g.place(pd.tile, pd.x, pd.y, pd.rot);
    p.hand.splice(pd.idx, 1);
    p.pend = null; p.task = null; p.draft = null;
    g.addLog(p.name + ' placed a tile.', p.n);
    p.meepleOpts = p.meeples > 0 ? g.meepleOptions(tile) : [];
    p.lastTile = tile;
    if (p.meepleOpts.length) { p.status = 'meeple'; }
    else { p.status = 'idle'; this.afterTurn(p, tile); }
  }
  afterTurn(p, tile) {
    const g = this.game;
    const ev = g.resolve(tile);
    this.flash = [];
    ev.forEach(e => {
      e.freed.forEach(n => { const q = [...this.players.values()].find(z => z.n === n); if (q) q.meeples = Math.min(7, q.meeples + 1); });
      const names = { road: 'Road', city: 'City', church: 'Church' };
      g.addLog(`${names[e.what]} finished: +${e.pts}${e.helped ? ' (doubled by a helper!)' : ''}`, p.n);
      e.tiles.forEach(k => this.flash.push(k));
    });
    p.meepleOpts = null; p.lastTile = null; p.status = 'idle';
    this.refreshHands();
    this.checkEnd();
  }
  meeple(p, fi) {
    if (p.status !== 'meeple') return false;
    const g = this.game, tile = p.lastTile;
    if (fi != null && p.meepleOpts.includes(fi)) {
      g.putMeeple(tile, fi, p.n); p.meeples--;
      const nm = { city: 'a knight', road: 'a traveller', monk: 'a monk' }[TD[tile.id].f[fi].t];
      g.addLog(p.name + ' put ' + nm + ' on the tile.', p.n);
    }
    this.afterTurn(p, tile);
    return true;
  }
  checkEnd() {
    const g = this.game;
    const busy = [...this.players.values()].some(p => p.pend || p.status === 'meeple');
    const anyHand = [...this.players.values()].some(p => p.hand.length);
    if (!busy && !g.deck.length && !anyHand) this.finish();
  }
  finish() {
    const g = this.game;
    const ev = g.final();
    ev.forEach(e => g.addLog('Unfinished ' + e.what + ': +' + e.pts));
    this.phase = 'over';
    const arr = [...this.players.values()];
    this.result = { score: g.score, goal: this.goal(), stars: this.stars(), players: arr.map(p => ({ name: p.name, color: p.color, ok: p.stats.ok, total: p.stats.total })) };
    this.players.forEach(p => { p.pend = null; p.task = null; p.status = 'idle'; p.meepleOpts = null; });
  }
  cancel(p) {
    if (p.status !== 'task') return false;
    p.pend = null; p.task = null; p.status = 'idle'; p.draft = null;
    return true;
  }
}

/* ---------- http ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  let u = decodeURIComponent((req.url || '/').split('?')[0]);
  if (u === '/') u = '/index.html';
  if (u === '/teacher') u = '/teacher.html';
  if (u === '/play') u = '/play.html';
  if (u === '/healthz') { res.writeHead(200); return res.end('ok'); }
  let f = u.startsWith('/shared/') ? path.join(__dirname, u) : path.join(__dirname, 'public', u);
  if (!f.startsWith(__dirname) || f.includes('..')) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
});

/* ---------- websocket ---------- */
const wss = new WebSocketServer({ server, path: '/ws' });
wss.on('connection', ws => {
  ws.isAlive = true; ws.on('pong', () => { ws.isAlive = true; });
  ws.ctx = null;
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    try { handle(ws, m); } catch (e) { console.error(e); send(ws, { t: 'error', msg: 'Server error' }); }
  });
  ws.on('close', () => {
    const c = ws.ctx; if (!c) return;
    const room = rooms.get(c.code); if (!room) return;
    if (c.role === 'teacher') room.teachers.delete(ws);
    else { const p = room.players.get(c.pid); if (p && p.ws === ws) { p.connected = false; p.ws = null; room.broadcast(); } }
  });
});
function handle(ws, m) {
  if (m.t === 'ping') return;
  if (m.t === 'create') {
    const room = new Room(); rooms.set(room.code, room);
    ws.ctx = { role: 'teacher', code: room.code }; room.teachers.add(ws);
    send(ws, { t: 'created', code: room.code, key: room.teacherKey }); return room.broadcast();
  }
  if (m.t === 'teacher') {
    const room = rooms.get(String(m.code || '').toUpperCase());
    if (!room || room.teacherKey !== m.key) return send(ws, { t: 'error', fatal: true, msg: 'Room not found. Create a new room.' });
    ws.ctx = { role: 'teacher', code: room.code }; room.teachers.add(ws);
    send(ws, { t: 'created', code: room.code, key: room.teacherKey }); return room.broadcast();
  }
  if (m.t === 'join') {
    const room = rooms.get(String(m.code || '').toUpperCase().trim());
    if (!room) return send(ws, { t: 'error', fatal: true, msg: 'There is no room with this code. Check the code with your teacher.' });
    let p = null;
    if (m.token) p = [...room.players.values()].find(x => x.token === m.token) || null;
    if (p) { if (p.ws && p.ws !== ws) try { p.ws.close(); } catch (e) { } p.ws = ws; p.connected = true; }
    else { p = room.addPlayer(m.name, ws); if (!p) return send(ws, { t: 'error', fatal: true, msg: 'The room is full (8 players).' }); }
    ws.ctx = { role: 'player', code: room.code, pid: p.id };
    return room.broadcast();
  }
  const c = ws.ctx; if (!c) return;
  const room = rooms.get(c.code); if (!room) return;
  if (c.role === 'teacher') {
    if (m.t === 'start') { if (room.players.size < 1) return send(ws, { t: 'toast', msg: 'Wait for at least one student.' }); room.start(m.deck, m.topic); return room.broadcast(); }
    if (m.t === 'pause') { room.paused = !room.paused; return room.broadcast(); }
    if (m.t === 'end') { if (room.phase === 'play') room.finish(); return room.broadcast(); }
    if (m.t === 'reset') { room.phase = 'lobby'; room.game = null; room.result = null; room.paused = false; room.players.forEach(p => { p.hand = []; p.pend = null; p.task = null; p.status = 'idle'; }); return room.broadcast(); }
    if (m.t === 'accept') { const p = room.players.get(m.pid); if (p && p.status === 'task') { room.answer(p, null, true); room.broadcast(); } return; }
    if (m.t === 'kick') { const p = room.players.get(m.pid); if (p) { if (p.ws) { send(p.ws, { t: 'error', fatal: true, msg: 'You were removed from the room.' }); try { p.ws.close(); } catch (e) { } } if (p.pend) p.pend = null; room.players.delete(p.id); room.broadcast(); } return; }
    return;
  }
  const p = room.players.get(c.pid); if (!p) return;
  if (m.t === 'pick') { const err = room.pick(p, m); if (err) return send(ws, { t: 'toast', msg: err }); return room.broadcast(); }
  if (m.t === 'draft') { if (p.status === 'task') { p.draft = String(m.v || '').slice(0, 200); const st = { t: 'draft', id: p.id, draft: p.draft }; room.teachers.forEach(w => send(w, st)); } return; }
  if (m.t === 'answer') { if (room.answer(p, m.a)) room.broadcast(); return; }
  if (m.t === 'cancel') { if (room.cancel(p)) room.broadcast(); return; }
  if (m.t === 'meeple') { if (room.meeple(p, m.fi == null ? null : m.fi | 0)) room.broadcast(); return; }
}
setInterval(() => { wss.clients.forEach(ws => { if (!ws.isAlive) return ws.terminate(); ws.isAlive = false; try { ws.ping(); } catch (e) { } }); }, 25000);
setInterval(() => { const now = Date.now(); rooms.forEach((r, k) => { if (now - r.last > 6 * 3600 * 1000 && !r.teachers.size) rooms.delete(k); }); }, 600000);
server.listen(PORT, () => console.log('Listening on ' + PORT));
