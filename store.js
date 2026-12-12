/* Local persistence + player profile (local cache, mirrored to Firebase when configured). */
(function () {
  const safe = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
  };
  const POINTS = { win: 10, draw: 5, loss: 0 };
  // training record: union of days, max of counters, so nothing is lost between devices
  function mergeTr(x, y) {
    x = x || {}; y = y || {}; const o = Object.assign({}, x, y);
    o.days = Object.assign({}, x.days || {}, y.days || {}); o.dly = Object.assign({}, x.dly || {}, y.dly || {});
    for (const k of ['sol', 'r3', 'r5', 'rs', 'lvl']) o[k] = Math.max(+x[k] || 0, +y[k] || 0);
    return o;
  }
  function trSummary(tr) {
    tr = tr || {}; const days = tr.days || {}; const key = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    let d = new Date(); if (!days[key(d)]) d.setDate(d.getDate() - 1); let n = 0; while (days[key(d)]) { n++; d.setDate(d.getDate() - 1); }
    return { trn: Object.keys(days).length, trs: n };
  }
  const Profile = {
    uid: null, name: 'Guest', data: null, extra: { u: '', ph: '' },
    init(uid, name, extra) {
      this.extra = Object.assign({ u: '', ph: '' }, extra || {});
      this.uid = String(uid); this.name = name || 'Guest';
      this.data = safe.get('chess.profile.' + this.uid, null) || { pts: 0, played: 0, w: 0, d: 0, l: 0, scored: {} };
      this.data.name = this.name; this.clean();
    },
    // training no longer gives profile points: remove the old league bonuses (+100 each) once
    clean() {
      const sc = this.data.scored || (this.data.scored = {}); let n = 0;
      for (const k of Object.keys(sc)) if (k.indexOf('lg:') === 0) { delete sc[k]; n++; }
      if (n) { this.data.pts = Math.max(0, (this.data.pts || 0) - 100 * n); this.save(); if (this.uid) this.push(); }
    },
    save() { safe.set('chess.profile.' + this.uid, this.data); },
    async pull() {
      if (!Net.enabled) return;
      try {
        const r = await Net.get('players/' + this.uid);
        if (r && (r.played || 0) >= this.data.played) {
          const tr = mergeTr(this.data.tr, r.tr); this.data = Object.assign({ pts: 0, played: 0, w: 0, d: 0, l: 0 }, r, { name: this.name, scored: Object.assign({}, this.data.scored, r.scored || {}), tr });
        } else if (r && r.tr) { this.data.tr = mergeTr(this.data.tr, r.tr); this.push(); }
        else if (!r || this.data.played || this.data.tr) this.push();
        this.clean(); this.save();
      } catch (e) { /* offline: keep local */ }
    },
    push() {
      if (!Net.enabled) return Promise.resolve();
      const d = this.data;
      return Net.patch('players/' + this.uid, { name: this.name, u: this.extra.u || '', ph: this.extra.ph || '', pts: d.pts, played: d.played, w: d.w, d: d.d, l: d.l, scored: d.scored, tr: d.tr || null, trn: trSummary(d.tr).trn, trs: trSummary(d.tr).trs }).catch(() => {});
    },
    // outcome: 'win'|'draw'|'loss'. Idempotent per game id. Returns points added (0 if already counted).
    record(gid, outcome) {
      if (this.data.scored[gid]) return null;
      const pts = POINTS[outcome];
      this.data.scored[gid] = 1; this.data.pts += pts; this.data.played++;
      if (outcome === 'win') this.data.w++; else if (outcome === 'draw') this.data.d++; else this.data.l++;
      const keys = Object.keys(this.data.scored); if (keys.length > 400) delete this.data.scored[keys[0]];
      this.save(); this.push();
      return pts;
    },
    // one-off bonus (training), idempotent by key. Returns points added or 0.
    award(key, pts) {
      if (this.data.scored[key]) return 0;
      this.data.scored[key] = 1; this.data.pts += pts; const keys = Object.keys(this.data.scored); if (keys.length > 400) delete this.data.scored[keys[0]];
      this.save(); this.push(); return pts;
    },
    async top(n) {
      if (!Net.enabled) return [{ id: this.uid, name: this.name, u: this.extra.u, known: true, ph: this.extra.ph, w: this.data.w, d: this.data.d, l: this.data.l, pts: this.data.pts, played: this.data.played }];
      const all = (await Net.get('players')) || {};
      return Object.keys(all).map((id) => ({ id, name: all[id].name || '—', u: all[id].u || '', known: all[id].u !== undefined, ph: all[id].ph || '', trn: all[id].trn || 0, trs: all[id].trs || 0, w: all[id].w || 0, d: all[id].d || 0, l: all[id].l || 0, pts: all[id].pts || 0, played: all[id].played || 0 }))
        .filter((x) => x.played > 0 || x.trn > 0).sort((a, b) => b.pts - a.pts || a.played - b.played).slice(0, n || 20);
    },
  };
  window.Store = { safe, Profile, POINTS };
})();
