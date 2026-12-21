// What ODFW's zone reports say about a guide water: the quote check (scripts/fetch-reports.mjs) and how a line moves a score.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {loadSite, localSource, lineKey, buildContext} from './context.mjs';
import * as reader from '../scripts/fetch-odfw-reports.mjs';
import {cleanZoneReports} from '../scripts/fetch-reports.mjs';

const zones = {'central-zone': {name: 'Central Zone', url: 'https://myodfw.com/x', changed_on: '2030-06-01',
  text: 'Central Zone -\n- Reports of consistent trout fishing on the lower Deschutes around the Trout Creek area.\n- Fall River has been fishing well.\nHOWARD PRAIRIE: trout\nSeveral anglers have reported high catch rates. The county ramps are closed. Last updated 5/28/30.'}};
zones['central-zone'].lines = {[lineKey('- Reports of consistent trout fishing on the lower Deschutes around the Trout Creek area.')]: '2030-05-01'};
const ids = new Set(['a', 'b', 'c', 'd']);
const row = (o) => ({water_id: 'a', zone: 'central-zone', quote: 'Reports of consistent trout fishing on the lower Deschutes around the Trout Creek area.', item_date: '', species: ['trout'], scope: 'reach', coverage: 'This stretch.', signal: 'positive', caution: '', caution_kind: 'none', ...o});

test('the server and the reader file a line under the same key', () => { for (const l of ['- Fall River’s fishing WELL!', 'a  b']) assert.equal(lineKey(l), reader.lineKey(l)); });
test('a line keeps the first day it was read when the rest of the page changes', () => {
  const old = {lines: reader.lineDates('An old line about the river here.\nshort', null, '2030-01-01')};
  const now = reader.lineDates('An old line about the river here.\nA brand new line about the lake.', old, '2030-02-01');
  assert.deepEqual(Object.values(now), ['2030-01-01', '2030-02-01']);
});
test('a quote must be in the zone text word for word, and takes its line’s date or the date printed with it', () => {
  const out = cleanZoneReports([row(), row({water_id: 'b', quote: 'Fall River has been fishing great.'}), row({water_id: 'c', quote: 'Several anglers have reported high catch rates.', item_date: '2030-05-28', caution: 'The county ramps are closed.', caution_kind: 'access'}),
    row({water_id: 'd', quote: 'Fall River has been fishing well.', item_date: '2030-05-30', caution: 'Watch for sharks.'}), row({water_id: 'zz'})], zones, ids, '2030-06-02');
  assert.deepEqual(Object.keys(out), ['a', 'c', 'd'], 'a reworded quote and an unknown water are dropped');
  assert.deepEqual([out.a.reported_on, out.a.printed_date], ['2030-05-01', false]);
  assert.deepEqual([out.c.reported_on, out.c.printed_date, out.c.caution, out.c.caution_kind], ['2030-05-28', true, 'The county ramps are closed.', 'access']);
  assert.deepEqual([out.d.reported_on, out.d.printed_date, out.d.caution], ['2030-06-01', false, ''], 'a date or warning that is not in the text is not used');
});

const g = await loadSite(localSource()), P = g.ORFFPreview, water = id => g.ORFF_DATA.waters.find(w => w.id === id);
const pin = iso => vm.runInContext('(() => { const R = globalThis.__RealDate || Date, at = ' + Date.parse(iso + 'T20:00:00Z') + '; globalThis.__RealDate = R; globalThis.Date = class extends R { constructor(...a) { super(...(a.length ? a : [at])); } static now() { return at; } }; })()', g);
const TC = 'lower-deschutes-warm-springs-trout-creek', station = 'USGS-14092500';
function setup({line, flow = 1000, median7 = 1000, median30 = 1000, id = TC, st = station}, fn) {
  const A = g.ORFF_AUTO, C = g.ORFF_CONDITIONS, saved = [A.zone_reports, C.fetched_at, C.stations[st]];
  A.zone_reports = line ? {[id]: {water_id: id, kind: 'odfw', reported_on: '2030-06-08', printed_date: false, summary: 'Good fishing.', species: ['trout'], scope: 'reach', signal: 'positive', caution: '', coverage: 'Here.', source: 'ODFW Central Zone report', url: 'https://myodfw.com/x', ...line}} : {};
  C.fetched_at = '2030-06-10T19:00:00Z';
  C.stations[st] = {flow: {latest: flow, unit: 'ft^3/s', time: '2030-06-10T18:00:00Z', median7, median30}, temp: {latest: 10, unit: 'degC', time: '2030-06-10T18:00:00Z'}};
  pin('2030-06-10');
  try { return fn(P.score(water(id))); } finally { [A.zone_reports, C.fetched_at, C.stations[st]] = saved; }
}
test('a current ODFW line scores the water; the same line past 60 days, or for other fish, does not', () => {
  setup({line: {}}, s => { assert.equal(s.status, 'scored'); assert.ok(s.value >= 70 && s.value <= 79, 'two inputs stop at Good: ' + s.value); assert.equal(s.confidence === 'High', false); });
  setup({line: {reported_on: '2030-04-01'}}, s => { assert.equal(s.status, 'insufficient'); assert.match(s.reason, /too old to score/); });
  setup({line: {species: ['winter steelhead']}}, s => assert.equal(s.status, 'insufficient', 'a steelhead line does not score a reach scored for trout'));
});
test('a score speaks for the fish ODFW’s line names', () => {
  const id = 'umpqua-river-elkton', w = water(id);
  setup({id, st: 'none', line: {species: ['winter steelhead']}}, () => assert.deepEqual([...P.scoredFor(w)].map(s => s.toLowerCase()), ['steelhead']));
  setup({id, st: 'none', line: null}, () => assert.ok(P.scoredFor(w).length > 1));
});
test('a gauge alone never makes a score', () => setup({line: null}, s => assert.equal(s.status, 'insufficient')));
test('high water caps the score whatever the report and the water temperature say', () => {
  setup({line: {}, flow: 4400}, s => { assert.ok(s.value <= 40, String(s.value)); assert.equal(s.water, 'high'); assert.ok(s.held); assert.match(s.notes[0], /^High water: 4\.4 times/); });
  setup({line: {}, flow: 1700}, s => { assert.ok(s.value <= 54); assert.equal(s.water, 'up'); });
});
test('an ice or snow warning holds a water down and is said first; a closed ramp is only noted', () => {
  setup({line: {caution: 'Be wary of thin ice.', caution_kind: 'hazard'}}, s => { assert.ok(s.value <= 60 && s.held); assert.match(s.notes[0], /thin ice/); });
  setup({line: {caution: 'The ramps are closed.', caution_kind: 'access'}}, s => { assert.ok(s.value > 60 && !s.held); assert.match(s.notes[0], /ramps are closed/); });
});
test('a line that may be older than its first-read day is aged from the earliest it could be', () => {
  const lines = zones['central-zone'].lines, key = Object.keys(lines)[0];
  const z = {'central-zone': {...zones['central-zone'], unsure: {[key]: '2030-04-10'}}};
  assert.equal(cleanZoneReports([row()], z, ids, '2030-06-02').a.oldest, '2030-04-10');
  setup({line: {oldest: '2030-04-01'}}, s => assert.equal(s.status, 'insufficient'));
  assert.match(P.odfwDate({reported_on: '2030-06-08', oldest: '2030-05-20'}), /^undated, posted between May 20 and Jun 8$/);
});
test('an area-wide line counts half and adds no confidence', () => setup({line: {scope: 'area'}}, s => { assert.equal(s.confidence, 'Low'); assert.equal(s.used, 1); }));
test('a tidal gauge is not read as high or low water', () => {
  const id = 'columbia-river-chinook-landing';
  setup({line: null, id, st: 'USGS-14144700', flow: 50000, median7: 129000, median30: 129000}, () => { const c = P.conditions(water(id)); assert.equal(c?.water ?? null, null); assert.doesNotMatch(c?.display || '', /below|above|Dropping/); });
});
test('Eddy is told a line’s own age and any warning', () => setup({line: {caution: 'Be wary of thin ice.', caution_kind: 'hazard'}}, () => {
  const ctx = buildContext(g, '2030-06-10');
  assert.match(ctx.detail.get(TC), /Latest report \(ODFW Central Zone report, undated; this line has been on ODFW's page since at least 2030-06-08/);
  assert.match(ctx.detail.get(TC), /ODFW warns: "Be wary of thin ice\."/);
}));
