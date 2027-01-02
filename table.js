// A table of friends. The host's device keeps the whole game and checks every move; the others only ask.
// Each table object has: role, code, people, plan (the season's courses), you, status, act(a), rename(p), leave(). show(kind, data) tells the page what changed:
//   'lobby' (people or courses changed), 'game' (a new view of the game), 'status' (connection), 'ended' (a reason to go back).
(function (root) {
  const F = root.Flow, A = root.Agility, KINDS = Object.keys(root.Agility.DOGS), VERSION = 6; // raise VERSION when devices on the old and new releases can't play together
  const AWAY = 15000, AWAY_REOPENED = 45000, MAX = 6;
  const token = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
  const person = m => ({ me: F.cleanName(m.me, 14) || 'Friend', dog: F.cleanName(m.dog, 12) || 'Dog', kind: KINDS.includes(m.kind) ? m.kind : KINDS[0] });

  class Host {
    // saved: { code, people, plan, G } from an earlier visit
    static async open(me, show, keep, saved, plan) {
      const t = new Host(); Object.assign(t, { role: 'host', show, keep, code: saved ? saved.code : root.Net.makeCode(), G: saved ? saved.G : null, plan: A.cleanPlan(saved ? saved.plan : plan) || A.SETS[0].plan, you: 0, status: 'on', timers: new Map(), closed: false });
      t.people = saved ? saved.people.map(p => ({ ...p, pid: null })) : [{ tok: token(), ...person(me), pid: null }];
      if (t.G) F.resume(t.G); else if (saved) t.people.length = 1; // nobody has a place until the season starts, so friends simply join again
      t.net = await root.Net.host(t.code, { message: (pid, m) => t.hear(pid, m), gone: pid => t.gone(pid) });
      if (t.G) t.people.forEach((p, i) => { if (i && !t.G.seats[i].away) t.startAway(i, AWAY_REOPENED); });
      t.push(); return t;
    }
    // A friend asks for a breed someone else has: give them a free one instead
    free(kind, but) { const used = this.people.filter(p => p !== but).map(p => p.kind); return used.includes(kind) ? KINDS.find(k => !used.includes(k)) : kind; }
    hear(pid, m) {
      if (this.closed) return;
      const p = this.people.find(p => p.pid === pid), i = this.people.indexOf(p);
      if (m.t === 'hello') return this.hello(pid, m);
      if (i > 0 && m.t === 'act' && this.G) { F.act(this.G, i, m.a) ? this.push() : this.tell(i); }
    }
    hello(pid, m) {
      if (m.v !== VERSION) return this.net.send(pid, { t: 'version' });
      if (typeof m.tok !== 'string' || !/^[0-9a-f]{32}$/.test(m.tok)) return;
      const who = person(m); let p = this.people.find((p, i) => i && p.tok === m.tok);
      if (p) { if (p.pid && p.pid !== pid) this.net.send(p.pid, { t: 'moved' }); if (!this.G) Object.assign(p, who, { kind: this.free(who.kind, p) }); }
      else if (!this.G) { if (this.people.length >= MAX) return this.net.send(pid, { t: 'full' }); p = { tok: m.tok, ...who, kind: this.free(who.kind) }; this.people.push(p); }
      else { // someone the table doesn't know, perhaps a friend on another phone: they take over a dog the computer is running for someone
        p = this.people.find((p, i) => i && !p.pid && this.G.seats[i].away); if (!p) return this.net.send(pid, { t: 'full' }); p.tok = m.tok;
      }
      p.pid = pid; const i = this.people.indexOf(p); clearTimeout(this.timers.get(i)); this.timers.delete(i);
      if (this.G) F.setAway(this.G, i, false);
      this.push();
    }
    gone(pid) {
      const i = this.people.findIndex(p => p.pid === pid); if (i < 1 || this.closed) return;
      this.people[i].pid = null; if (this.G) this.startAway(i, AWAY); else this.people.splice(i, 1);
      this.push();
    }
    startAway(i, ms) { clearTimeout(this.timers.get(i)); this.timers.set(i, setTimeout(() => { this.timers.delete(i); if (this.G && !this.closed && !this.people[i].pid && F.setAway(this.G, i, true)) this.push(); }, ms)); }
    list() { return this.people.map(({ me, dog, kind }) => ({ me, dog, kind })); }
    tell(i) { const p = this.people[i]; if (p.pid) this.net.send(p.pid, this.G ? { t: 'game', view: F.view(this.G, i) } : { t: 'lobby', people: this.list(), plan: this.plan, you: i }); }
    push() {
      if (this.closed) return; F.countEnd(this.G); this.keep({ code: this.code, at: Date.now(), people: this.people.map(({ pid, ...p }) => p), plan: this.plan, G: this.G });
      this.people.forEach((p, i) => i && this.tell(i));
      this.G ? this.show('game', F.view(this.G, 0)) : this.show('lobby');
    }
    act(a) { const ok = F.act(this.G, 0, a); if (ok) this.push(); return ok; }
    rename(p, plan) { if (this.G) return; this.plan = A.cleanPlan(plan) || this.plan; Object.assign(this.people[0], person(p), { kind: this.free(p.kind, this.people[0]) }); this.push(); }
    start() { if (this.G || this.people.length < 2) return; this.G = F.newSeason(F.fill(this.people), A.NUMBERS, true, this.plan); F.countStart(this.G); this.push(); }
    next() { if (this.G && F.next(this.G)) this.push(); }
    again() { this.G = null; this.timers.forEach(clearTimeout); this.timers.clear(); this.people = this.people.filter((p, i) => !i || p.pid); this.push(); } // the same friends, back at the table for a new season
    leave() { this.people.forEach((p, i) => i && p.pid && this.net.send(p.pid, { t: 'closed' })); this.closed = true; this.timers.forEach(clearTimeout); this.keep(null); this.net.close(); }
  }

  class Guest {
    static async open(code, me, show, tok) {
      const t = new Guest(); Object.assign(t, { role: 'guest', code, show, me: person(me), tok, people: [], plan: null, you: null, status: 'joining', closed: false, inGame: false });
      t.net = await root.Net.join(code, { open: () => t.hello(), message: m => t.hear(m), lost: why => { if (t.closed) return; t.status = why === 'nohost' && t.status === 'joining' ? 'nohost' : t.status === 'joining' || t.status === 'nohost' ? t.status : 'lost'; show('status'); } });
      return t;
    }
    hello() { this.net.send({ t: 'hello', v: VERSION, tok: this.tok, ...this.me }); }
    hear(m) {
      if (this.closed) return;
      if (m.t === 'lobby' && Array.isArray(m.people)) {
        this.people = m.people.slice(0, MAX).map(p => person(p && typeof p === 'object' ? p : {})); this.plan = A.cleanPlan(m.plan); this.you = Number.isInteger(m.you) && this.people[m.you] ? m.you : null;
        if (this.you !== null) this.me = { ...this.people[this.you] }; this.status = 'on'; this.inGame = false; this.show('lobby');
      } else if (m.t === 'game') { const v = F.cleanView(m.view); if (!v) return console.warn('Could not read the game'); this.people = v.seats.filter(s => !s.bot); this.plan = v.plan; this.you = v.me; this.status = 'on'; this.inGame = true; this.show('game', v); }
      else if (['full', 'version', 'moved', 'closed'].includes(m.t)) { this.stop(); this.show('ended', m.t); }
    }
    act(a) { return this.net.send({ t: 'act', a }); }
    rename(p) { this.me = person(p); this.hello(); }
    stop() { this.closed = true; this.net.close(); }
    leave() { this.stop(); }
  }
  root.Table = { host: Host.open, join: Guest.open, token, MAX };
})(globalThis);
