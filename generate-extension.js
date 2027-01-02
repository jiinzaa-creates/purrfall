// Run with node generate-extension.js AFTER node generate.js. No modules to install.
//
// Content extension (levels 31-50 + guest boards D15-D28), kept separate from
// generate.js so the original bank stays byte-stable: this script reads
// rooms.json, keeps the first 30 story levels and first 14 guest boards
// exactly as they are, and appends deterministically generated rooms with
// stable IDs (31.1 ... 50.4, D15 ... D28). Existing saves and level indices
// therefore never move. Re-running it is idempotent: it always truncates back
// to the 30/14 base before regenerating the extension from its own seed.
//
// Extension seed v1: 31415926. Change the seed only for a new version.
// Difficulty reuses the late-game parameters from generate.js (level >= 21:
// 4-5 cats, stack height 6, route-length floor 6-8, five colors, closing
// rooms get no slack tap and must have a landing-induced follow-up, every
// fifth level's closing room must land three cats). Levels 41-50 raise the
// route floor by one on the two denser rooms. Levels 31-45 have 3 rooms,
// levels 46-50 have 4, for 65 new rooms and 150 campaign rooms total.
// Candidates are rejected if they duplicate any existing or new board under
// reflection or color renaming. Every shipped room carries a constructive
// route proof that is replay-verified here and again in check.js; the frozen
// rooms.json ships as-is, so the phone never solves the pack.
const fs = require('node:fs');
const { groups, step, press, solve } = require('./engine.js');
let seed = 31415926;
function roll(n) { seed = (1664525 * seed + 1013904223) >>> 0; return Math.floor(n * seed / 4294967296); }
const sum = b => b.reduce((n, s) => n + s.length, 0);
function beam(b, depth = 14, width = 60) {
  let queue = [{ b, route: [] }];
  for (let i = 0; i < depth; i++) {
    const seen = new Set(), next = [];
    for (const node of queue) {
      for (const p of groups(node.b)) {
        const t = step(node.b, p).b, key = t.join('|');
        if (seen.has(key)) continue;
        seen.add(key);
        let route = [...node.route, p[0]];
        if (!t.some(Boolean)) return route;
        const l = t.map(s => s.length).filter(Boolean);
        next.push({ b: t, route, score: sum(t) + Math.min(...l) * 0.45 + groups(t).length * 0.33 });
      }
    }
    queue = next.sort((a, b) => a.score - b.score).slice(0, width);
  }
  return null;
}
function verify(r) {
  let b = r.b; let chain = 0, links = 0;
  for (const [x, y] of r.route) {
    const out = press(b, x, y);
    if (!out || !b.some(Boolean)) throw Error('invalid tap ' + r.id);
    b = out.b; chain = Math.max(chain, out.stages.flatMap(s => s.land).length);
    links = Math.max(links, out.stages.filter(s => s.land.length).length);
  }
  if (b.some(Boolean) || r.route.length > r.taps) throw Error('invalid route ' + r.id);
  return { chain, links };
}
function fingerprint(b) {
  const normalize = cols => { let u = ''; return cols.join('|').replace(/[A-Z]/g, c => { if (!u.includes(c)) u += c; return u.indexOf(c); }); };
  return [normalize(b), normalize([...b].reverse())].sort()[0];
}
const pack = JSON.parse(fs.readFileSync('rooms.json', 'utf8'));
if (pack.story.length < 30 || pack.daily.length < 14) throw Error('rooms.json base bank missing; run node generate.js first');
const baseStory = pack.story.slice(0, 30), baseDaily = pack.daily.slice(0, 14);
const used = new Set([...baseStory.flat(), ...baseDaily].map(r => fingerprint(r.b)));
if (used.size !== 85 + 14) throw Error('base bank has duplicate fingerprints: ' + used.size);
function room(id, b, taps, route, proof) {
  const r = { id, b, taps, route, proof };
  Object.assign(r, verify(r)); return r;
}
function create(id, level, j, count, late) {
  // Late rooms reuse the level>=21 arrays from generate.js; a 3-room level
  // takes the light / dense / closing slots so the closing room stays densest.
  // Guest boards reuse the mid-game arrays exactly as D1-D14 were made.
  let n, h, lo, colors;
  if (late) {
    const idx = count === 4 ? j : [0, 2, 3][j];
    n = [4, 5, 4, 5][idx]; h = 6; lo = [6, 7, 7, 8][idx]; colors = 5;
    if (level >= 41 && idx >= 2) lo += 1;
  } else {
    n = [3, 4, 4][j]; h = [5, 5, 6][j]; lo = [4, 5, 6][j]; colors = level < 15 ? 4 : 5;
  }
  for (let k = 0; k < 4000; k++) {
    const b = Array.from({ length: n }, () => {
      const size = h - roll(j === count - 1 ? 2 : 3);
      return Array.from({ length: Math.max(2, size) }, () => 'PYBML'[roll(colors)]).join('');
    });
    const key = fingerprint(b);
    if (used.has(key)) continue;
    const g = groups(b);
    if (!g.some(p => new Set(p.map(t => t[0])).size > 1)) continue;
    if (Math.max(...g.map(p => p.length)) > sum(b) * .55) continue;
    let route = beam(b, lo + 3, 40);
    if (!route || route.length < lo || route.length > lo + 2) continue;
    let proof = 'witness';
    if (route.length <= 5) {
      const exact = solve(b, route.length, 1800);
      if (exact) { route = exact.route; proof = 'minimum'; }
    }
    if (route.length < lo) continue;
    let slack = (j < count - 1 || level <= 7) ? 1 : 0;
    let r = room(id, b, route.length + slack, route, proof);
    if (j === count - 1 && r.links < 2) continue;
    if (j === count - 1 && level % 5 === 0 && r.chain < 3) continue;
    used.add(key); return r;
  }
  throw Error('candidate budget exceeded: ' + id);
}
const extension = [];
for (let i = 31; i <= 50; i++) {
  const n = i <= 45 ? 3 : 4;
  extension.push(Array.from({ length: n }, (_, j) => create(i + '.' + (j + 1), i, j, n, true)));
}
const guests = [];
for (let i = 15; i <= 28; i++) guests.push(create('D' + i, 14 + (i % 6), i % 3, 3, false));
const story = [...baseStory, ...extension], daily = [...baseDaily, ...guests];
const ids = [...story.flat(), ...daily].map(r => r.id);
if (new Set(ids).size !== ids.length) throw Error('duplicate room ids');
const stats = rooms => ({
  rooms: rooms.length,
  routeTaps: rooms.reduce((s, r) => s + r.route.length, 0),
  budget: rooms.reduce((s, r) => s + r.taps, 0),
  multiCat: rooms.filter(r => r.chain > 1).length,
  waveToLanding: rooms.filter(r => r.links >= 2).length,
  minProven: rooms.filter(r => r.proof === 'minimum').length,
});
console.log('extension levels 31-50', JSON.stringify(stats(extension.flat())));
console.log('new guest boards D15-D28', JSON.stringify(stats(guests)));
console.log('campaign total', story.length, 'levels', JSON.stringify(stats(story.flat())), 'guest total', daily.length, 'distinct boards', used.size);
console.log('path lengths 31-50', extension.map(a => a.map(r => r.route.length).join('+')).join(', '));
fs.writeFileSync('rooms.json', JSON.stringify({ version: 1, story, daily }));
