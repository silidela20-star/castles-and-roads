/* Board renderer shared by the player and teacher pages. */
(function (root) {
  const TD = TILES.TD;
  function defs() {
    if (document.getElementById('defsHost')) return;
    let s = '<svg width="0" height="0" aria-hidden="true" focusable="false"><defs>';
    s += '<pattern id="grass" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="#8abb50"/><ellipse cx="11" cy="12" rx="10" ry="5" fill="#9ccc63" opacity=".6"/><ellipse cx="34" cy="33" rx="12" ry="6" fill="#78a844" opacity=".5"/><path d="M6 40l1-5M9 41l0-6M38 10l1-4M41 11l-1-5M24 22l1-4" stroke="#6b9739" stroke-width="1" fill="none"/><circle cx="38" cy="38" r="3.4" fill="#5d9037"/><circle cx="37" cy="37" r="1.6" fill="#7cb552"/><circle cx="8" cy="22" r="2.6" fill="#5d9037"/></pattern>';
    s += '<pattern id="roofs" width="22" height="20" patternUnits="userSpaceOnUse"><rect width="22" height="20" fill="#d9a56a"/><rect x="1.5" y="9" width="9" height="9" fill="#f0d9a8" stroke="#a37a3f" stroke-width=".6"/><path d="M0,10 L6,3 L12,10Z" fill="#c4452a" stroke="#8a2f1c" stroke-width=".6"/><rect x="13" y="3" width="7" height="8" fill="#ecd29c" stroke="#a37a3f" stroke-width=".6"/><path d="M12,4 L16.5,-1 L21,4Z" fill="#cf5a31" stroke="#8a2f1c" stroke-width=".6"/><rect x="12.5" y="14" width="8" height="6" fill="#f0d9a8" stroke="#a37a3f" stroke-width=".6"/></pattern>';
    s += '<symbol id="meeple" viewBox="0 0 100 100"><g fill="currentColor" stroke="#fff" stroke-width="5" paint-order="stroke" stroke-linejoin="round"><path d="M50 6 a14 14 0 1 0 .01 0 Z"/><path d="M50 34 C40 34 34 38 30 44 L10 52 C4 55 4 63 11 65 L30 68 L24 90 C23 94 26 97 30 97 L44 97 L50 88 L56 97 L70 97 C74 97 77 94 76 90 L70 68 L89 65 C96 63 96 55 90 52 L70 44 C66 38 60 34 50 34 Z"/></g></symbol>';
    Object.keys(TD).forEach(id => { s += `<symbol id="t-${id}" viewBox="0 0 100 100">${ART[id]}<rect x=".5" y=".5" width="99" height="99" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="1"/></symbol>`; });
    s += '</defs></svg>';
    const d = document.createElement('div'); d.id = 'defsHost'; d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = s; document.body.appendChild(d);
  }
  function tileSVG(id, rot) { return `<svg viewBox="0 0 100 100"><g transform="rotate(${rot * 90} 50 50)"><use href="#t-${id}" width="100" height="100"/></g></svg>`; }
  function meepleIcon(col, cls) { return `<svg viewBox="0 0 100 100" class="${cls || ''}" style="color:${col}"><use href="#meeple"/></svg>`; }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  class Board {
    constructor(el, opts) {
      this.sc = el; this.inner = document.createElement('div'); this.inner.className = 'binner'; el.appendChild(this.inner);
      this.S = opts && opts.size || (innerWidth < 640 ? 64 : 84);
      this.b = { x0: -2, x1: 2, y0: -2, y1: 2 }; this.pb = null; this.onCell = opts && opts.onCell; this.onMarker = opts && opts.onMarker; this.onGhost = opts && opts.onGhost;
      this.lastK = null; this.st = null; this.view = {};
      el.addEventListener('click', e => {
        if (el.dataset.moved === '1') { el.dataset.moved = '0'; return; }
        const c = e.target.closest('.cell'); if (c && this.onCell) return this.onCell(+c.dataset.x, +c.dataset.y);
        if (e.target.closest('.ghost') && this.onGhost) return this.onGhost();
        const m = e.target.closest('.mk'); if (m && this.onMarker) this.onMarker(+m.dataset.f);
      });
      let d = null;
      el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; d = { x: e.clientX, y: e.clientY, l: el.scrollLeft, t: el.scrollTop, m: false }; });
      addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; if (Math.abs(dx) + Math.abs(dy) > 6) d.m = true; if (d.m) { el.scrollLeft = d.l - dx; el.scrollTop = d.t - dy; } });
      addEventListener('pointerup', () => { if (d && d.m) { el.dataset.moved = '1'; setTimeout(() => { el.dataset.moved = '0'; }, 0); } d = null; });
    }
    colorOf(n) { const p = this.st.players.find(x => x.n === n); return p ? p.color : '#888'; }
    mp(id, fi, rot) { let [x, y] = TD[id].f[fi].mk; for (let i = 0; i < rot; i++) { const nx = 1 - y; y = x; x = nx; } return [x * 100, y * 100]; }
    render(st, view) {
      this.st = st; this.view = view = view || {};
      const S = this.S, sc = this.sc;
      const grow = (x, y) => { const b = this.b; b.x0 = Math.min(b.x0, x - 2); b.x1 = Math.max(b.x1, x + 2); b.y0 = Math.min(b.y0, y - 2); b.y1 = Math.max(b.y1, y + 2); };
      st.board.forEach(t => grow(t.x, t.y));
      (st.players || []).forEach(p => { if (p.pend) grow(p.pend.x, p.pend.y); });
      const b = this.b, W = (b.x1 - b.x0 + 1) * S, H = (b.y1 - b.y0 + 1) * S;
      const flash = new Set(st.flash || []);
      const markers = view.markers || [];
      let h = '';
      st.board.forEach(t => {
        let g = '';
        st.pieces.filter(pc => pc.k === t.k).forEach(pc => {
          const [x, y] = this.mp(t.id, pc.fi, t.rot);
          g += `<g class="pcs" transform="translate(${x} ${y})"><use href="#meeple" x="-13" y="-13" width="26" height="26" style="color:${this.colorOf(pc.pl)}"/></g>`;
        });
        if (view.markerTile === t.k) markers.forEach(fi => {
          const [x, y] = this.mp(t.id, fi, t.rot);
          g += `<g class="mk" data-f="${fi}" transform="translate(${x} ${y})"><circle r="17" fill="rgba(0,0,0,.001)"/><circle class="mkc" r="11" style="fill:${view.meColor || '#fff'}"/><use href="#meeple" x="-7" y="-7" width="14" height="14" style="color:#fff"/></g>`;
        });
        h += `<div class="tile${t.k === this.lastK ? ' last' : ''}${flash.has(t.k) ? ' flash' : ''}" data-k="${t.k}" style="left:${(t.x - b.x0) * S}px;top:${(t.y - b.y0) * S}px;width:${S}px;height:${S}px"><svg viewBox="0 0 100 100"><g transform="rotate(${t.rot * 90} 50 50)"><use href="#t-${t.id}" width="100" height="100"/></g>${g}</svg></div>`;
      });
      // other players' tiles that are being worked on
      (st.players || []).forEach(p => {
        if (!p.pend) return; if (view.meId === p.id) return;
        h += `<div class="tile pend" style="left:${(p.pend.x - b.x0) * S}px;top:${(p.pend.y - b.y0) * S}px;width:${S}px;height:${S}px;--pc:${p.color}">${tileSVG(p.pend.id, p.pend.rot)}<span class="plab" style="background:${p.color}">${esc(p.name)}</span></div>`;
      });
      (view.legal || []).forEach(([x, y]) => {
        if (view.sel && view.sel.x === x && view.sel.y === y) return;
        h += `<button class="cell" type="button" data-x="${x}" data-y="${y}" aria-label="Place here" style="left:${(x - b.x0) * S}px;top:${(y - b.y0) * S}px;width:${S}px;height:${S}px"></button>`;
      });
      if (view.sel) { const s = view.sel; h += `<div class="tile ghost" style="left:${(s.x - b.x0) * S}px;top:${(s.y - b.y0) * S}px;width:${S}px;height:${S}px">${tileSVG(s.id, s.rot)}</div>`; }
      this.inner.style.width = W + 'px'; this.inner.style.height = H + 'px'; this.inner.innerHTML = h;
      if (this.pb) { sc.scrollLeft += (this.pb.x0 - b.x0) * S; sc.scrollTop += (this.pb.y0 - b.y0) * S; }
      this.pb = { x0: b.x0, y0: b.y0 };
    }
    center(x, y) {
      const S = this.S, b = this.b, sc = this.sc;
      sc.scrollTo({ left: Math.max(0, (x - b.x0 + .5) * S - sc.clientWidth / 2), top: Math.max(0, (y - b.y0 + .5) * S - sc.clientHeight / 2), behavior: 'smooth' });
    }
    zoom(d) {
      const sc = this.sc, ox = sc.scrollLeft + sc.clientWidth / 2, oy = sc.scrollTop + sc.clientHeight / 2, o = this.S;
      this.S = Math.max(40, Math.min(150, this.S + d));
      if (this.st) this.render(this.st, this.view);
      sc.scrollLeft = ox * this.S / o - sc.clientWidth / 2; sc.scrollTop = oy * this.S / o - sc.clientHeight / 2;
    }
  }
  root.GB = { Board, defs, tileSVG, meepleIcon, esc };
})(window);
