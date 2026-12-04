/* tchess.js - compact chess rules for the training mode (0x88 board). Moves are ints: from | to<<7 | promo<<14. */
(function (root) {
  'use strict';
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  const KN = [33, 31, 18, 14, -33, -31, -18, -14], KG = [1, -1, 16, -16, 17, 15, -17, -15], DB = [17, 15, -17, -15], DR = [1, -1, 16, -16];
  const mFrom = (m) => m & 127, mTo = (m) => (m >> 7) & 127, mPromo = (m) => m >> 14;
  const sqName = (s) => 'abcdefgh'[s & 7] + ((s >> 4) + 1);
  const parseSq = (str) => (str.charCodeAt(0) - 97) + 16 * (str.charCodeAt(1) - 49);
  const uci = (m) => sqName(mFrom(m)) + sqName(mTo(m)) + (mPromo(m) ? 'nbrq'[mPromo(m) - 2] : '');
  class Board {
    constructor(fen) { this.sq = new Int8Array(128); this.turn = 1; this.castle = 0; this.ep = -1; this.half = 0; this.full = 1; this.king = [0, 0]; this.hist = []; this.load(fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'); }
    load(fen) {
      this.sq.fill(0); const parts = fen.trim().split(/\s+/); let r = 7, f = 0;
      for (const ch of parts[0]) {
        if (ch === '/') { r--; f = 0; } else if (ch >= '1' && ch <= '8') f += +ch;
        else { const t = 'pnbrqk'.indexOf(ch.toLowerCase()) + 1, w = ch === ch.toUpperCase(); const s = r * 16 + f; this.sq[s] = w ? t : -t; if (t === K) this.king[w ? 0 : 1] = s; f++; }
      }
      this.turn = parts[1] === 'b' ? -1 : 1; this.castle = 0;
      for (const ch of parts[2] || '-') this.castle |= { K: 1, Q: 2, k: 4, q: 8 }[ch] || 0;
      this.ep = parts[3] && parts[3] !== '-' ? parseSq(parts[3]) : -1; this.half = +parts[4] || 0; this.full = +parts[5] || 1; this.hist = [];
    }
    fen() {
      let s = ''; for (let r = 7; r >= 0; r--) { let e = 0; for (let f = 0; f < 8; f++) { const p = this.sq[r * 16 + f]; if (!p) { e++; continue; } if (e) { s += e; e = 0; } const c = 'pnbrqk'[Math.abs(p) - 1]; s += p > 0 ? c.toUpperCase() : c; } if (e) s += e; if (r) s += '/'; }
      const c = ((this.castle & 1 ? 'K' : '') + (this.castle & 2 ? 'Q' : '') + (this.castle & 4 ? 'k' : '') + (this.castle & 8 ? 'q' : '')) || '-';
      return `${s} ${this.turn === 1 ? 'w' : 'b'} ${c} ${this.ep >= 0 ? sqName(this.ep) : '-'} ${this.half} ${this.full}`;
    }
    attacked(s, by) { // is square s attacked by colour `by`
      const sq = this.sq;
      for (const d of (by === 1 ? [-15, -17] : [15, 17])) { const t = s + d; if (!(t & 0x88) && sq[t] === by * P) return true; }
      for (const d of KN) { const t = s + d; if (!(t & 0x88) && sq[t] === by * N) return true; }
      for (const d of KG) { const t = s + d; if (!(t & 0x88) && sq[t] === by * K) return true; }
      for (const d of DB) { let t = s + d; while (!(t & 0x88)) { const p = sq[t]; if (p) { if (p === by * B || p === by * Q) return true; break; } t += d; } }
      for (const d of DR) { let t = s + d; while (!(t & 0x88)) { const p = sq[t]; if (p) { if (p === by * R || p === by * Q) return true; break; } t += d; } }
      return false;
    }
    inCheck(c) { c = c || this.turn; return this.attacked(this.king[c === 1 ? 0 : 1], -c); }
    pseudo() {
      const out = [], sq = this.sq, us = this.turn;
      for (let s = 0; s < 128; s++) {
        if (s & 0x88) { s += 7; continue; }
        const p = sq[s]; if (!p || (p > 0) !== (us > 0)) continue; const t = Math.abs(p);
        if (t === P) {
          const fw = us === 1 ? 16 : -16, start = us === 1 ? 1 : 6, last = us === 1 ? 6 : 1, one = s + fw;
          const add = (to) => { if ((s >> 4) === last) for (let pr = Q; pr >= N; pr--) out.push(s | (to << 7) | (pr << 14)); else out.push(s | (to << 7)); };
          if (!(one & 0x88) && !sq[one]) { add(one); if ((s >> 4) === start && !sq[one + fw]) out.push(s | ((one + fw) << 7)); }
          for (const d of [fw + 1, fw - 1]) { const to = s + d; if (to & 0x88) continue; if ((sq[to] && (sq[to] > 0) !== (us > 0)) || to === this.ep) add(to); }
        } else if (t === N || t === K) {
          for (const d of (t === N ? KN : KG)) { const to = s + d; if (to & 0x88) continue; if (!sq[to] || (sq[to] > 0) !== (us > 0)) out.push(s | (to << 7)); }
          if (t === K) {
            const row = us === 1 ? 0 : 112, ks = us === 1 ? 1 : 4, qs = us === 1 ? 2 : 8;
            if (s === row + 4 && !this.attacked(s, -us)) {
              if ((this.castle & ks) && !sq[row + 5] && !sq[row + 6] && sq[row + 7] === us * R && !this.attacked(row + 5, -us) && !this.attacked(row + 6, -us)) out.push(s | ((row + 6) << 7));
              if ((this.castle & qs) && !sq[row + 3] && !sq[row + 2] && !sq[row + 1] && sq[row] === us * R && !this.attacked(row + 3, -us) && !this.attacked(row + 2, -us)) out.push(s | ((row + 2) << 7));
            }
          }
        } else {
          const dirs = t === B ? DB : t === R ? DR : KG;
          for (const d of dirs) { let to = s + d; while (!(to & 0x88)) { if (!sq[to]) out.push(s | (to << 7)); else { if ((sq[to] > 0) !== (us > 0)) out.push(s | (to << 7)); break; } to += d; } }
        }
      }
      return out;
    }
    make(m) {
      const from = mFrom(m), to = mTo(m), pr = mPromo(m), sq = this.sq, p = sq[from], us = this.turn, t = Math.abs(p);
      const u = { m, cap: sq[to], castle: this.castle, ep: this.ep, half: this.half, capSq: to };
      if (t === P && to === this.ep && !sq[to] && (from & 7) !== (to & 7)) { u.capSq = to - 16 * us; u.cap = sq[u.capSq]; sq[u.capSq] = 0; }
      sq[to] = pr ? us * pr : p; sq[from] = 0;
      if (t === K) { this.king[us === 1 ? 0 : 1] = to; if (Math.abs(to - from) === 2) { const rf = to > from ? from + 3 : from - 4, rt = to > from ? from + 1 : from - 1; sq[rt] = sq[rf]; sq[rf] = 0; } }
      const strip = (s) => { if (s === 4) this.castle &= ~3; if (s === 0) this.castle &= ~2; if (s === 7) this.castle &= ~1; if (s === 116) this.castle &= ~12; if (s === 112) this.castle &= ~8; if (s === 119) this.castle &= ~4; };
      strip(from); strip(to);
      this.ep = t === P && Math.abs(to - from) === 32 ? (from + to) / 2 : -1;
      this.half = (t === P || u.cap) ? 0 : this.half + 1; if (us === -1) this.full++;
      this.turn = -us; this.hist.push(u);
    }
    unmake() {
      const u = this.hist.pop(), m = u.m, from = mFrom(m), to = mTo(m), sq = this.sq; this.turn = -this.turn; const us = this.turn;
      const moved = sq[to]; sq[from] = mPromo(m) ? us * P : moved; sq[to] = 0;
      if (u.capSq !== to) sq[u.capSq] = u.cap; else sq[to] = u.cap;
      if (Math.abs(moved) === K && !mPromo(m)) { this.king[us === 1 ? 0 : 1] = from; if (Math.abs(to - from) === 2) { const rf = to > from ? from + 3 : from - 4, rt = to > from ? from + 1 : from - 1; sq[rf] = sq[rt]; sq[rt] = 0; } }
      this.castle = u.castle; this.ep = u.ep; this.half = u.half; if (us === -1) this.full--;
    }
    moves() { const out = []; for (const m of this.pseudo()) { this.make(m); if (!this.attacked(this.king[this.turn === 1 ? 1 : 0], this.turn)) out.push(m); this.unmake(); } return out; }
    findMove(str) { for (const m of this.moves()) if (uci(m) === str) return m; return 0; }

    // forced-mate helpers (used to accept alternative mating moves)
    matesIn(n) { const res = []; for (const m of this.moves()) { this.make(m); const ok = this.defFails(n - 1); this.unmake(); if (ok) res.push(m); } return res; }
    defFails(n) { const ms = this.moves(); if (!ms.length) return this.inCheck(); if (n <= 0) return false; for (const m of ms) { this.make(m); const w = this.attWins(n); this.unmake(); if (!w) return false; } return true; }
    attWins(n) { for (const m of this.moves()) { this.make(m); const ok = this.defFails(n - 1); this.unmake(); if (ok) return true; } return false; }
    result() { if (this.moves().length) return this.half >= 100 ? 'draw' : null; return this.inCheck() ? 'mate' : 'stalemate'; }
  }
  const api = { Board, P, N, B, R, Q, K, mFrom, mTo, mPromo, sqName, parseSq, uci };
  if (typeof module !== 'undefined') module.exports = api; else root.TChess = api;
})(typeof window !== 'undefined' ? window : globalThis);
