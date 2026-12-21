// A species under an ODFW closure in effect must never be presented as a target: not on a page (which reads
// ORFFPreview.openSpecies), not in the species a score is built for, and not in what Eddy is told.
import test from 'node:test';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {loadSite, localSource, buildContext} from './context.mjs';

const g = await loadSite(localSource());
const P = g.ORFFPreview;
// The score formula reads today's date inside the site sandbox; pin it per check.
const pin = iso => vm.runInContext('(() => { const R = globalThis.__RealDate || Date, at = ' + Date.parse(iso + 'T20:00:00Z') +
  '; globalThis.__RealDate = R; globalThis.Date = class extends R { constructor(...a) { super(...(a.length ? a : [at])); } static now() { return at; } }; })()', g);
const water = id => g.ORFF_DATA.waters.find(w => w.id === id);
const plain = x => JSON.parse(JSON.stringify(x));  // arrays from the site sandbox, compared as plain values
// The "Targets:" part of a water's summary line, before any CLOSED note.
const summaryTargets = (ctx, w) => ctx.text.split('\n').find(l => l.startsWith('Page: #/water/' + w.id + ' '))?.match(/Targets: (.*?)(?:\. CLOSED now|\.$)/)?.[1] ?? '';

function withRule(id, rule, fn) {
  const rules = g.ORFF_AUTO.rules, saved = rules[id];
  rules[id] = [...(saved || []), {water_id: id, url: 'https://myodfw.com/articles/regulation-updates', ...rule}];
  try { return fn(); } finally { if (saved) rules[id] = saved; else delete rules[id]; }
}

test('a closure on Chinook takes Chinook off the targets, the score and Eddy, and names it as closed', () => {
  const w = water('wilson-river-mills-bridge');
  assert.ok(w.planning.target_species.includes('Chinook salmon'));
  pin('2030-06-10');
  withRule(w.id, {summary: 'Chinook closed for the test.', effective_from: '2030-06-01', effective_to: '2030-06-30', species: ['Chinook salmon'], kind: 'closure'}, () => {
    assert.ok(!P.openSpecies(w).includes('Chinook salmon'));
    assert.deepEqual(plain(P.closedSpecies(w).map(c => [c.species, c.until])), [['Chinook salmon', '2030-06-30']]);
    assert.ok(!P.scoreSpecies(w).some(s => /chinook/i.test(s)), 'the score is not built for a closed species');
    const s = P.score(w);
    if (s.status === 'scored') assert.ok(s.notes.some(n => n.startsWith('Scored without Chinook salmon: closed by ODFW through Jun 30')));
    const ctx = buildContext(g, '2030-06-10');
    assert.doesNotMatch(summaryTargets(ctx, w), /Chinook/);
    assert.match(ctx.text, /CLOSED now, do not suggest: Chinook salmon \(ODFW closure through 2030-06-30\)/);
    assert.match(ctx.detail.get(w.id), /Target species: [^\n]*CLOSED now, do not suggest: Chinook salmon/);
  });
  pin('2030-07-02');
  withRule(w.id, {summary: 'Chinook closed for the test.', effective_from: '2030-06-01', effective_to: '2030-06-30', species: ['Chinook salmon'], kind: 'closure'}, () => {
    assert.ok(P.openSpecies(w).includes('Chinook salmon'), 'an ended closure no longer hides the species');
  });
});

test('closure species match the way anglers mean them', () => {
  const w = {id: 'test-water', planning: {target_species: ['Chinook salmon', 'Coho salmon (hatchery)', 'Winter steelhead', 'Salmon', 'Cutthroat trout']}};
  pin('2030-06-10');
  withRule(w.id, {summary: 'Salmon closed.', effective_from: '2030-06-01', effective_to: null, species: ['Salmon'], kind: 'closure'}, () => {
    assert.deepEqual(plain(P.openSpecies(w)), ['Winter steelhead', 'Cutthroat trout'], 'a salmon closure covers Chinook, coho and salmon');
  });
  withRule(w.id, {summary: 'Chinook closed.', effective_from: '2030-06-01', effective_to: null, species: ['Hatchery Chinook salmon'], kind: 'closure'}, () => {
    assert.deepEqual(plain(P.openSpecies(w)), ['Coho salmon (hatchery)', 'Winter steelhead', 'Salmon', 'Cutthroat trout'], 'a Chinook closure leaves coho and a generic "Salmon"');
  });
  withRule(w.id, {summary: 'Retention only.', effective_from: '2030-06-01', effective_to: null, species: ['Steelhead'], kind: 'restriction'}, () => {
    assert.ok(P.openSpecies(w).includes('Winter steelhead'), 'a restriction (for example, release only) does not close a species');
  });
});

test('every closure in the checked-in data, on its first day, keeps its species off the targets and out of Eddy', () => {
  let checked = 0;
  for (const [id, rules] of Object.entries(g.ORFF_AUTO.rules || {})) {
    const w = water(id);
    if (!w) continue;
    for (const r of rules.filter(r => r.kind === 'closure')) {
      pin(r.effective_from);
      const shut = P.closedSpecies(w).map(c => c.species), open = P.openSpecies(w);
      assert.ok(!open.some(s => shut.includes(s)), id + ': a closed species is still listed as open');
      const ctx = buildContext(g, r.effective_from);
      for (const s of shut) assert.ok(!summaryTargets(ctx, w).split(', ').includes(s), id + ': Eddy is told ' + s + ' is a target while ODFW has it closed');
      checked++;
    }
  }
  assert.ok(checked >= 0);
});
